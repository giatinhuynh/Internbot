# Backend

Firebase Cloud Functions v2. Clean architecture — dependencies point inward.

## Function Pattern

- **HTTP routes** → single Express app behind `onRequest()` (fat lambda)
- **Firestore triggers** → one function per trigger (thin lambda)
- **Scheduled jobs** → one function per schedule (thin lambda)

```
src/index.ts                 Function exports (api + triggers)
src/api/
  ├── app.ts                 Express app — routes registered via registerRoute()
  ├── schemas/               API request/response Zod schemas
  ├── openapi/               OpenAPI registry, Scalar docs, registerRoute helper
  ├── *.ts                   Route handlers (authN, validate, delegate)
  └── middleware/auth.ts     Firebase Auth middleware (req.user)
src/application/             Use cases — commands/ + queries/ (authZ + business logic)
src/domain/                  Entities, value objects, repo interfaces (pure TS, no Zod)
src/infrastructure/
  ├── firestore/
  │   ├── schemas/           Firestore document Zod schemas + converters
  │   └── firestoreClient.ts
  ├── auth/
  ├── storage/
  └── config/
src/triggers/                Firestore event-triggered functions
```

Handlers are thin — validate input with Zod, delegate to application layer, format response. Business logic lives in `application/`.

## Adding a Route

Use the `/add-route` skill. Creates handler + registers in `app.ts` + writes test.

## Rules

- Every handler validates input with Zod before processing
- Every Firestore query filters by `organisationId`
- Every Firestore collection uses `.withConverter()` — never raw access
- Every Firestore document includes `_schemaVersion`
- Domain layer imports nothing from infrastructure or Firebase SDK
- Protected routes use `authMiddleware` — accesses decoded token via `req.user`
- Auto-generated Firestore document IDs only
- Schema evolution via lazy migration (see [FIRESTORE-SCHEMA.md](FIRESTORE-SCHEMA.md))

## Unit of Work & Repositories

Every command receives a `UnitOfWork`. The UoW wraps a Firestore transaction and provides repos that share it. Auto-commits on success, auto-rollbacks on failure — no manual `commit()`.

### Domain interfaces

> **Note:** `Repos` is currently `Record<string, never>` (empty). When adding the first entity, extend `Repos` with the new repo interface and update `firestoreUnitOfWork.ts` to wire it.

```typescript
// domain/repositories/unitOfWork.ts — current code
export type Repos = Record<string, never>;

export interface UnitOfWork {
  run<T>(fn: (repos: Repos) => Promise<T>): Promise<T>;
}
```

When you add the first entity (e.g., User), extend the types:

```typescript
// domain/repositories/unitOfWork.ts — after adding UserRepository
export interface Repos {
  userRepo: UserRepository;
  // add repos as the app grows
}
```

```typescript
// domain/repositories/userRepository.ts — created per entity
export interface UserRepository {
  create(data: CreateUserInput): Promise<User>;
  findById(id: string): Promise<User | null>;
}
```

### Infrastructure implementation

```typescript
// infrastructure/firestore/firestoreUnitOfWork.ts — after wiring the first repo
import { db } from "./firestoreClient";
import { createUserRepository } from "./userRepository";
import type { UnitOfWork } from "../../domain/repositories/unitOfWork";

export function createUnitOfWork(): UnitOfWork {
  return {
    run: (fn) =>
      db.runTransaction(async (tx) => {
        return fn({
          userRepo: createUserRepository(tx),
        });
      }),
  };
}
```

```typescript
// infrastructure/firestore/userRepository.ts — created per entity
import { Transaction } from "firebase-admin/firestore";
import { db } from "./firestoreClient";
import type { UserRepository } from "../../domain/repositories/userRepository";

export function createUserRepository(tx: Transaction): UserRepository {
  const col = db.collection("users").withConverter(userConverter);
  return {
    async create(data) {
      const ref = col.doc();
      tx.set(ref, data);
      return { ...data, id: ref.id };
    },
    async findById(id) {
      const ref = col.doc(id);
      const snap = await tx.get(ref);
      return snap.exists ? (snap.data() ?? null) : null;
    },
  };
}
```

### Usage in commands

```typescript
// application/commands/createUser.ts
import type { UnitOfWork } from "../../domain/repositories/unitOfWork";
import { ForbiddenError } from "../../domain/errors";

export async function createUser(input: CreateUserInput, uow: UnitOfWork) {
  return uow.run(async ({ userRepo }) => {
    if (input.callerRole !== "admin") throw new ForbiddenError();
    return userRepo.create(input);
  });
}
```

```typescript
// application/commands/enrollStudent.ts — multi-repo example
export async function enrollStudent(input: EnrollInput, uow: UnitOfWork) {
  return uow.run(async ({ studentRepo, courseRepo }) => {
    const course = await courseRepo.findById(input.courseId);
    if (!course) throw new NotFoundError("Course not found");
    if (course.enrolled >= course.capacity) throw new ConflictError("Full");
    await courseRepo.incrementEnrolled(input.courseId);
    await studentRepo.addCourse(input.studentId, input.courseId);
  });
}
```

### Wiring in route handlers

```typescript
// api/createUser.ts
import { createUnitOfWork } from "../infrastructure/firestore/firestoreUnitOfWork";

const result = await createUser(input, createUnitOfWork());
```

### Firestore transaction rules

- Auto-commits on success, auto-retries on contention (up to 5x), auto-rollbacks on failure
- Max 500 writes per transaction
- All reads must come before writes inside `runTransaction()`

## Error Handling

Handlers never `try/catch`. Express 5 catches async errors and forwards them to the centralized `errorHandler` middleware in `api/middleware/errorHandler.ts`.

- **Domain errors** (`domain/errors.ts`) carry a `code` string and `isOperational` flag — no HTTP status. They are thrown from the `application/` layer.
- **HTTP status mapping** lives in `errorHandler` via `STATUS_MAP` (`UNAUTHORIZED → 401`, `NOT_FOUND → 404`, `FORBIDDEN → 403`, etc.)
- **All error responses** use [RFC 9457 Problem Details](https://www.rfc-editor.org/rfc/rfc9457) format: `{ type, title, status, detail }`
- **ZodError** → 400 with `errors` array (Zod issues)
- **Unknown errors** → 500 with generic detail (no message leak)

## Testing

### Test Levels

| Level       | File pattern            | What it tests                                              | Needs Docker |
| ----------- | ----------------------- | ---------------------------------------------------------- | ------------ |
| Unit        | `*.test.ts`             | Domain logic, validation, Express routes via supertest     | No           |
| Integration | `*.integration.test.ts` | Application layer through real emulators (Firestore, Auth) | Yes          |
| Component   | `*.component.test.ts`   | Full API through Functions emulator                        | Yes          |

### Test Structure

```
backend/src/
├── __tests__/                           # Architecture boundary tests
├── api/__tests__/
│   ├── *.test.ts                        # supertest against Express app
│   └── *.component.test.ts             # fetch against Functions emulator
├── application/commands/__tests__/      # Integration (emulator)
├── application/queries/__tests__/       # Integration (emulator)
├── domain/entities/__tests__/           # Unit (pure logic)
├── infrastructure/firestore/__tests__/  # Integration (emulator)
├── triggers/__tests__/                  # Unit (fabricated CloudEvent)
└── test-utils/
    ├── emulatorHelpers.ts               # randomId() for test isolation
    └── globalSetup.ts                   # Verify emulator is reachable
```

### Unit: Route Tests

Test Express routes via supertest — fast, no Docker needed:

```typescript
import { describe, it, expect } from "vitest";
import request from "supertest";
import { app } from "../app";

describe("GET /healthcheck", () => {
  it("returns 200 with status ok", async () => {
    const res = await request(app).get("/healthcheck");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });
});
```

### Integration Tests

Application layer down through real emulators. Name them `*.integration.test.ts`.

Use `randomId()` for isolation — no clearing state:

```typescript
import { describe, it, expect } from "vitest";
import { randomId } from "../../test-utils/emulatorHelpers";

describe("UserRepository", () => {
  it("saves and retrieves a user", async () => {
    const orgId = randomId();
    const userId = randomId();
    // seed data with unique IDs, call application layer, assert result
  });
});
```

### Component Tests

Full API through the Functions emulator. Name them `*.component.test.ts`:

```typescript
import { describe, it, expect } from "vitest";

const EMULATOR_PROJECT = process.env.GCLOUD_PROJECT ?? "emulator-project";
const FUNCTIONS_URL = `http://localhost:5001/${EMULATOR_PROJECT}/us-central1`;

describe("Component: GET /api/healthcheck", () => {
  it("returns 200 with status ok through the Functions emulator", async () => {
    const res = await fetch(`${FUNCTIONS_URL}/api/healthcheck`);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { status: string };
    expect(body).toEqual({ status: "ok" });
  });
});
```

### Docker Emulators

Firebase emulators run in Docker via `docker-compose.yml` (project root). Use profiles to control which services start:

| Command                           | Services                          | Use case                            |
| --------------------------------- | --------------------------------- | ----------------------------------- |
| `docker compose up`               | emulators only                    | Backend integration/component tests |
| `docker compose --profile e2e up` | emulators + frontend + playwright | End-to-end tests                    |

| Emulator Port | Service     |
| ------------- | ----------- |
| 4000          | Emulator UI |
| 5001          | Functions   |
| 8080          | Firestore   |
| 9099          | Auth        |
| 9199          | Storage     |

## Commands

```bash
cd backend && pnpm run build            # Compile TS
cd backend && pnpm test                 # Unit tests
cd backend && pnpm run test:integration # Integration tests (Docker)
cd backend && pnpm run test:component   # Component tests (Docker)
cd backend && pnpm run test:all         # All tests
cd backend && pnpm exec tsc --noEmit    # Type check
```

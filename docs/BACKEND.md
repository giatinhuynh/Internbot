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
  ├── errors.ts              API-layer errors (UnauthorizedError)
  ├── *.ts                   Route handlers (authN, validate, delegate)
  └── middleware/
      ├── auth.ts            Auth middleware factory (createAuthMiddleware, DI)
      └── errorHandler.ts    Centralized error handler (AppError → HTTP status)
src/application/             Use cases — commands/ + queries/ (authZ + business logic)
  └── ports/                 Use-case ports when CQRS needs external services
src/domain/                  Entities, value objects, repo interfaces (pure TS, no Zod)
src/infrastructure/
  ├── firestore/
  │   ├── schemas/           Firestore document Zod schemas + converters
  │   ├── firestoreClient.ts
  │   ├── firestoreUnitOfWork.ts
  │   └── zodConverter.ts
  ├── auth/                  Token verification adapter (verifyIdToken.ts)
  ├── storage/               Storage client (storageClient.ts)
  └── config/                env.ts, firebaseAdmin.ts (centralized Admin init)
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
- Application layer never imports from `api/` or `infrastructure/`
- API middleware and handlers do not import from `infrastructure/` — only `app.ts` (the composition root) wires infrastructure
- Protected routes use `createAuthMiddleware(firebaseTokenVerifier)` — attaches `Actor` to `req.user`
- Auto-generated Firestore document IDs only
- Schema evolution via lazy migration (see [FIRESTORE-SCHEMA.md](FIRESTORE-SCHEMA.md))
- Firebase Admin initialization is centralized in `infrastructure/config/firebaseAdmin.ts`; every module that calls Admin SDK service getters should import it first
- Prefer explicit manual dependency injection with function arguments and a small API-layer composition root; do not add a DI container to this template unless wiring becomes genuinely painful

## Unit of Work & Repositories

Every command receives a `UnitOfWork`. The UoW wraps a Firestore transaction and provides repos that share it. Auto-commits on success, auto-rollbacks on failure — no manual `commit()`.

## Dependency Injection

This template uses explicit manual DI, not a container.

- The API layer is the composition root
- Route handlers create real dependencies and pass them into commands/queries as function arguments
- The application layer never imports from `infrastructure/`
- API middleware and handlers never import from `infrastructure/` — only `app.ts` wires concrete implementations
- Only introduce service ports when a real command/query actually needs one

Example — `app.ts` wires infrastructure, handler receives it:

```typescript
// api/app.ts — composition root
import { createUnitOfWork } from '../infrastructure/firestore/firestoreUnitOfWork';

registerRoute(app, 'post', '/users', {
  handler: createUserHandler(createUnitOfWork),
});

// api/createUser.ts — handler factory, no infrastructure imports
export function createUserHandler(createUnitOfWork: () => UnitOfWork) {
  return async (req: Request, res: Response) => {
    const result = await createUser(input, actor, createUnitOfWork());
    res.status(201).json(result);
  };
}
```

If a future use case needs Storage, email, or Auth admin operations, define the narrow interface at that point and inject it as another function argument. Do not pre-build a container or generic port layer in this template.

This template has one official ports area: `application/ports/`.

- Use `application/ports/` for services consumed by commands or queries
- Keep HTTP-only middleware contracts close to the middleware itself instead of creating a second top-level ports area
- If a concern is only used for request authentication, keep that abstraction in `api/middleware/`

Examples:

- `application/ports/authService.ts` if a command later needs auth admin operations
- `application/ports/fileStorage.ts` if a command later needs Firebase Storage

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

### Auth Middleware

Token verification uses dependency injection with a single-method interface. The contract stays local to the middleware because it is an HTTP-edge concern:

```
api/middleware/auth.ts          Middleware + TokenVerifier interface
infrastructure/auth/            Adapter — firebaseTokenVerifier (Firebase implementation)
api/app.ts                      Composition root — wires adapter into middleware
```

```typescript
// api/middleware/auth.ts — interface contract for HTTP auth
export interface TokenVerifier {
  verify: (authorizationHeader: string | undefined) => Promise<Actor>;
}

// api/middleware/auth.ts — depends on the interface, not infrastructure
export function createAuthMiddleware(tokenVerifier: TokenVerifier): RequestHandler { ... }

// infrastructure/auth/verifyIdToken.ts — satisfies the interface via structural typing (no import needed)
export const firebaseTokenVerifier = {
  async verify(authorizationHeader): Promise<Actor> { ... },
};

// api/app.ts — composition root wires the concrete implementation
import { firebaseTokenVerifier } from '../infrastructure/auth/verifyIdToken';
app.use(createAuthMiddleware(firebaseTokenVerifier));
```

Testing with a stub — no mock middleware needed:

```typescript
const stubVerifier: TokenVerifier = {
  verify: async () => ({ uid: 'test', email: 'test@test.com', claims: {} }),
};
createAuthMiddleware(stubVerifier);
```

If a future command/query needs auth admin operations (e.g., `setCustomClaims`, `disableUser`), define a separate `AuthService` port in `application/ports/` — do not add methods to `TokenVerifier`.

### Actor Context

Authentication happens in API middleware. Verify the token there, map it to a plain `Actor`, and pass that actor into commands or queries.

```typescript
// application/actor.ts
export interface Actor {
  uid: string;
  email?: string;
  claims: Record<string, unknown>;
}
```

The application layer should receive `Actor` data, not raw bearer tokens and not Firebase SDK types.

Token verification is an API-edge concern, not an application port. Keep the interface in `api/middleware/auth.ts`, implement the adapter in `infrastructure/auth/verifyIdToken.ts`, and wire it in the composition root.

If a command or query later needs auth or storage capabilities as part of business logic, add an application port for that use case. Do not reuse `TokenVerifier` for CQRS concerns.

### Infrastructure implementation

```typescript
// infrastructure/firestore/firestoreUnitOfWork.ts — after wiring the first repo
import { db } from './firestoreClient';
import { createUserRepository } from './userRepository';
import type { UnitOfWork } from '../../domain/repositories/unitOfWork';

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
import type { Transaction } from 'firebase-admin/firestore';
import { db } from './firestoreClient';
import type { UserRepository } from '../../domain/repositories/userRepository';

export function createUserRepository(tx: Transaction): UserRepository {
  const col = db.collection('users').withConverter(userConverter);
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
import type { Actor } from '../actor';
import type { UnitOfWork } from '../../domain/repositories/unitOfWork';
import { ForbiddenError } from '../../domain/errors';

export async function createUser(input: CreateUserInput, actor: Actor, uow: UnitOfWork) {
  return uow.run(async ({ userRepo }) => {
    if (actor.claims.role !== 'admin') throw new ForbiddenError();
    return userRepo.create({ ...input, createdBy: actor.uid });
  });
}
```

```typescript
// application/commands/enrollStudent.ts — multi-repo example
export async function enrollStudent(input: EnrollInput, actor: Actor, uow: UnitOfWork) {
  return uow.run(async ({ studentRepo, courseRepo }) => {
    const course = await courseRepo.findById(input.courseId);
    if (!course) throw new NotFoundError('Course not found');
    if (course.enrolled >= course.capacity) throw new ConflictError('Full');
    await courseRepo.incrementEnrolled(input.courseId);
    await studentRepo.addCourse(input.studentId, input.courseId);
  });
}
```

### Wiring in route handlers

Handlers never import from `infrastructure/`. The composition root (`app.ts`) injects factories:

```typescript
// api/app.ts — wires infrastructure
import { createUnitOfWork } from '../infrastructure/firestore/firestoreUnitOfWork';
registerRoute(app, 'post', '/users', {
  handler: createUserHandler(createUnitOfWork),
});

// api/createUser.ts — handler receives the factory, no infra imports
export function createUserHandler(createUnitOfWork: () => UnitOfWork) {
  return async (req: Request, res: Response) => {
    const result = await createUser(input, req.user!, createUnitOfWork());
    res.status(201).json(result);
  };
}
```

Auth middleware is wired once in `app.ts`, not per handler:

```typescript
// api/app.ts
import { firebaseTokenVerifier } from '../infrastructure/auth/verifyIdToken';
import { createAuthMiddleware } from './middleware/auth';

const authMiddleware = createAuthMiddleware(firebaseTokenVerifier);
```

### Firestore transaction rules

- Auto-commits on success, auto-retries on contention (up to 5x), auto-rollbacks on failure
- Max 500 writes per transaction
- All reads must come before writes inside `runTransaction()`

## Error Handling

Handlers never `try/catch`. Express 5 catches async errors and forwards them to the centralized `errorHandler` middleware in `api/middleware/errorHandler.ts`.

- **Domain/application errors** (`domain/errors.ts`) carry a `code` string — no HTTP status. They are thrown from the `application/` layer.
- **API auth errors** live in `api/errors.ts` when they only exist for transport concerns like bearer-token authentication.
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
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../app';

describe('GET /healthcheck', () => {
  it('returns 200 with status ok', async () => {
    const res = await request(app).get('/healthcheck');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});
```

### Integration Tests

Application layer down through real emulators. Name them `*.integration.test.ts`.

Use `randomId()` for isolation — no clearing state:

```typescript
import { describe, it, expect } from 'vitest';
import { randomId } from '../../test-utils/emulatorHelpers';

describe('UserRepository', () => {
  it('saves and retrieves a user', async () => {
    const orgId = randomId();
    const userId = randomId();
    // seed data with unique IDs, call application layer, assert result
  });
});
```

### Component Tests

Full API through the Functions emulator. Name them `*.component.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';

const EMULATOR_PROJECT = process.env.GCLOUD_PROJECT ?? 'emulator-project';
const FUNCTIONS_URL = `http://localhost:5001/${EMULATOR_PROJECT}/us-central1`;

describe('Component: GET /api/healthcheck', () => {
  it('returns 200 with status ok through the Functions emulator', async () => {
    const res = await fetch(`${FUNCTIONS_URL}/api/healthcheck`);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { status: string };
    expect(body).toEqual({ status: 'ok' });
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

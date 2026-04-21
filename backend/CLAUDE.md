# Backend — Claude Instructions

Loaded automatically when editing files in `backend/`. Supplements root `CLAUDE.md`.

---

## Architecture: Clean Architecture + DDD + CQRS

Four layers with a strict dependency rule: outer layers depend on inner, never the reverse.

```
domain  ←  application  ←  infrastructure  ←  api
```

Each layer owns its own data model. Mappers sit at every boundary — no type ever leaks across layers.

```
backend/src/
├── index.ts                                        Cloud Functions v2 entry
│
├── domain/                                         Pure TypeScript — no zod, no firebase, no express
│   ├── errors.ts                                   DomainError hierarchy (no HTTP coupling)
│   ├── entities/
│   │   └── user.ts                                 User class (id, firebaseUid, role, …)
│   ├── value-objects/
│   │   ├── user-enums.ts                           Role, UserStatus, ProfileStatus, …
│   │   ├── academic-info.ts                        AcademicInfo class (immutable, equals)
│   │   └── student-profile.ts                      StudentProfile class + isComplete() rule
│   └── repositories/
│       └── user-repository.ts                      UserRepository port + UserRecord { user, etag }
│
├── application/                                    Use cases — no zod, no firebase, no express
│   ├── actor.ts                                    RequestActor + PlatformUser
│   ├── unit-of-work.ts                             UnitOfWork port + UnitOfWorkContext
│   ├── models/user.ts                              UserResult (application DTO — never leaks firebaseUid)
│   ├── ports/                                      External-service ports (interfaces)
│   │   └── platform-claims-service.ts              PlatformClaimsService — set Firebase custom claims
│   ├── commands/                                   Write use cases (class handlers)
│   │   ├── sync-user.ts                            SyncUserCommandHandler → { id, created }
│   │   └── update-user-profile.ts                  UpdateUserProfileCommandHandler → { id }
│   └── queries/
│       └── get-user.ts                             GetUserQueryHandler → UserResult
│
├── infrastructure/                                 Adapters — may import domain + application, never api
│   ├── config/
│   │   └── firebase-admin.ts                       Admin SDK singleton + FieldValue/Timestamp re-exports
│   ├── firestore/
│   │   ├── zod-converter.ts                        Typed Firestore converter with _schemaVersion + lazy migration
│   │   ├── schemas/user.ts                         Zod storage schema (Timestamp-based)
│   │   ├── mappers/user.ts                         storage ↔ domain (constructs class instances)
│   │   ├── translate-firestore-errors.ts           Catch/translate Firestore driver errors → DomainError
│   │   ├── firestore-user-repository.ts            UserRepository impl (transaction-scoped)
│   │   └── firestore-unit-of-work.ts               UnitOfWork impl (adminDb.runTransaction wrapper)
│   └── services/
│       └── firebase-platform-claims-service.ts     PlatformClaimsService adapter (adminAuth.setCustomUserClaims)
│
└── api/                                            Outermost — no ports, depends on everything below
    ├── app.ts                                      Composition root: wires DI into createApp
    ├── errors.ts                                   ApiError (RFC 9457 + reason/fields/allow)
    ├── auth/
    │   └── firebase-token-verifier.ts              VerifyToken fn — reads role/platformUserId from claims (concrete, api is outermost)
    ├── middleware/
    │   ├── auth.ts                                 createAuthMiddleware(verifyToken) → builds RequestActor
    │   └── error-handler.ts                        Maps DomainError/ApiError → RFC 9457 response
    ├── routes/                                     Router factories (module + Router())
    │   ├── index.ts                                createApiRouter(deps)
    │   ├── health.ts                               Public (no auth)
    │   ├── auth.ts                                 createAuthRouter(deps) — POST /auth/sync
    │   ├── users.ts                                createUsersRouter(deps) — GET/PATCH /users/:id
    │   └── openapi.ts                              GET /api/openapi.json + Swagger UI at /api/docs (public)
    ├── schemas/
    │   └── user.ts                                 Zod REQUEST body DTOs (+ `.meta({ id })` for OpenAPI)
    ├── dto/
    │   └── user.ts                                 Response DTOs as Zod schemas (+ `.meta({ id })`); TS types via `z.infer<>`
    ├── openapi/
    │   ├── common.ts                               Shared schemas — `ErrorResponse` envelope
    │   ├── operations/{health,auth,users}.ts       `ZodOpenApiOperationObject` per route
    │   └── spec.ts                                 `buildOpenapiDocument(servers)` assembles OpenAPI 3.1
    ├── mappers/
    │   └── user.ts                                 api DTO → command; application result → api DTO
    └── utils/
        ├── etag.ts                                 computeETag(snap) / matchesIfMatch
        ├── pagination.ts                           encodePageToken / decodePageToken
        └── resolve-user-id.ts                      `me` alias → caller.platformUserId
```

---

## What each layer uses for each concern

| Concern                                                 | Uses                                                                               |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Domain entities with behaviour (`User`)                 | **class** — readonly fields, `with...` methods, `isStudent()` type guards          |
| Domain value objects (`StudentProfile`, `AcademicInfo`) | **class** — readonly fields, `equals()`, colocated domain rules (`isComplete`)     |
| Repository contracts                                    | **interface** (port) — in `domain/repositories/`                                   |
| Repository implementations                              | **class** — in `infrastructure/firestore/`                                         |
| UnitOfWork                                              | **interface** (port) in application + **class** impl in infrastructure             |
| Route handlers / controllers                            | **plain function** inside a Router factory                                         |
| CQRS command/query handlers                             | **class** with flat constructor-injected dependencies, single `handle(cmd)` method |
| DTOs, command/query payloads, results                   | **interface** or **type**                                                          |
| Auth helpers (token verifier, claims setter)            | **plain function** (no port — api is outermost layer)                              |

---

## Naming

| Artifact                          | Style                                                           |
| --------------------------------- | --------------------------------------------------------------- |
| Files & folders                   | `kebab-case` (`firestore-user-repository.ts`, `value-objects/`) |
| Classes, interfaces, type aliases | `PascalCase` (`SyncUserCommandHandler`, `UserRecord`)           |
| Functions, variables, exports     | `lowerCamelCase` (`handleSyncUser`, `verifyFirebaseToken`)      |
| URL path segments (multi-word)    | `kebab-case` (`/offer-submissions`)                             |
| Express route params              | `lowerCamelCase` (`:studentId`)                                 |
| Enum / status values              | `snake_case` (`offer_pending_review`)                           |

---

## Dependency rule (enforced by `tests/unit/architecture/architecture.test.ts`)

| Layer             | May import                | Must NOT import                                |
| ----------------- | ------------------------- | ---------------------------------------------- |
| `domain/`         | only other `domain/`      | zod, firebase-admin, anything outside domain   |
| `application/`    | `domain/`                 | zod, firebase-admin, `infrastructure/`, `api/` |
| `infrastructure/` | `domain/`, `application/` | `api/`                                         |
| `api/`            | everything below          | (none — api is outermost)                      |

Additional enforced rules:

- `api/routes/` must not import `firebase-admin` directly — delegate through application handlers.
- No business logic in route handlers — validate body → build command → `handler.handle(cmd)` → serialize.
- No `console.log` anywhere in `src/`.

---

## CQRS contract

Every use case is one of:

- **Command** — a mutation. Returns `{ id, … }` only (strict CQRS). Route re-dispatches a query for the response body.
- **Query** — a read. Returns an application DTO.

Handler shape (class):

```typescript
// application/commands/sync-user.ts
export interface SyncUserCommand {
  actor: RequestActor // always first: identity is carried in the payload
  studentNumber?: string
  displayName?: string
}
export interface SyncUserResult {
  id: string
  created: boolean
}

export class SyncUserCommandHandler {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly platformClaims: PlatformClaimsService
  ) {}

  async handle(cmd: SyncUserCommand): Promise<SyncUserResult> {
    // authz inline (no shared guards module); domain rule checks here
    return this.uow.execute(async (ctx) => {
      /* … */
    })
  }
}
```

Rules:

- **`actor: RequestActor` is the first field of every command/query payload.** Handlers read `cmd.actor.platformUser` directly.
- **Authz lives inside the handler.** No shared `application/authz/` helpers — each handler owns its own role/ownership checks.
- **Deps are constructor-injected.** Instantiate once in the router factory.
- **Handlers never call Firestore directly.** They go through `uow.execute(async (ctx) => { await ctx.users.findById(…) })`.
- **Commands return identifiers only** (`{ id }` / `{ id, created }`). The route dispatches a follow-up query for the response body.
- **Errors thrown are DomainErrors** (shared with domain) or `ValidationError` with `reason`/`fields`. The api errorHandler maps to HTTP.

---

## Unit of Work

```typescript
export interface UnitOfWork {
  execute<T>(work: (ctx: UnitOfWorkContext) => Promise<T>): Promise<T>
}

export interface UnitOfWorkContext {
  readonly users: UserRepository
  // Future phases extend: opportunities, internships, semesters, …
}
```

`uow.execute(work)` opens a persistence session (Firestore transaction in production), constructs session-scoped repositories bound to the transaction, runs `work(ctx)`, and commits. Throwing rolls back.

Firestore quirk: transactions cannot re-read a document after a write in the same txn — so `create`/`update` return `{ id }`; callers re-read via `findById` outside the transaction (the route does this by dispatching a follow-up query for the response body).

---

## Authentication — Firebase custom claims

Identity is resolved from the token itself, no per-request Firestore lookup:

1. First `POST /auth/sync` creates `users/{id}` AND calls `adminAuth.setCustomUserClaims(uid, { platformUserId, role })`.
2. Client forces `user.getIdToken(true)` to refresh the token and pick up claims.
3. Subsequent requests: `verifyFirebaseToken` reads `platformUserId` + `role` from decoded token claims and builds `RequestActor`.
4. Routes that require a synced user check `actor.platformUser !== null` inside the CQRS handler. Only `POST /auth/sync` may run with `platformUser === null`.

---

## Authorization — inside each CQRS handler

No shared guards. Each handler enforces its own rules at the top of `handle()`:

```typescript
async handle(cmd: GetUserQuery): Promise<UserResult> {
  const platformUser = cmd.actor.platformUser
  if (!platformUser) throw new ForbiddenError('...', 'no_platform_user')
  if (platformUser.role === 'student' && platformUser.id !== cmd.targetId) {
    throw new ForbiddenError('Students may only read their own record', 'student_not_owner')
  }
  // ... work
}
```

---

## Error handling

Full rules: [docs/ERROR-HANDLING.md](../docs/ERROR-HANDLING.md).

Summary:

- **Two error classes only.** `DomainError` (shared by domain + application) and `ApiError` (api-only, HTTP-coupled).
- **Throw, don't Result.** Express `next(err)` propagates to the middleware.
- **Infrastructure translates known driver errors at the boundary.** Use `translateFirestoreErrors(fn, { op, id })` around every repo method body. Unknown errors log + rethrow → 500.
- **Exactly three catch points:** (1) per-repo-method wrapper, (2) one `try { } catch (err) { next(err) }` per route handler, (3) the global `errorHandler` middleware.

---

## Route handler skeleton

```typescript
export function createAuthRouter(deps: AuthRouterDeps): ExpressRouter {
  const router: ExpressRouter = Router()
  const syncUser = new SyncUserCommandHandler(deps)
  const getUser = new GetUserQueryHandler(deps)

  router.post('/sync', async (req, res, next) => {
    try {
      const parsed = authSyncRequestSchema.safeParse(req.body)
      if (!parsed.success) return next(new ApiError(400, 'Bad Request', ...))
      const { actor } = req as AuthenticatedRequest
      const cmd = toSyncUserCommand(actor, parsed.data)
      const { id, created } = await syncUser.handle(cmd)
      const result = await getUser.handle({ actor: { ...actor, platformUser: { id, role: 'student' } }, targetId: id })
      if (created) res.setHeader('Location', `/api/v1/users/${id}`)
      res.setHeader('ETag', result.record.etag)
      res.status(created ? 201 : 200).json(toUserResponse(result))
    } catch (err) { next(err) }
  })

  return router
}
```

---

## Firestore access

Routes and handlers never touch `adminDb` directly. All persistence flows:

```
route handler → handler.handle(cmd) → uow.execute(ctx ⇒ ctx.users.method(…))
                                          │
                                          ↓
                                 FirestoreUserRepository (infra)
                                 ↓ (wraps with translateFirestoreErrors)
                                 adminDb + Firestore Transaction
```

Only `infrastructure/firestore/` imports `firebase-admin` (through the re-exports in `infrastructure/config/firebase-admin.ts`).

---

## Testing — three tiers

Canonical reference: [docs/TESTING.md](../docs/TESTING.md). Short version:

| Tier         | Folder                                     | Emulator                      | Contents                                                                                                                |
| ------------ | ------------------------------------------ | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Unit         | `backend/tests/unit/domain/**`             | No                            | Pure domain class / VO rule tests. Nothing else lives here.                                                             |
| Integration  | `backend/tests/integration/application/**` | **Yes** (`pnpm run emulator`) | CQRS handlers wired to a REAL `FirestoreUnitOfWork`. Verifies orchestration + resulting Firestore state.                |
| Component    | `backend/tests/component/routes/**`        | **Yes**                       | Full `createApp()` via `supertest`. One `it(...)` per `Success criteria` / `Bug-finding` bullet in the governing phase. |
| Architecture | `backend/tests/architecture/**`            | No                            | Dep-rule meta checks (`domain/` no zod, `application/` no firebase-admin, no `console.log`, etc.)                       |

Isolation rules (mandatory):

- Every test generates its own random IDs via `crypto.randomUUID()` — no hardcoded `usr_me`, `fb_test`
- `trackDoc(collection, id)` every doc the test creates; `afterEach(clearDocs)` deletes only those
- No `beforeAll` for mutable state — only read-only initialization (e.g. `initEmulator()`)
- Tests run in parallel — any two siblings running at the same time must not collide

Scripts:

```bash
pnpm --filter backend run test:unit          # fast, no emulator
pnpm run emulator                            # docker compose up firebase-emulators
pnpm --filter backend run test:integration   # hits localhost:8080
pnpm --filter backend run test:component     # hits localhost:8080
pnpm --filter backend run test               # all tiers (unit + integration + component)
```

Unit test pattern — pure domain, no mocks, no emulator:

```typescript
import { describe, it, expect } from 'vitest'
import { StudentProfile } from '../../../src/domain/value-objects/student-profile'

describe('StudentProfile', () => {
  it('isComplete() returns false when academicInfo is missing', () => {
    /* ... */
  })
})
```

Integration test pattern — real emulator, handler-level:

```typescript
import { beforeAll, afterEach, describe, it, expect, vi } from 'vitest'
import { randomUUID } from 'node:crypto'
import { SyncUserCommandHandler } from '../../../../src/application/commands/sync-user'
import { FirestoreUnitOfWork } from '../../../../src/infrastructure/firestore/firestore-unit-of-work'
import { initEmulator, clearDocs, trackDoc } from '../../../setup.emulator'

describe('SyncUserCommandHandler — integration', () => {
  beforeAll(() => initEmulator())
  afterEach(async () => await clearDocs())

  it('first call creates a user doc', async () => {
    const uid = `fb_${randomUUID()}`
    const handler = new SyncUserCommandHandler(new FirestoreUnitOfWork(), {
      set: vi.fn().mockResolvedValue(undefined),
    })
    const { id, created } = await handler.handle({
      /* ... */
    })
    trackDoc('users', id)
    expect(created).toBe(true)
  })
})
```

Component test pattern — HTTP + real emulator:

```typescript
import request from 'supertest'
import { createApp } from '../../../src/api/app'
import {
  initEmulator,
  clearDocs,
  trackDoc,
  buildStubVerifyToken,
  buildSpyClaims,
} from '../../setup.emulator'

const app = createApp({
  verifyToken: buildStubVerifyToken({ firebaseUid, email, platformUser: null }),
  platformClaimsService: buildSpyClaims(),
  // uow defaults to firestoreUnitOfWork (real emulator)
})
```

`tests/setup.unit.ts` — mocks firebase-admin globally (unit tier only).
`tests/setup.emulator.ts` — helpers for integration + component tiers: `initEmulator`, `trackDoc`, `clearDocs`, `buildStubVerifyToken`, `buildSpyClaims`.

---

## Adding a new route

Use the `/add-route` skill. The CQRS cascade typically produces:

1. `api/schemas/<name>.ts` — Zod request DTO
2. `api/dto/<name>.ts` — response DTO
3. `api/mappers/<name>.ts` — request→command, result→response
4. `application/commands/<name>.ts` or `application/queries/<name>.ts` — handler **class**
5. `application/models/<name>.ts` — (if introducing a new read model)
6. `api/routes/<name>.ts` — Router factory that instantiates handler classes
7. `api/routes/index.ts` — mount new router
8. (If new aggregate) domain entity/VOs/repository port + infra schema/mapper/repo impl + UoW extension

Tests via `test-writer` agent — one `it(…)` per bullet in the governing phase of [docs/WORKFLOW-API-IMPLEMENTATION-PLAN.md](../docs/WORKFLOW-API-IMPLEMENTATION-PLAN.md).

---

## Firebase Admin SDK

Only import from `infrastructure/config/firebase-admin` — never directly from `firebase-admin`:

```typescript
import {
  adminDb,
  adminAuth,
  adminStorage,
  FieldValue,
  Timestamp,
} from '../../infrastructure/config/firebase-admin'
```

The architecture test fails if `api/routes/` imports `firebase-admin` directly.

---
description: Add a new HTTP route to the Cloud Functions Express backend with the full CQRS cascade (request DTO → application command/query → domain/infra → response DTO). Use when adding a new API endpoint.
argument-hint: "[METHOD /path e.g. GET /users/:id]"
---

# Skill: /add-route

Add a new HTTP route to the `backend/` package using the codebase's Clean Architecture + CQRS + UoW conventions. Read [backend/CLAUDE.md](../../backend/CLAUDE.md) first — this skill scaffolds the pattern it defines.

## Step 0 — Verify the route shape matches the API convention

Check the proposed path against [docs/WORKFLOW-API-SPEC.md §"Actions as plural-noun sub-resources"](../../docs/WORKFLOW-API-SPEC.md). This project follows the GitHub-style reify-as-noun pattern — not Google `:verb` custom methods, not Stripe `/capture`-style verb paths.

**Pass** if the path is one of:

- **Standard REST verb on a resource** — `POST /internships`, `GET /opportunities/:id`, `PATCH /users/:id`
- **Action reified as plural-noun sub-resource** — `POST /internships/:id/decisions`, `POST /opportunities/:id/verifications`, `POST /tickets/:id/replies`
- **Singleton sub-resource for per-parent state** — `PUT /users/:id/semester-selection` (matches GitHub's `PUT /repos/:o/:r/subscription`)
- **Collection-level state replacement** — `PUT /notifications` with `{ read: true }` (matches GitHub's bulk mark-read)

**Stop and propose a rewrite** if the path contains:

- A verb segment (`/archive`, `/submit`, `/cancel`, `/mark-read`)
- A `:verb` custom method (`/users:export`)

`/auth/*` endpoints are the one conventional exception.

## Step 1 — Gather requirements

Ask the user:

1. **Route path** and HTTP method
2. **What it does** — use case name (Command or Query)
3. **Governing phase** — which phase in [docs/WORKFLOW-API-IMPLEMENTATION-PLAN.md](../../docs/WORKFLOW-API-IMPLEMENTATION-PLAN.md)? The phase's `Success criteria` bullets become the mandatory test list.
4. **Aggregates touched** — does this hit an existing aggregate (users, opportunities, internships, semesters, notifications, tickets) or a new one? A new aggregate requires domain entity + value objects + repository port + infra schema/mapper/repo impl.

## Step 2 — Files to create/update

For a standard route `METHOD /api/v1/<resource>[/:id[/<action>]]`, the CQRS cascade produces **up to 8 files** (fewer if aggregate already exists):

### api/ layer (always new per route)

1. **[`backend/src/api/schemas/<resource>.ts`](../../backend/src/api/schemas/)** — Zod request body schema. Example:

   ```typescript
   import { z } from "zod";

   export const createFooRequestSchema = z
     .object({
       name: z.string().min(1).max(200),
     })
     .strict();

   export type CreateFooRequest = z.infer<typeof createFooRequestSchema>;
   ```

2. **[`backend/src/api/dto/<resource>.ts`](../../backend/src/api/dto/)** — response DTO (ISO timestamps, no `firebaseUid` or persistence fields):

   ```typescript
   export interface FooResponse {
     id: string;
     name: string;
     createdAt: string; // ISO 8601 UTC
   }
   ```

3. **[`backend/src/api/mappers/<resource>.ts`](../../backend/src/api/mappers/)** — request DTO → command payload; application result → response DTO:

   ```typescript
   import type { RequestActor } from "../../application/actor";
   import type { FooResult } from "../../application/models/foo";
   import type { CreateFooCommand } from "../../application/commands/createFoo";

   export function toCreateFooCommand(
     actor: RequestActor,
     body: CreateFooRequest,
   ): CreateFooCommand {
     return { actor, name: body.name };
   }

   export function toFooResponse(result: FooResult): FooResponse {
     return {
       id: result.foo.id,
       name: result.foo.name,
       createdAt: result.foo.createdAt.toISOString(),
     };
   }
   ```

4. **[`backend/src/api/routes/<resource>.ts`](../../backend/src/api/routes/)** — thin handler (validate → build command → dispatch → query for response body → serialize):

   ```typescript
   import { Router, type Router as ExpressRouter } from "express";
   import type { Request, Response, NextFunction } from "express";
   import type { AuthenticatedRequest } from "../middleware/auth";
   import { ApiError } from "../errors";
   import { createFooRequestSchema } from "../schemas/foo";
   import { handleCreateFoo } from "../../application/commands/createFoo";
   import { handleGetFoo } from "../../application/queries/getFoo";
   import { toCreateFooCommand, toFooResponse } from "../mappers/foo";
   import type { UnitOfWork } from "../../application/unitOfWork";

   const router: ExpressRouter = Router();

   export function createFooRouter(deps: { uow: UnitOfWork }): ExpressRouter {
     router.post(
       "/",
       async (req: Request, res: Response, next: NextFunction) => {
         try {
           const parsed = createFooRequestSchema.safeParse(req.body);
           if (!parsed.success)
             return next(
               new ApiError(
                 400,
                 "Bad Request",
                 parsed.error.issues[0]!.message,
               ),
             );

           const { actor } = req as AuthenticatedRequest;
           const cmd = toCreateFooCommand(actor, parsed.data);
           const { id } = await handleCreateFoo(cmd, deps);

           const { record } = await handleGetFoo({ actor, targetId: id }, deps);
           res.setHeader("Location", `/api/v1/foos/${id}`);
           res.setHeader("ETag", record.etag);
           res.status(201).json(toFooResponse(record));
         } catch (err) {
           next(err);
         }
       },
     );

     return router;
   }
   ```

### application/ layer (new per use case)

5. **[`backend/src/application/commands/<name>.ts`](../../backend/src/application/commands/)** or **`application/queries/<name>.ts`** — handler:

   ```typescript
   import type { RequestActor } from "../actor";
   import type { UnitOfWork } from "../unitOfWork";
   import { ForbiddenError } from "../../domain/errors";

   export interface CreateFooCommand {
     actor: RequestActor;
     name: string;
   }

   export interface CreateFooResult {
     id: string;
   }

   export interface CreateFooDeps {
     uow: UnitOfWork;
   }

   export async function handleCreateFoo(
     cmd: CreateFooCommand,
     deps: CreateFooDeps,
   ): Promise<CreateFooResult> {
     if (cmd.actor.role !== "coordinator") {
       throw new ForbiddenError(
         "Coordinator role required",
         "role_restricted_action",
       );
     }
     return deps.uow.execute(async (ctx) => {
       const { id } = await ctx.foos.create({ name: cmd.name });
       return { id };
     });
   }
   ```

6. **[`backend/src/application/models/<name>.ts`](../../backend/src/application/models/)** — application DTO, only if introducing a new read model:

   ```typescript
   import type { Foo } from "../../domain/entities/foo";

   export interface FooResult {
     foo: Foo;
     etag: string;
   }
   ```

### domain/ layer (only when adding a new aggregate)

7. **Entity + value objects + repository port.** See the users example:
   - [`backend/src/domain/entities/user.ts`](../../backend/src/domain/entities/user.ts)
   - [`backend/src/domain/valueObjects/`](../../backend/src/domain/valueObjects/)
   - [`backend/src/domain/repositories/userRepository.ts`](../../backend/src/domain/repositories/userRepository.ts)

   Domain files use **pure TypeScript only** — no `zod`, no `firebase-admin`, no external libraries.

### infrastructure/ layer (only when adding a new aggregate)

8. **Storage schema + mapper + repository impl + UoW extension:**
   - `backend/src/infrastructure/firestore/schemas/<name>.ts` — Zod shape (Timestamps)
   - `backend/src/infrastructure/firestore/mappers/<name>.ts` — storage ↔ domain
   - `backend/src/infrastructure/firestore/firestore<Name>Repository.ts` — transaction-scoped repo
   - Extend `UnitOfWorkContext` in `backend/src/application/unitOfWork.ts` with the new repo
   - Wire the new repo into `FirestoreUnitOfWork.execute` in `backend/src/infrastructure/firestore/firestoreUnitOfWork.ts`

### Mount the route

9. **[`backend/src/api/routes/index.ts`](../../backend/src/api/routes/index.ts)** — import and mount:

   ```typescript
   import { createFooRouter } from "./foo";
   router.use("/foos", createFooRouter(deps));
   ```

## Step 2b — Register the route in the OpenAPI spec

Every new route MUST be registered in `api/openapi/` so it appears in the generated spec and CI's spec-freeze check stays meaningful. Two steps:

1. **Add `.meta({ id, description, example })` to Zod schemas** in `api/schemas/` and `api/dto/` — zod-openapi auto-lifts `.meta`-tagged schemas into `components/schemas`
2. **Create an operation file** at `backend/src/api/openapi/operations/<resource>.ts` exporting a `ZodOpenApiOperationObject` per verb, then register it in `backend/src/api/openapi/spec.ts` under `paths`

After adding, run `pnpm --filter backend run openapi:generate` to refresh `backend/openapi.json`. Commit the diff — CI will reject any PR whose committed snapshot doesn't match the live spec (see `openapi:check`).

## Step 3 — Tests

Use the `test-writer` subagent. Every new route ships tests at all three applicable tiers per the pyramid in [docs/TESTING.md](../../docs/TESTING.md):

- **Unit** (`backend/tests/unit/domain/**`) — only if the route introduces new domain classes, value objects, or rules. Pure TS, no mocks, no emulator.
- **Integration** (`backend/tests/integration/application/**`) — CQRS handler against the real `FirestoreUnitOfWork` + real `FirebasePlatformClaimsService` against the Firebase emulators. Zero mocks. Uses helpers from [`backend/tests/setup.emulator.ts`](../../backend/tests/setup.emulator.ts): `initEmulator`, `trackDoc`, `clearDocs`, `ensureFirebaseUser`.
- **Component** (`backend/tests/component/routes/**`) — full `createApp()` via `supertest` against the emulators with real Firebase ID tokens minted through `mintEmulatorIdToken`. Zero mocks. **One `it(...)` per bullet** in the governing phase's `Success criteria` + `Bug-finding cases`; name each test after the bullet so failures trace back to the plan line.

Isolation rules are mandatory across all tiers — every test generates its own IDs via `crypto.randomUUID()`, tracks its own docs for cleanup, and runs safely in parallel. See [`.claude/agents/test-writer.md`](../agents/test-writer.md) for the full contract.

## Checklist

- [ ] Route path passes Step 0 convention check
- [ ] Path verb and shape match the governing phase's `Scope` in the plan
- [ ] `api/routes/<name>.ts` is thin — no business logic, delegates to application handlers
- [ ] Route handler uses `(req as AuthenticatedRequest).actor` and passes it into command/query payloads
- [ ] Request body validated with Zod from `api/schemas/` before use
- [ ] Response body built via `api/mappers/` — no inline Timestamp → ISO conversions in the route
- [ ] Command handlers return only `{ id }`; GETs use a query handler
- [ ] Handler takes `deps: { uow, ... }` and runs all reads/writes through `uow.execute`
- [ ] No `adminDb` / `firebase-admin` imports in `api/routes/` or `application/`
- [ ] No `zod` imports in `domain/` or `application/`
- [ ] Errors propagated via `next(err)` — never inline `res.status(500)`
- [ ] Domain errors preferred over raw `ApiError` where there's an equivalent
- [ ] Documents include `_schemaVersion: 1` on creation (via the repository, not the route)
- [ ] Unit test created with one `it(...)` per Success criteria / Bug-finding bullet of the governing phase

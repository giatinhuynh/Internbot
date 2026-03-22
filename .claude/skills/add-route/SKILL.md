# Add HTTP Route

Use when adding a new API endpoint to the Express app. See [docs/BACKEND.md](../../../docs/BACKEND.md) for architecture overview and testing patterns.

## Steps

1. **Create the API request schema** in `backend/src/api/schemas/`:

   ```typescript
   // api/schemas/createUser.ts
   import { z } from "zod";

   export const CreateUserRequestSchema = z.object({
     name: z.string().min(1),
     email: z.email(),
   });

   export type CreateUserRequest = z.infer<typeof CreateUserRequestSchema>;
   ```

2. **Create the command/query handler** in `backend/src/application/`:
   - Write operation → `application/commands/`
   - Read operation → `application/queries/`

   > Before writing the command, ensure the entity's repo interface exists in `domain/repositories/` and is wired into the `Repos` type in `unitOfWork.ts`. If `Repos` is still `Record<string, never>`, extend it first.

   ```typescript
   // application/commands/createUser.ts
   import type { UnitOfWork } from "../../domain/repositories/unitOfWork";
   import { ForbiddenError } from "../../domain/errors";

   const Role = ["admin", "member", "viewer"] as const;
   type Role = (typeof Role)[number];

   interface CreateUserInput {
     name: string;
     email: string;
     organisationId: string;
     callerRole: Role;
   }

   export async function createUser(input: CreateUserInput, uow: UnitOfWork) {
     return uow.run(async ({ userRepo }) => {
       if (input.callerRole !== "admin") {
         throw new ForbiddenError("Only admins can create users");
       }
       return userRepo.create(input);
     });
   }
   ```

   Every command receives a `UnitOfWork` — repos are provided inside `uow.run()`.

3. **Create the route handler** in `backend/src/api/` — authN, validate, delegate:

   ```typescript
   // api/createUser.ts
   import { Request, Response } from "express";
   import { z } from "zod";
   import { CreateUserRequestSchema } from "./schemas/createUser";
   import { createUser } from "../application/commands/createUser";
   import { createUnitOfWork } from "../infrastructure/firestore/firestoreUnitOfWork";

   // Validates Firebase custom claims set on the user's token
   const UserClaims = z.object({
     organisationId: z.string().min(1),
     role: z.enum(["admin", "member", "viewer"]),
   });

   export async function createUserHandler(req: Request, res: Response) {
     const claims = UserClaims.parse(req.user);
     const input = CreateUserRequestSchema.parse(req.body);
     const result = await createUser(
       {
         ...input,
         organisationId: claims.organisationId,
         callerRole: claims.role,
       },
       createUnitOfWork(),
     );
     res.status(201).json(result);
   }
   ```

4. **Register in `backend/src/api/app.ts`** using `registerRoute` — handles both Express + OpenAPI in one call:

   ```typescript
   import { createUserHandler } from "./createUser";
   import { CreateUserRequestSchema } from "./schemas/createUser";
   import { ProblemDetailSchema } from "./openapi/schemas";

   registerRoute(app, "post", "/users", {
     summary: "Create a user",
     security: [{ bearerAuth: [] }],
     request: {
       body: {
         content: { "application/json": { schema: CreateUserRequestSchema } },
       },
     },
     responses: {
       201: {
         description: "User created",
         content: { "application/json": { schema: UserResponseSchema } },
       },
       401: {
         description: "Unauthorized",
         content: { "application/json": { schema: ProblemDetailSchema } },
       },
     },
     middleware: [authMiddleware],
     handler: createUserHandler,
   });
   ```

   No changes to `index.ts` needed — the Express app picks up the new route automatically.
   Express 5 catches async errors automatically — no `try/catch` or `NextFunction` needed in handlers. Errors (Zod, domain) propagate to `errorHandler`.

5. **Write tests**:
   - **Unit test** for the route handler (`api/__tests__/{name}.test.ts`) — supertest against Express app
   - **Unit test** for the command/query (`application/commands/__tests__/{name}.test.ts`) — pass a mock UoW
   - **Integration test** for the repository (`infrastructure/firestore/__tests__/{name}.integration.test.ts`) — real emulator
   - **Component test** (`api/__tests__/{name}.component.test.ts`) — fetch against Functions emulator, validates full stack

6. **Run checks**:
   ```bash
   pnpm run lint && pnpm run typecheck && pnpm run test
   ```

## Layer Responsibilities

| Layer             | Does                                                          | Imports from                                                 |
| ----------------- | ------------------------------------------------------------- | ------------------------------------------------------------ |
| `api/`            | AuthN, validate input, create UoW, delegate, format response  | `api/schemas/`, `application/`, `domain/`, `infrastructure/` |
| `application/`    | AuthZ, business logic via `uow.run()`                         | `domain/` only                                               |
| `domain/`         | Entities, value objects, repository + UoW interfaces          | Nothing (pure TypeScript, no Zod)                            |
| `infrastructure/` | UoW + repo implementations, Firestore Zod schemas, converters | `domain/`                                                    |

## Error Handling

Handlers never `try/catch` — just throw. Express 5 forwards uncaught errors to `errorHandler` middleware (registered after all routes in `app.ts`).

Domain errors carry a `code` (e.g., `"NOT_FOUND"`) but no HTTP status — the mapping lives in `errorHandler`.

| Error source  | What throws                                  | HTTP status                                                  |
| ------------- | -------------------------------------------- | ------------------------------------------------------------ |
| Invalid input | `Zod.parse()` throws `ZodError`              | 400                                                          |
| Auth failure  | `authMiddleware` throws `UnauthorizedError`  | 401 (via `errorHandler`, same as any `AppError`)             |
| Business rule | Application layer throws `AppError` subclass | Mapped by `code` in `errorHandler` (401, 403, 404, 409, 400) |
| Unexpected    | Anything else                                | 500 (no detail leak)                                         |

All error responses use RFC 9457 Problem Details format:

```json
{
  "type": "NOT_FOUND",
  "title": "NotFoundError",
  "status": 404,
  "detail": "Student 123 not found"
}
```

Throw domain errors from `application/` layer, never from handlers. Handlers only validate and delegate.

## Do NOT

- Put business logic or authZ in route handlers — route handlers do authN, validate, delegate
- Import infrastructure in application layer — only `domain/` (architecture test enforces this)
- Put API request/response schemas in `domain/` — API schemas live in `api/schemas/`
- Skip Zod validation — every handler validates all untyped data (`req.body`, `req.params`, `req.query`, `req.user` custom claims) with Zod `.parse()`. Never use `as` casts or `!` non-null assertions to work around `any` types. Never use `eslint-disable` — restructure the code to satisfy the rule instead.
- Register routes in `index.ts` — all HTTP routes go through `api/app.ts`
- Access Firestore without `.withConverter()`
- Manage transactions in repos — repos receive `tx` via UoW, never create their own

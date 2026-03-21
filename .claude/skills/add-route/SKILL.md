# Add HTTP Route

Use when adding a new API endpoint to the Express app. See [docs/BACKEND.md](../../../docs/BACKEND.md) for architecture overview and testing patterns.

## Steps

1. **Create the API request schema** in `backend/src/api/schemas/`:

   ```typescript
   // api/schemas/createUser.ts
   import { z } from "zod";

   export const CreateUserRequestSchema = z.object({
     name: z.string().min(1),
     email: z.string().email(),
   });

   export type CreateUserRequest = z.infer<typeof CreateUserRequestSchema>;
   ```

2. **Create the command/query handler** in `backend/src/application/`:
   - Write operation → `application/commands/`
   - Read operation → `application/queries/`

   ```typescript
   // application/commands/createUser.ts
   import type { UnitOfWork } from "../../domain/repositories/unitOfWork";
   import { ForbiddenError } from "../../domain/errors";

   interface CreateUserInput {
     name: string;
     email: string;
     organisationId: string;
     callerRole: string;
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
   import { CreateUserRequestSchema } from "./schemas/createUser";
   import { createUser } from "../application/commands/createUser";
   import { createUnitOfWork } from "../infrastructure/firestore/firestoreUnitOfWork";

   export async function createUserHandler(req: Request, res: Response) {
     const input = CreateUserRequestSchema.parse(req.body);
     const result = await createUser(
       {
         ...input,
         organisationId: req.user!.organisationId,
         callerRole: req.user!.role,
       },
       createUnitOfWork(),
     );
     res.status(201).json(result);
   }
   ```

4. **Register in `backend/src/api/app.ts`**:

   ```typescript
   import { createUserHandler } from "./createUser";
   app.post("/users", authMiddleware, createUserHandler);
   ```

   No changes to `index.ts` needed — the Express app picks up the new route automatically.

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

| Layer             | Does                                                          | Imports from                                      |
| ----------------- | ------------------------------------------------------------- | ------------------------------------------------- |
| `api/`            | AuthN, validate input, create UoW, delegate, format response  | `api/schemas/`, `application/`, `infrastructure/` |
| `application/`    | AuthZ, business logic via `uow.run()`                         | `domain/` only                                    |
| `domain/`         | Entities, value objects, repository + UoW interfaces          | Nothing (pure TypeScript, no Zod)                 |
| `infrastructure/` | UoW + repo implementations, Firestore Zod schemas, converters | `domain/`                                         |

## Do NOT

- Put business logic or authZ in route handlers — route handlers do authN, validate, delegate
- Import infrastructure in application layer — only `domain/` (architecture test enforces this)
- Put API request/response schemas in `domain/` — API schemas live in `api/schemas/`
- Skip Zod validation — every handler validates input before processing
- Register routes in `index.ts` — all HTTP routes go through `api/app.ts`
- Access Firestore without `.withConverter()`
- Manage transactions in repos — repos receive `tx` via UoW, never create their own

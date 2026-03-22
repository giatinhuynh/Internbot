# Firestore Schema

Firestore is schemaless — there is no database-level enforcement. Schema is enforced at the application level using Zod + typed converters.

## How It Works

| Layer                    | What                                               | Why                              |
| ------------------------ | -------------------------------------------------- | -------------------------------- |
| Zod schema               | Single source of truth for document shape          | Type safety + runtime validation |
| `createZodConverter()`   | Validates on every read and write                  | Catches bad data at the boundary |
| `_schemaVersion` field   | Tracks document version                            | Enables lazy migration           |
| Firestore Security Rules | Deny-all for client SDK — all access via Admin SDK | Blocks direct client access      |

## Defining a Schema

Every Firestore collection gets a Zod schema in `backend/src/infrastructure/firestore/schemas/`:

```typescript
// infrastructure/firestore/schemas/user.ts
import { z } from "zod";
import { Timestamp } from "firebase-admin/firestore";

export const UserSchema = z.object({
  name: z.string().min(1),
  email: z.email(),
  role: z.enum(["admin", "member", "viewer"]),
  organisationId: z.string(),
  createdAt: z.instanceof(Timestamp),
  _schemaVersion: z.literal(1),
});
// Domain entity (User) is defined separately in domain/entities/ as plain TypeScript
```

## Using Converters

Always access Firestore through a converter — never raw:

```typescript
// infrastructure/firestore/collections.ts (created when adding the first collection)
import { db } from "./firestoreClient";
import { createZodConverter } from "./zodConverter";
import { UserSchema } from "./schemas/user";

const userConverter = createZodConverter(UserSchema);

export const usersCollection = (orgId: string) =>
  db
    .collection("users")
    .where("organisationId", "==", orgId)
    .withConverter(userConverter);
```

```typescript
// In a use case or handler
const snap = await usersCollection(orgId).get();
const users = snap.docs.map((d) => d.data()); // User[] — fully typed and validated
```

## Data Evolution

Firestore has no migrations like SQL. Use the **expand and contract** pattern.

Use the `/evolve-schema` skill for step-by-step guidance on non-breaking changes, breaking changes (with `createMigratingConverter()`), and backfill scripts.

## Rules

- Every document has `_schemaVersion: number`
- Every collection reference uses `.withConverter()`
- Firestore Zod schemas live in `infrastructure/firestore/schemas/`
- Converters live in `infrastructure/firestore/`
- Domain entities are plain TypeScript in `domain/entities/` — no Zod
- Lazy migration is the default — eager backfill only when a query requires the field
- Never access `db.collection()` without a converter

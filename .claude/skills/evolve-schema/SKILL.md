# Evolve Firestore Schema

Use when changing the shape of a Firestore document (adding, renaming, or removing fields).

## Determine the change type

- **Non-breaking** (adding an optional/defaulted field) → go to Step A
- **Breaking** (renaming, removing, or changing a field type) → go to Step B

---

## Step A: Non-breaking change (add a field)

1. **Update the Zod schema** — add the field with a default:

   ```typescript
   // infrastructure/firestore/schemas/user.ts
   export const UserSchema = z.object({
     // ... existing fields
     role: z.enum(["admin", "member", "viewer"]).default("member"),
     _schemaVersion: z.literal(1), // version stays the same
   });
   ```

2. **Deploy** — new writes include the field, old docs work via the default.

3. **Optionally backfill** old docs if a new query depends on this field (see Backfill below).

Done.

---

## Step B: Breaking change (rename, remove, or change type)

1. **Create a new schema version**:

   ```typescript
   // infrastructure/firestore/schemas/user.ts
   export const UserSchemaV2 = z.object({
     // ... updated fields
     role: z.enum(["admin", "member", "viewer"]),
     _schemaVersion: z.literal(2),
   });
   ```

2. **Update the converter** to use `createMigratingConverter()`:

   ```typescript
   // infrastructure/firestore/collections.ts
   import { createMigratingConverter } from "./zodConverter";
   import { UserSchemaV2 } from "./schemas/user";

   const userConverter = createMigratingConverter(
     UserSchemaV2,
     (data) => ({
       ...data,
       role: "member", // default for v1 docs
       _schemaVersion: 2,
     }),
     2, // current version
   );
   ```

   When a v1 document is read, the converter migrates it and writes back (fire-and-forget).

3. **Write an integration test** that reads a v1 doc and verifies it migrates correctly.

4. **If the field is needed by a new query**, add a backfill (see below).

5. **Run checks**:
   ```bash
   pnpm run lint && pnpm run typecheck && pnpm run test:all
   ```

---

## Backfill (eager migration)

Only needed when a new query depends on a field that old docs don't have:

```typescript
// backend/scripts/backfill-user-role.ts
import { db } from "../src/infrastructure/firestore/firestoreClient";
import { createZodConverter } from "../src/infrastructure/firestore/zodConverter";
import { UserSchemaV2 } from "../src/infrastructure/firestore/schemas/user";

const userConverter = createZodConverter(UserSchemaV2);

const snap = await db
  .collection("users")
  .withConverter(userConverter)
  .where("organisationId", "==", orgId)
  .where("_schemaVersion", "<", 2)
  .limit(500)
  .get();

const batch = db.batch();
for (const doc of snap.docs) {
  batch.update(doc.ref, { role: "member", _schemaVersion: 2 });
}
await batch.commit();
// Run per organisation, repeatedly until no docs remain
```

## Do NOT

- Remove the `_schemaVersion` field — every document must have it
- Access Firestore without `.withConverter()` — never raw access
- Skip the migration function in `createMigratingConverter()` for breaking changes
- Assume old docs have the new field — always provide defaults or migrate

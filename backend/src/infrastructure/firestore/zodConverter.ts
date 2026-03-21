import type {
  FirestoreDataConverter,
  DocumentData,
  QueryDocumentSnapshot,
} from "firebase-admin/firestore";
import type { ZodType } from "zod";

/**
 * Creates a Firestore converter that validates documents with Zod on read and write.
 * Use with `.withConverter()` on every collection/doc reference.
 */
export function createZodConverter<T>(
  schema: ZodType<T>,
): FirestoreDataConverter<T> {
  return {
    toFirestore(doc: T): DocumentData {
      return schema.parse(doc) as DocumentData;
    },
    fromFirestore(snapshot: QueryDocumentSnapshot): T {
      return schema.parse(snapshot.data());
    },
  };
}

/**
 * Creates a migrating converter that handles multiple schema versions.
 * When a document is read with an old version, it's migrated in-memory
 * and written back to Firestore (fire-and-forget).
 */
export function createMigratingConverter<T>(
  currentSchema: ZodType<T>,
  migrate: (data: DocumentData) => T,
  currentVersion: number,
): FirestoreDataConverter<T> {
  return {
    toFirestore(doc: T): DocumentData {
      return currentSchema.parse(doc) as DocumentData;
    },
    fromFirestore(snapshot: QueryDocumentSnapshot): T {
      const data = snapshot.data();
      const version = (data._schemaVersion as number | undefined) ?? 1;

      if (version < currentVersion) {
        const migrated = migrate(data);
        snapshot.ref
          .set(currentSchema.parse(migrated) as DocumentData)
          .catch(console.error);
        return migrated;
      }

      return currentSchema.parse(data);
    },
  };
}

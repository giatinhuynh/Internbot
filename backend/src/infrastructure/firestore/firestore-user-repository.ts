import type { Transaction, DocumentReference } from 'firebase-admin/firestore'
import { FieldValue } from '../config/firebase-admin'
import { adminDb } from '../config/firebase-admin'
import type {
  NewUserInput,
  UserRecord,
  UserRepository,
  UserUpdatePatch,
} from '../../domain/repositories/user-repository'
import { USER_SCHEMA_VERSION } from '../../domain/entities/user'
import { userStorageSchema, type UserStorage } from './schemas/user'
import { mapStorageToUser, studentProfileToStorage } from './mappers/user'
import { translateFirestoreErrors } from './translate-firestore-errors'

/**
 * Session-scoped Firestore implementation of `UserRepository`.
 *
 * Constructed by `FirestoreUnitOfWork.execute` with a live `Transaction`.
 * All reads/writes run inside the transaction; there is no public constructor
 * path that bypasses it.
 */
export class FirestoreUserRepository implements UserRepository {
  constructor(private readonly txn: Transaction) {}

  async findById(id: string): Promise<UserRecord | null> {
    return translateFirestoreErrors(
      async () => {
        const ref = adminDb.collection('users').doc(id)
        const snap = await this.txn.get(ref)
        if (!snap.exists) return null
        return toUserRecord(snap.id, snap.data() as unknown, snap.updateTime)
      },
      { op: 'users.findById', id }
    )
  }

  async findByFirebaseUid(firebaseUid: string): Promise<UserRecord | null> {
    return translateFirestoreErrors(
      async () => {
        const query = adminDb.collection('users').where('firebaseUid', '==', firebaseUid).limit(1)
        const result = await this.txn.get(query)
        if (result.empty) return null
        const doc = result.docs[0]!
        return toUserRecord(doc.id, doc.data(), doc.updateTime)
      },
      { op: 'users.findByFirebaseUid' }
    )
  }

  async create(input: NewUserInput): Promise<{ id: string }> {
    return translateFirestoreErrors(
      async () => {
        const ref = adminDb.collection('users').doc()
        const doc: Record<string, unknown> = {
          firebaseUid: input.firebaseUid,
          email: input.email,
          role: input.role,
          status: 'active',
          onboardingStage:
            input.studentProfile?.profileStatus === 'complete'
              ? 'profile_complete'
              : 'profile_pending',
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
          _schemaVersion: USER_SCHEMA_VERSION,
        }
        if (input.displayName !== undefined) doc['displayName'] = input.displayName
        if (input.studentProfile !== undefined) {
          doc['studentProfile'] = studentProfileToStorage(input.studentProfile)
        }
        this.txn.set(ref, doc)
        return { id: ref.id }
      },
      { op: 'users.create' }
    )
  }

  async update(id: string, patch: UserUpdatePatch): Promise<{ id: string }> {
    return translateFirestoreErrors(
      async () => {
        const ref = adminDb.collection('users').doc(id)
        const update: Record<string, unknown> = { updatedAt: FieldValue.serverTimestamp() }
        if (patch.displayName !== undefined) update['displayName'] = patch.displayName
        if (patch.onboardingStage !== undefined) update['onboardingStage'] = patch.onboardingStage
        if (patch.studentProfile !== undefined) {
          update['studentProfile'] = studentProfileToStorage(patch.studentProfile)
        }
        this.txn.update(ref, update)
        return { id }
      },
      { op: 'users.update', id }
    )
  }

  async markAcademicInfoConfirmed(id: string): Promise<void> {
    await translateFirestoreErrors(
      async () => {
        const ref = adminDb.collection('users').doc(id)
        // Dot-path update targets the nested field without rewriting the whole
        // studentProfile map. Idempotent: if the caller re-invokes after the
        // first complete transition, the timestamp is overwritten — callers
        // must only call this on the first transition (enforced in the
        // UpdateUserProfile command handler).
        this.txn.update(ref, {
          'studentProfile.academicInfo.confirmedAt': FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        })
      },
      { op: 'users.markAcademicInfoConfirmed', id }
    )
  }
}

function toUserRecord(
  id: string,
  raw: unknown,
  updateTime: { toMillis(): number } | undefined
): UserRecord {
  const parsed = userStorageSchema.safeParse(raw)
  if (!parsed.success) {
    throw new Error(`users/${id} storage-shape validation failed: ${parsed.error.message}`)
  }
  const storage: UserStorage = parsed.data
  const user = mapStorageToUser(id, storage)
  const etag = updateTime ? `W/"${updateTime.toMillis()}"` : ''
  return { user, etag }
}

// `DocumentReference` is re-declared here only to avoid an unused-import lint;
// the repository does not expose Firestore types beyond this file.
export type _DocumentReference = DocumentReference

import type { User } from '../entities/user'
import type { Role, OnboardingStage } from '../value-objects/user-enums'
import type { StudentProfile } from '../value-objects/student-profile'

/**
 * A persisted user with its concurrency version.
 *
 * `etag` is derived from the persistence layer's native version token on reads
 * (e.g. Firestore `updateTime`). It is empty on records just returned from
 * `create`/`update` — Firestore cannot re-read a document inside the same
 * transaction after a write, so callers re-read via `findById` outside the
 * transaction to obtain a fresh etag.
 */
export interface UserRecord {
  user: User
  etag: string
}

/**
 * Input accepted by UserRepository.create. The implementation fills in
 * `status`, `onboardingStage`, `createdAt`, `updatedAt`, and any persistence-
 * layer housekeeping (e.g. storage schema version).
 */
export interface NewUserInput {
  firebaseUid: string
  email: string
  displayName?: string
  role: Role
  studentProfile?: StudentProfile
}

/**
 * Patch shape for UserRepository.update.
 *
 * Identity fields (`firebaseUid`, `email`, `role`) are deliberately absent —
 * they sync from Firebase Auth via POST /auth/sync, not through update.
 * The repository sets `updatedAt` to server time on every successful write.
 */
export interface UserUpdatePatch {
  displayName?: string
  studentProfile?: StudentProfile
  onboardingStage?: OnboardingStage
}

/**
 * UserRepository — session-scoped read/write port over the `users` aggregate.
 *
 * Obtained from UnitOfWorkContext.users inside `uow.execute(...)`. Domain-layer
 * port: implementations live in infrastructure/ and must never leak persistence
 * types (Firestore Timestamp, DocumentSnapshot, etc.) through this interface.
 */
export interface UserRepository {
  findById(id: string): Promise<UserRecord | null>
  findByFirebaseUid(firebaseUid: string): Promise<UserRecord | null>
  create(input: NewUserInput): Promise<{ id: string }>
  update(id: string, patch: UserUpdatePatch): Promise<{ id: string }>
  /**
   * Record the first-complete confirmation timestamp on the embedded
   * `studentProfile.academicInfo.confirmedAt` using the persistence layer's
   * server clock. Idempotent — repeated calls preserve the original value.
   */
  markAcademicInfoConfirmed(id: string): Promise<void>
}

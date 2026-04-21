import type { OnboardingStage, Role, UserStatus } from '../value-objects/user-enums'
import type { StudentProfile } from '../value-objects/student-profile'

/**
 * User entity — root of the user aggregate.
 *
 * Identity by `id` (Firestore auto-id). `firebaseUid` bridges to Firebase Auth
 * and is never used as a foreign key (per WORKFLOW-API-SPEC.md §6).
 *
 * Mutable (entity, not VO): updates produce new instances via `with...`
 * helpers to preserve persistence-layer immutability guarantees. The
 * repository is responsible for persisting state changes.
 */
export class User {
  constructor(
    public readonly id: string,
    public readonly firebaseUid: string,
    public readonly email: string,
    public readonly role: Role,
    public readonly status: UserStatus,
    public readonly onboardingStage: OnboardingStage,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
    public readonly displayName: string | undefined,
    public readonly studentProfile: StudentProfile | undefined
  ) {}

  isStudent(): this is User & { studentProfile: StudentProfile } {
    return this.role === 'student' && this.studentProfile !== undefined
  }

  isCoordinator(): boolean {
    return this.role === 'coordinator'
  }

  /**
   * Owner check used by role guards — a caller with this platform id is the
   * owner of this user record.
   */
  isOwnedBy(platformUserId: string): boolean {
    return this.id === platformUserId
  }

  withDisplayName(displayName: string | undefined): User {
    return this.copy({ displayName })
  }

  withStudentProfile(profile: StudentProfile): User {
    return this.copy({
      studentProfile: profile,
      onboardingStage: profile.isComplete() ? 'profile_complete' : 'profile_pending',
    })
  }

  private copy(patch: Partial<UserFields>): User {
    return new User(
      patch.id ?? this.id,
      patch.firebaseUid ?? this.firebaseUid,
      patch.email ?? this.email,
      patch.role ?? this.role,
      patch.status ?? this.status,
      patch.onboardingStage ?? this.onboardingStage,
      patch.createdAt ?? this.createdAt,
      patch.updatedAt ?? this.updatedAt,
      'displayName' in patch ? patch.displayName : this.displayName,
      'studentProfile' in patch ? patch.studentProfile : this.studentProfile
    )
  }
}

interface UserFields {
  id: string
  firebaseUid: string
  email: string
  role: Role
  status: UserStatus
  onboardingStage: OnboardingStage
  createdAt: Date
  updatedAt: Date
  displayName: string | undefined
  studentProfile: StudentProfile | undefined
}

/**
 * Storage schema version — bumped when the persisted shape changes in a
 * non-backwards-compatible way. See `/evolve-schema` skill.
 */
export const USER_SCHEMA_VERSION = 1 as const

import type { ProfileStatus } from './user-enums'
import type { AcademicInfo } from './academic-info'

/**
 * StudentProfile — value object embedded in the User entity for students.
 *
 * Immutable. Mutations produce new instances via the `with...` helpers.
 * Domain rules (`isComplete`, `deriveStatus`) live as methods on the VO so
 * the rule and the data are colocated — no separate domain service.
 *
 * Per WORKFLOW-API-SPEC.md §8.2A:
 *   - studentNumber is immutable after first POST /auth/sync
 *   - semesterSelectedAt is set on first successful semester selection only
 *   - profileStatus is derived server-side and is not writable by clients
 */
export class StudentProfile {
  constructor(
    public readonly studentNumber: string,
    public readonly profileStatus: ProfileStatus,
    public readonly programCode: string | undefined,
    public readonly phone: string | undefined,
    public readonly academicInfo: AcademicInfo | undefined,
    public readonly semesterId: string | undefined,
    public readonly semesterSelectedAt: Date | undefined
  ) {}

  /**
   * Domain rule: a profile is complete when all required identity and
   * academic sub-fields are present. Precondition for semester selection
   * (see §7.6). Used by the command handler to derive `profileStatus`.
   */
  isComplete(): boolean {
    if (!this.studentNumber) return false
    if (!this.programCode) return false
    if (!this.academicInfo) return false
    return this.academicInfo.hasAllRequiredFields()
  }

  /** Returns the `ProfileStatus` this profile should have right now. */
  deriveStatus(): ProfileStatus {
    return this.isComplete() ? 'complete' : 'incomplete'
  }

  withProgramCode(code: string): StudentProfile {
    return this.copy({ programCode: code })
  }

  withPhone(phone: string | undefined): StudentProfile {
    return this.copy({ phone })
  }

  withAcademicInfo(info: AcademicInfo | undefined): StudentProfile {
    return this.copy({ academicInfo: info })
  }

  withProfileStatus(status: ProfileStatus): StudentProfile {
    return this.copy({ profileStatus: status })
  }

  withSemester(semesterId: string, selectedAt: Date): StudentProfile {
    // semesterSelectedAt is set only on the first successful selection.
    const preserved = this.semesterSelectedAt ?? selectedAt
    return this.copy({ semesterId, semesterSelectedAt: preserved })
  }

  private copy(patch: Partial<StudentProfileFields>): StudentProfile {
    return new StudentProfile(
      patch.studentNumber ?? this.studentNumber,
      patch.profileStatus ?? this.profileStatus,
      'programCode' in patch ? patch.programCode : this.programCode,
      'phone' in patch ? patch.phone : this.phone,
      'academicInfo' in patch ? patch.academicInfo : this.academicInfo,
      'semesterId' in patch ? patch.semesterId : this.semesterId,
      'semesterSelectedAt' in patch ? patch.semesterSelectedAt : this.semesterSelectedAt
    )
  }
}

interface StudentProfileFields {
  studentNumber: string
  profileStatus: ProfileStatus
  programCode: string | undefined
  phone: string | undefined
  academicInfo: AcademicInfo | undefined
  semesterId: string | undefined
  semesterSelectedAt: Date | undefined
}

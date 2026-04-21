/**
 * Wire-format DTOs returned in HTTP responses.
 *
 * ISO 8601 UTC timestamp strings, no `firebaseUid`, no internal fields.
 * Separate from domain/application types per the four-layer data-model rule.
 */

export interface AcademicInfoResponse {
  programName: string
  programLevel: 'undergraduate' | 'postgraduate'
  programStatus?: 'active_in_program' | 'completed' | 'discontinued'
  majors?: readonly string[]
  minors?: readonly string[]
  unitsAttempted: number
  creditUnitsEarned: number
  gpa: number
  currentStudyLoad: 'full_time' | 'part_time' | 'unknown'
  notes?: string
  confirmedAt: string | null
}

export interface StudentProfileResponse {
  studentNumber: string
  programCode: string | null
  phone: string | null
  academicInfo: AcademicInfoResponse | null
  semesterId?: string | null
  semesterSelectedAt?: string | null
  profileStatus: 'incomplete' | 'complete'
}

export type CurrentWorkflowStep =
  | 'profile'
  | 'semester_selection'
  | 'opportunity_browsing'
  | 'offer_stage'
  | 'completed'

interface UserResponseBase {
  id: string
  email: string
  displayName: string | null
  status: 'active' | 'inactive' | 'blocked'
  onboardingStage: 'profile_pending' | 'profile_complete'
}

export interface StudentUserResponse extends UserResponseBase {
  role: 'student'
  currentWorkflowStep: CurrentWorkflowStep
  studentProfile: StudentProfileResponse
}

export interface CoordinatorUserResponse extends UserResponseBase {
  role: 'coordinator'
}

export type UserResponse = StudentUserResponse | CoordinatorUserResponse

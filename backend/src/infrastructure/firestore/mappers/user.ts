import type { Timestamp } from 'firebase-admin/firestore'
import { User, USER_SCHEMA_VERSION } from '../../../domain/entities/user'
import { StudentProfile } from '../../../domain/value-objects/student-profile'
import { AcademicInfo } from '../../../domain/value-objects/academic-info'
import type { UserStorage } from '../schemas/user'
import { Timestamp as FsTimestamp } from '../../config/firebase-admin'

/**
 * Mappers between Firestore storage shape (Timestamp-based) and the domain
 * (class-based, Date timestamps).
 *
 * Firestore types stay confined to `infrastructure/firestore/`. Domain classes
 * are constructed here from storage data so the rest of the code only deals
 * with the pure-TS domain model.
 */

function tsToDate(ts: Timestamp | undefined): Date | undefined {
  return ts ? ts.toDate() : undefined
}

function mapAcademicInfo(
  a: NonNullable<NonNullable<UserStorage['studentProfile']>['academicInfo']>
): AcademicInfo {
  return new AcademicInfo(
    a.programName,
    a.programLevel,
    a.unitsAttempted,
    a.creditUnitsEarned,
    a.gpa,
    a.currentStudyLoad,
    a.programStatus,
    a.majors,
    a.minors,
    a.notes,
    tsToDate(a.confirmedAt)
  )
}

function mapStudentProfile(p: NonNullable<UserStorage['studentProfile']>): StudentProfile {
  return new StudentProfile(
    p.studentNumber,
    p.profileStatus,
    p.programCode,
    p.phone,
    p.academicInfo ? mapAcademicInfo(p.academicInfo) : undefined,
    p.semesterId,
    tsToDate(p.semesterSelectedAt)
  )
}

/** Firestore storage shape + document id → domain `User` entity. */
export function mapStorageToUser(id: string, storage: UserStorage): User {
  return new User(
    id,
    storage.firebaseUid,
    storage.email,
    storage.role,
    storage.status,
    storage.onboardingStage,
    storage.createdAt.toDate(),
    storage.updatedAt.toDate(),
    storage.displayName,
    storage.studentProfile ? mapStudentProfile(storage.studentProfile) : undefined
  )
}

/**
 * Build a write-payload for Firestore from an `AcademicInfo` value object.
 *
 * `confirmedAt`: on the FIRST transition to `profileStatus: complete`, the
 * repository's `markAcademicInfoConfirmed` method writes
 * `FieldValue.serverTimestamp()` to this nested field. On every subsequent
 * write we preserve the already-set `Date` by translating it back to a
 * Firestore `Timestamp` here — otherwise rewriting `academicInfo` would
 * erase `confirmedAt` from the document.
 */
export function academicInfoToStorage(a: AcademicInfo): Record<string, unknown> {
  const out: Record<string, unknown> = {
    programName: a.programName,
    programLevel: a.programLevel,
    unitsAttempted: a.unitsAttempted,
    creditUnitsEarned: a.creditUnitsEarned,
    gpa: a.gpa,
    currentStudyLoad: a.currentStudyLoad,
  }
  if (a.programStatus !== undefined) out['programStatus'] = a.programStatus
  if (a.majors !== undefined) out['majors'] = a.majors
  if (a.minors !== undefined) out['minors'] = a.minors
  if (a.notes !== undefined) out['notes'] = a.notes
  if (a.confirmedAt !== undefined) out['confirmedAt'] = FsTimestamp.fromDate(a.confirmedAt)
  return out
}

/** Build a write-payload for the embedded `studentProfile` map. */
export function studentProfileToStorage(p: StudentProfile): Record<string, unknown> {
  const out: Record<string, unknown> = {
    studentNumber: p.studentNumber,
    profileStatus: p.profileStatus,
  }
  if (p.programCode !== undefined) out['programCode'] = p.programCode
  if (p.phone !== undefined) out['phone'] = p.phone
  if (p.academicInfo !== undefined) out['academicInfo'] = academicInfoToStorage(p.academicInfo)
  if (p.semesterId !== undefined) out['semesterId'] = p.semesterId
  // semesterSelectedAt is written only via dedicated repository methods.
  return out
}

/** Storage-schema version exposed for converter construction. */
export { USER_SCHEMA_VERSION }

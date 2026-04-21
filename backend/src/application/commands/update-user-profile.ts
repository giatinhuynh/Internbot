import type { RequestActor } from '../actor'
import type { UnitOfWork } from '../ports/unit-of-work'
import {
  NotFoundError,
  ForbiddenError,
  MethodNotAllowedError,
  ValidationError,
  PreconditionFailedError,
} from '../../domain/errors'
import type { StudentProfile } from '../../domain/value-objects/student-profile'
import { AcademicInfo } from '../../domain/value-objects/academic-info'

/**
 * PATCH /api/v1/users/:id command — updates the embedded `studentProfile`.
 *
 * Per WORKFLOW-API-SPEC.md §7.2:
 *   - Student-only. Coordinators → 405 with `Allow: GET`
 *   - studentNumber is immutable after first sync (same value = no-op; different = 400)
 *   - profileStatus is derived server-side (never trusted from client)
 *   - `academicInfo.confirmedAt` is set exactly once on the first write that
 *     transitions profileStatus from incomplete to complete
 *
 * Authz is inline — each handler owns its rules. Strict CQRS: returns `{ id }`
 * only; the route runs a follow-up `GetUserQueryHandler` for the response body.
 */
export interface AcademicInfoPatch {
  programName: string
  programLevel: 'undergraduate' | 'postgraduate'
  unitsAttempted: number
  creditUnitsEarned: number
  gpa: number
  currentStudyLoad: 'full_time' | 'part_time' | 'unknown'
  programStatus?: 'active_in_program' | 'completed' | 'discontinued'
  majors?: readonly string[]
  minors?: readonly string[]
  notes?: string
}

export interface UpdateUserProfileCommand {
  actor: RequestActor
  targetId: string
  expectedETag: string | undefined
  patch: {
    studentNumber?: string
    programCode?: string
    phone?: string | null
    academicInfo?: AcademicInfoPatch
  }
}

export interface UpdateUserProfileResult {
  id: string
}

export class UpdateUserProfileCommandHandler {
  constructor(private readonly uow: UnitOfWork) {}

  async handle(cmd: UpdateUserProfileCommand): Promise<UpdateUserProfileResult> {
    const platformUser = cmd.actor.platformUser
    if (!platformUser) {
      throw new ForbiddenError(
        'Caller has no platform user record. Call POST /api/v1/auth/sync first.',
        'no_platform_user'
      )
    }
    if (platformUser.role === 'coordinator') {
      throw new MethodNotAllowedError(
        'GET',
        'Coordinators have no writable user fields in v1',
        'role_restricted_action'
      )
    }
    if (platformUser.id !== cmd.targetId) {
      throw new ForbiddenError('Students may only update their own record', 'student_not_owner')
    }

    return this.uow.execute(async (ctx) => {
      const existing = await ctx.users.findById(cmd.targetId)
      if (!existing) throw new NotFoundError('User', cmd.targetId)
      if (!existing.user.isStudent()) {
        throw new ForbiddenError('Cannot edit a non-student user record')
      }

      if (
        cmd.expectedETag !== undefined &&
        cmd.expectedETag !== '' &&
        cmd.expectedETag !== existing.etag
      ) {
        throw new PreconditionFailedError('ETag does not match current resource version')
      }

      const existingProfile = existing.user.studentProfile
      if (
        cmd.patch.studentNumber !== undefined &&
        cmd.patch.studentNumber !== existingProfile.studentNumber
      ) {
        throw new ValidationError(
          'studentNumber is immutable after first sync',
          'immutable_field',
          [
            {
              field: 'studentProfile.studentNumber',
              code: 'immutable',
              message:
                'studentNumber is set once at first POST /auth/sync and cannot be changed',
            },
          ]
        )
      }

      let merged: StudentProfile = existingProfile
      if (cmd.patch.programCode !== undefined) {
        merged = merged.withProgramCode(cmd.patch.programCode)
      }
      if (cmd.patch.phone !== undefined) {
        merged = merged.withPhone(cmd.patch.phone === null ? undefined : cmd.patch.phone)
      }
      if (cmd.patch.academicInfo !== undefined) {
        const preservedConfirmedAt = existingProfile.academicInfo?.confirmedAt
        const nextAcademic = new AcademicInfo(
          cmd.patch.academicInfo.programName,
          cmd.patch.academicInfo.programLevel,
          cmd.patch.academicInfo.unitsAttempted,
          cmd.patch.academicInfo.creditUnitsEarned,
          cmd.patch.academicInfo.gpa,
          cmd.patch.academicInfo.currentStudyLoad,
          cmd.patch.academicInfo.programStatus,
          cmd.patch.academicInfo.majors,
          cmd.patch.academicInfo.minors,
          cmd.patch.academicInfo.notes,
          preservedConfirmedAt
        )
        merged = merged.withAcademicInfo(nextAcademic)
      }

      const nextStatus = merged.deriveStatus()
      merged = merged.withProfileStatus(nextStatus)

      const wasComplete = existingProfile.profileStatus === 'complete'
      const isFirstComplete =
        !wasComplete && nextStatus === 'complete' && merged.academicInfo !== undefined

      await ctx.users.update(cmd.targetId, {
        studentProfile: merged,
        onboardingStage: nextStatus === 'complete' ? 'profile_complete' : 'profile_pending',
      })

      if (isFirstComplete) {
        await ctx.users.markAcademicInfoConfirmed(cmd.targetId)
      }

      return { id: cmd.targetId }
    })
  }
}

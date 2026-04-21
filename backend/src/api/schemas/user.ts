import { z } from 'zod'

/**
 * Request body schemas for user-facing routes. Zod lives only at api/infra
 * boundaries — domain and application are zod-free.
 */

export const authSyncRequestSchema = z
  .object({
    studentNumber: z.string().trim().min(1).optional(),
    displayName: z.string().trim().min(1).optional(),
  })
  .strict()

export type AuthSyncRequest = z.infer<typeof authSyncRequestSchema>

const programLevel = z.enum(['undergraduate', 'postgraduate'])
const programStatus = z.enum(['active_in_program', 'completed', 'discontinued'])
const studyLoad = z.enum(['full_time', 'part_time', 'unknown'])

const academicInfoRequestSchema = z
  .object({
    programName: z.string().min(1),
    programLevel,
    unitsAttempted: z.number().nonnegative(),
    creditUnitsEarned: z.number().nonnegative(),
    gpa: z.number().min(0).max(4),
    currentStudyLoad: studyLoad,
    programStatus: programStatus.optional(),
    majors: z.array(z.string()).optional(),
    minors: z.array(z.string()).optional(),
    notes: z.string().optional(),
  })
  .strict()

export const studentProfilePatchSchema = z
  .object({
    studentNumber: z.string().min(1).optional(),
    programCode: z.string().min(1).optional(),
    phone: z.string().min(1).nullable().optional(),
    academicInfo: academicInfoRequestSchema.optional(),
  })
  .strict()

export const patchUserRequestSchema = z
  .object({
    studentProfile: studentProfilePatchSchema,
  })
  .strict()

export type PatchUserRequest = z.infer<typeof patchUserRequestSchema>

/**
 * Writable fields rejected up front with a precise 400 rather than a generic
 * Zod "unrecognized key" failure. Keeps the spec §7.2 "immutable_field"
 * reason cleanly surfaced.
 */
export const FORBIDDEN_TOP_LEVEL_FIELDS: ReadonlySet<string> = new Set([
  'id',
  'email',
  'displayName',
  'role',
  'firebaseUid',
  'status',
  'onboardingStage',
  'createdAt',
  'updatedAt',
  '_schemaVersion',
])

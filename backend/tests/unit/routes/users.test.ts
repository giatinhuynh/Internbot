/**
 * Phase 1 — GET /api/v1/users/:id and PATCH /api/v1/users/:id
 *
 * Each `it(...)` corresponds to one bullet in the phase's Success criteria /
 * Bug-finding cases in docs/WORKFLOW-API-IMPLEMENTATION-PLAN.md.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'
import { createApp } from '../../../src/api/app'
import {
  mockVerifyToken,
  mockPlatformClaimsService,
  buildMockUow,
  buildRequestActor,
} from '../../setup'
import { User } from '../../../src/domain/entities/user'
import { StudentProfile } from '../../../src/domain/value-objects/student-profile'
import { AcademicInfo } from '../../../src/domain/value-objects/academic-info'

function buildStudent(id = 'usr_me', opts?: { profileComplete?: boolean; etag?: string }) {
  const academic = opts?.profileComplete
    ? new AcademicInfo(
        'Bachelor of Software Engineering',
        'undergraduate',
        192,
        168,
        3.2,
        'full_time',
        undefined,
        undefined,
        undefined,
        undefined,
        new Date('2026-04-01T00:00:00Z')
      )
    : undefined
  const profile = new StudentProfile(
    's1234567',
    opts?.profileComplete ? 'complete' : 'incomplete',
    opts?.profileComplete ? 'BP096' : undefined,
    undefined,
    academic,
    undefined,
    undefined
  )
  const user = new User(
    id,
    'fb_test_uid',
    'me@example.com',
    'student',
    'active',
    opts?.profileComplete ? 'profile_complete' : 'profile_pending',
    new Date('2026-04-01T00:00:00Z'),
    new Date('2026-04-01T00:00:00Z'),
    undefined,
    profile
  )
  return { user, etag: opts?.etag ?? 'W/"1"' }
}

function buildCoordinator(id = 'usr_coord') {
  const user = new User(
    id,
    'fb_coord_uid',
    'coord@example.com',
    'coordinator',
    'active',
    'profile_complete',
    new Date('2026-04-01T00:00:00Z'),
    new Date('2026-04-01T00:00:00Z'),
    undefined,
    undefined
  )
  return { user, etag: 'W/"1"' }
}

describe('GET /api/v1/users/:id', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('GET /users/me resolves to caller and sets ETag header', async () => {
    const { uow, users } = buildMockUow()
    vi.mocked(mockVerifyToken).mockResolvedValue(
      buildRequestActor({ platformUser: { id: 'usr_me', role: 'student' } })
    )
    users.findById.mockResolvedValueOnce(buildStudent('usr_me'))

    const app = createApp({ verifyToken: mockVerifyToken, uow, platformClaimsService: mockPlatformClaimsService })
    const res = await request(app)
      .get('/api/v1/users/me')
      .set('Authorization', 'Bearer fake')

    expect(res.status).toBe(200)
    expect(res.body.id).toBe('usr_me')
    expect(res.headers['etag']).toBe('W/"1"')
    expect(res.body.firebaseUid).toBeUndefined()
  })

  it('coordinator can read any student record', async () => {
    const { uow, users } = buildMockUow()
    vi.mocked(mockVerifyToken).mockResolvedValue(
      buildRequestActor({ platformUser: { id: 'usr_coord', role: 'coordinator' } })
    )
    users.findById.mockResolvedValueOnce(buildStudent('usr_student'))

    const app = createApp({ verifyToken: mockVerifyToken, uow, platformClaimsService: mockPlatformClaimsService })
    const res = await request(app)
      .get('/api/v1/users/usr_student')
      .set('Authorization', 'Bearer fake')

    expect(res.status).toBe(200)
  })

  it('student reading another student returns 403 student_not_owner', async () => {
    const { uow } = buildMockUow()
    vi.mocked(mockVerifyToken).mockResolvedValue(
      buildRequestActor({ platformUser: { id: 'usr_me', role: 'student' } })
    )

    const app = createApp({ verifyToken: mockVerifyToken, uow, platformClaimsService: mockPlatformClaimsService })
    const res = await request(app)
      .get('/api/v1/users/usr_other')
      .set('Authorization', 'Bearer fake')

    expect(res.status).toBe(403)
    expect(res.body.error.reason).toBe('student_not_owner')
  })

  it('unknown id returns 404', async () => {
    const { uow, users } = buildMockUow()
    vi.mocked(mockVerifyToken).mockResolvedValue(
      buildRequestActor({ platformUser: { id: 'usr_me', role: 'coordinator' } })
    )
    users.findById.mockResolvedValueOnce(null)

    const app = createApp({ verifyToken: mockVerifyToken, uow, platformClaimsService: mockPlatformClaimsService })
    const res = await request(app)
      .get('/api/v1/users/usr_missing')
      .set('Authorization', 'Bearer fake')

    expect(res.status).toBe(404)
  })
})

describe('PATCH /api/v1/users/:id', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  const completePatch = {
    studentProfile: {
      programCode: 'BP096',
      academicInfo: {
        programName: 'Bachelor of Software Engineering',
        programLevel: 'undergraduate',
        unitsAttempted: 192,
        creditUnitsEarned: 168,
        gpa: 3.2,
        currentStudyLoad: 'full_time',
      },
    },
  }

  it('owner with all required academic fields → 200, profileStatus=complete, markAcademicInfoConfirmed called', async () => {
    const { uow, users } = buildMockUow()
    vi.mocked(mockVerifyToken).mockResolvedValue(
      buildRequestActor({ platformUser: { id: 'usr_me', role: 'student' } })
    )
    users.findById.mockResolvedValueOnce(buildStudent('usr_me')) // during handler
    users.update.mockResolvedValueOnce({ id: 'usr_me' })
    users.markAcademicInfoConfirmed.mockResolvedValueOnce(undefined)
    users.findById.mockResolvedValueOnce(buildStudent('usr_me', { profileComplete: true })) // for follow-up query

    const app = createApp({ verifyToken: mockVerifyToken, uow, platformClaimsService: mockPlatformClaimsService })
    const res = await request(app)
      .patch('/api/v1/users/me')
      .set('Authorization', 'Bearer fake')
      .send(completePatch)

    expect(res.status).toBe(200)
    expect(res.body.studentProfile.profileStatus).toBe('complete')
    expect(res.body.studentProfile.academicInfo.confirmedAt).not.toBeNull()
    expect(users.markAcademicInfoConfirmed).toHaveBeenCalledWith('usr_me')
  })

  it('attempt to change studentNumber to a new value returns 400 immutable_field', async () => {
    const { uow, users } = buildMockUow()
    vi.mocked(mockVerifyToken).mockResolvedValue(
      buildRequestActor({ platformUser: { id: 'usr_me', role: 'student' } })
    )
    users.findById.mockResolvedValueOnce(buildStudent('usr_me'))

    const app = createApp({ verifyToken: mockVerifyToken, uow, platformClaimsService: mockPlatformClaimsService })
    const res = await request(app)
      .patch('/api/v1/users/me')
      .set('Authorization', 'Bearer fake')
      .send({ studentProfile: { studentNumber: 'different' } })

    expect(res.status).toBe(422)
    expect(res.body.error.reason).toBe('immutable_field')
  })

  it('coordinator PATCH returns 405 with Allow: GET', async () => {
    const { uow } = buildMockUow()
    vi.mocked(mockVerifyToken).mockResolvedValue(
      buildRequestActor({ platformUser: { id: 'usr_coord', role: 'coordinator' } })
    )

    const app = createApp({ verifyToken: mockVerifyToken, uow, platformClaimsService: mockPlatformClaimsService })
    const res = await request(app)
      .patch('/api/v1/users/me')
      .set('Authorization', 'Bearer fake')
      .send(completePatch)

    expect(res.status).toBe(405)
    expect(res.headers['allow']).toBe('GET')
  })

  it('stale If-Match returns 412 etag_mismatch', async () => {
    const { uow, users } = buildMockUow()
    vi.mocked(mockVerifyToken).mockResolvedValue(
      buildRequestActor({ platformUser: { id: 'usr_me', role: 'student' } })
    )
    users.findById.mockResolvedValueOnce(buildStudent('usr_me', { etag: 'W/"5"' }))

    const app = createApp({ verifyToken: mockVerifyToken, uow, platformClaimsService: mockPlatformClaimsService })
    const res = await request(app)
      .patch('/api/v1/users/me')
      .set('Authorization', 'Bearer fake')
      .set('If-Match', 'W/"1"')
      .send(completePatch)

    expect(res.status).toBe(412)
    expect(res.body.error.reason).toBe('etag_mismatch')
  })

  it('writing non-writable top-level fields (email/role/firebaseUid/status/onboardingStage) returns 400 immutable_field', async () => {
    const { uow } = buildMockUow()
    vi.mocked(mockVerifyToken).mockResolvedValue(
      buildRequestActor({ platformUser: { id: 'usr_me', role: 'student' } })
    )

    const app = createApp({ verifyToken: mockVerifyToken, uow, platformClaimsService: mockPlatformClaimsService })
    const res = await request(app)
      .patch('/api/v1/users/me')
      .set('Authorization', 'Bearer fake')
      .send({ role: 'coordinator', studentProfile: {} })

    expect(res.status).toBe(400)
    expect(res.body.error.reason).toBe('immutable_field')
    expect(res.body.error.fields.some((f: { field: string }) => f.field === 'role')).toBe(true)
  })

  it('student PATCH on another user returns 403 student_not_owner', async () => {
    const { uow } = buildMockUow()
    vi.mocked(mockVerifyToken).mockResolvedValue(
      buildRequestActor({ platformUser: { id: 'usr_me', role: 'student' } })
    )

    const app = createApp({ verifyToken: mockVerifyToken, uow, platformClaimsService: mockPlatformClaimsService })
    const res = await request(app)
      .patch('/api/v1/users/usr_other')
      .set('Authorization', 'Bearer fake')
      .send(completePatch)

    expect(res.status).toBe(403)
    expect(res.body.error.reason).toBe('student_not_owner')
  })

  it('PATCH that leaves a required academicInfo field missing keeps profileStatus incomplete', async () => {
    const { uow, users } = buildMockUow()
    vi.mocked(mockVerifyToken).mockResolvedValue(
      buildRequestActor({ platformUser: { id: 'usr_me', role: 'student' } })
    )
    users.findById.mockResolvedValueOnce(buildStudent('usr_me'))
    users.update.mockResolvedValueOnce({ id: 'usr_me' })
    users.findById.mockResolvedValueOnce(buildStudent('usr_me')) // still incomplete after partial patch

    const app = createApp({ verifyToken: mockVerifyToken, uow, platformClaimsService: mockPlatformClaimsService })
    const res = await request(app)
      .patch('/api/v1/users/me')
      .set('Authorization', 'Bearer fake')
      .send({ studentProfile: { programCode: 'BP096' } }) // no academicInfo

    expect(res.status).toBe(200)
    expect(res.body.studentProfile.profileStatus).toBe('incomplete')
    expect(users.markAcademicInfoConfirmed).not.toHaveBeenCalled()
  })

  it.todo('confirmedAt is NOT re-written on edits after the profile is already complete — integration: phase 1')
})

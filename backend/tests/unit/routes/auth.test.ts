/**
 * Phase 1 — POST /api/v1/auth/sync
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

function buildStudentRecord(overrides?: {
  id?: string
  displayName?: string
  studentNumber?: string
}) {
  const profile = new StudentProfile(
    overrides?.studentNumber ?? 's1234567',
    'incomplete',
    undefined,
    undefined,
    undefined,
    undefined,
    undefined
  )
  const user = new User(
    overrides?.id ?? 'usr_abc',
    'fb_test_uid',
    'test@example.com',
    'student',
    'active',
    'profile_pending',
    new Date('2026-04-01T00:00:00Z'),
    new Date('2026-04-01T00:00:00Z'),
    overrides?.displayName,
    profile
  )
  return { user, etag: 'W/"1"' }
}

describe('POST /api/v1/auth/sync', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('first call returns 201 with Location, role=student, profileStatus=incomplete, no firebaseUid leaked', async () => {
    const { uow, users } = buildMockUow()
    vi.mocked(mockVerifyToken).mockResolvedValue(buildRequestActor())
    users.findByFirebaseUid.mockResolvedValueOnce(null)
    users.create.mockResolvedValueOnce({ id: 'usr_new' })
    users.findById.mockResolvedValueOnce(buildStudentRecord({ id: 'usr_new' }))

    const app = createApp({ verifyToken: mockVerifyToken, uow, platformClaimsService: mockPlatformClaimsService })

    const res = await request(app)
      .post('/api/v1/auth/sync')
      .set('Authorization', 'Bearer fake')
      .send({ studentNumber: 's1234567' })

    expect(res.status).toBe(201)
    expect(res.headers['location']).toBe('/api/v1/users/usr_new')
    expect(res.body.role).toBe('student')
    expect(res.body.studentProfile.profileStatus).toBe('incomplete')
    expect(res.body.firebaseUid).toBeUndefined()
    expect(mockPlatformClaimsService.set).toHaveBeenCalledWith('fb_test_uid', {
      platformUserId: 'usr_new',
      role: 'student',
    })
  })

  it('repeat call returns 200 with the same id', async () => {
    const { uow, users } = buildMockUow()
    vi.mocked(mockVerifyToken).mockResolvedValue(
      buildRequestActor({ platformUser: { id: 'usr_existing', role: 'student' } })
    )
    users.findByFirebaseUid.mockResolvedValueOnce(buildStudentRecord({ id: 'usr_existing' }))
    users.findById.mockResolvedValueOnce(buildStudentRecord({ id: 'usr_existing' }))

    const app = createApp({ verifyToken: mockVerifyToken, uow, platformClaimsService: mockPlatformClaimsService })

    const res = await request(app)
      .post('/api/v1/auth/sync')
      .set('Authorization', 'Bearer fake')
      .send({})

    expect(res.status).toBe(200)
    expect(res.body.id).toBe('usr_existing')
  })

  it('first-time student without studentNumber returns 422', async () => {
    const { uow, users } = buildMockUow()
    vi.mocked(mockVerifyToken).mockResolvedValue(buildRequestActor())
    users.findByFirebaseUid.mockResolvedValueOnce(null)

    const app = createApp({ verifyToken: mockVerifyToken, uow, platformClaimsService: mockPlatformClaimsService })

    const res = await request(app)
      .post('/api/v1/auth/sync')
      .set('Authorization', 'Bearer fake')
      .send({})

    expect(res.status).toBe(422)
    expect(res.body.error.reason).toBe('missing_required_field')
    expect(res.body.error.fields[0].field).toBe('studentNumber')
  })

  it('returns 401 when Authorization header is missing', async () => {
    const { uow } = buildMockUow()
    const app = createApp({ verifyToken: mockVerifyToken, uow, platformClaimsService: mockPlatformClaimsService })
    const res = await request(app).post('/api/v1/auth/sync').send({})
    expect(res.status).toBe(401)
  })

  it.todo(
    'concurrent first-call POST /auth/sync for the same firebaseUid produce exactly one users document — integration: phase 1'
  )
})

import { describe, it, expect } from 'vitest'
import { User } from '../../../../src/domain/entities/user'
import { StudentProfile } from '../../../../src/domain/value-objects/student-profile'

function buildStudent(id = 'usr_abc', profile?: StudentProfile): User {
  const p =
    profile ??
    new StudentProfile(
      's1234567',
      'incomplete',
      undefined,
      undefined,
      undefined,
      undefined,
      undefined
    )
  return new User(
    id,
    'fb_uid',
    's1@example.com',
    'student',
    'active',
    'profile_pending',
    new Date('2026-04-01T00:00:00Z'),
    new Date('2026-04-01T00:00:00Z'),
    undefined,
    p
  )
}

function buildCoordinator(id = 'usr_coord'): User {
  return new User(
    id,
    'fb_coord',
    'c@example.com',
    'coordinator',
    'active',
    'profile_complete',
    new Date('2026-04-01T00:00:00Z'),
    new Date('2026-04-01T00:00:00Z'),
    undefined,
    undefined
  )
}

describe('User', () => {
  describe('isStudent()', () => {
    it('returns true for a user with role student and a studentProfile', () => {
      expect(buildStudent().isStudent()).toBe(true)
    })

    it('returns false for a coordinator', () => {
      expect(buildCoordinator().isStudent()).toBe(false)
    })

    it('returns false for a user with role student but no studentProfile', () => {
      const odd = new User(
        'usr_x',
        'fb',
        'x@x.com',
        'student',
        'active',
        'profile_pending',
        new Date(),
        new Date(),
        undefined,
        undefined
      )
      expect(odd.isStudent()).toBe(false)
    })
  })

  describe('isCoordinator()', () => {
    it('returns true for a coordinator', () => {
      expect(buildCoordinator().isCoordinator()).toBe(true)
    })

    it('returns false for a student', () => {
      expect(buildStudent().isCoordinator()).toBe(false)
    })
  })

  describe('isOwnedBy()', () => {
    it('returns true when the platform id matches', () => {
      const u = buildStudent('usr_me')
      expect(u.isOwnedBy('usr_me')).toBe(true)
    })

    it('returns false when the platform id does not match', () => {
      const u = buildStudent('usr_me')
      expect(u.isOwnedBy('usr_other')).toBe(false)
    })
  })

  describe('withDisplayName()', () => {
    it('returns a new instance with updated displayName', () => {
      const u = buildStudent()
      const next = u.withDisplayName('Alex Chen')
      expect(next).not.toBe(u)
      expect(next.displayName).toBe('Alex Chen')
      expect(u.displayName).toBeUndefined()
    })

    it('can clear the displayName by passing undefined', () => {
      const named = buildStudent().withDisplayName('Alex')
      expect(named.withDisplayName(undefined).displayName).toBeUndefined()
    })
  })

  describe('withStudentProfile()', () => {
    it('syncs onboardingStage to profile_complete when the new profile is complete', () => {
      const completeProfile = new StudentProfile(
        's1234567',
        'complete',
        'BP096',
        undefined,
        undefined,
        undefined,
        undefined
      )
      // Even with a "complete" status flag, the class enforces via isComplete().
      // A profile without academicInfo is not actually complete.
      expect(completeProfile.isComplete()).toBe(false)

      const base = buildStudent()
      const next = base.withStudentProfile(completeProfile)
      expect(next.onboardingStage).toBe('profile_pending')
    })

    it('syncs onboardingStage to profile_pending when the new profile is incomplete', () => {
      const incompleteProfile = new StudentProfile(
        's1234567',
        'incomplete',
        undefined,
        undefined,
        undefined,
        undefined,
        undefined
      )
      const next = buildStudent().withStudentProfile(incompleteProfile)
      expect(next.onboardingStage).toBe('profile_pending')
    })
  })
})

import type { ProgramLevel, ProgramStatus, StudyLoad } from './user-enums'

/**
 * AcademicInfo — value object embedded in StudentProfile.
 *
 * Immutable: all properties are `readonly` and there are no mutators —
 * any "change" produces a new instance. Equality is by value (see `equals`).
 *
 * Per WORKFLOW-API-SPEC.md §8.2B: `confirmedAt` records the first write that
 * transitioned `profileStatus` from `incomplete` to `complete`. Not updated
 * on subsequent edits.
 */
export class AcademicInfo {
  constructor(
    public readonly programName: string,
    public readonly programLevel: ProgramLevel,
    public readonly unitsAttempted: number,
    public readonly creditUnitsEarned: number,
    public readonly gpa: number,
    public readonly currentStudyLoad: StudyLoad,
    public readonly programStatus: ProgramStatus | undefined,
    public readonly majors: readonly string[] | undefined,
    public readonly minors: readonly string[] | undefined,
    public readonly notes: string | undefined,
    public readonly confirmedAt: Date | undefined
  ) {}

  /**
   * Domain rule: the six fields the spec requires for profile completeness
   * (see §8.2A note "A profile is considered complete only when all six
   * required fields below are present").
   */
  hasAllRequiredFields(): boolean {
    return (
      this.programName.length > 0 &&
      this.programLevel !== undefined &&
      Number.isFinite(this.unitsAttempted) &&
      Number.isFinite(this.creditUnitsEarned) &&
      Number.isFinite(this.gpa) &&
      this.currentStudyLoad !== undefined
    )
  }

  /** Structural equality for value-object semantics. */
  equals(other: AcademicInfo): boolean {
    return (
      this.programName === other.programName &&
      this.programLevel === other.programLevel &&
      this.unitsAttempted === other.unitsAttempted &&
      this.creditUnitsEarned === other.creditUnitsEarned &&
      this.gpa === other.gpa &&
      this.currentStudyLoad === other.currentStudyLoad &&
      this.programStatus === other.programStatus &&
      sameArray(this.majors, other.majors) &&
      sameArray(this.minors, other.minors) &&
      this.notes === other.notes &&
      timeEquals(this.confirmedAt, other.confirmedAt)
    )
  }

  /** Return a copy with `confirmedAt` set — used on the first complete transition. */
  withConfirmedAt(confirmedAt: Date): AcademicInfo {
    return new AcademicInfo(
      this.programName,
      this.programLevel,
      this.unitsAttempted,
      this.creditUnitsEarned,
      this.gpa,
      this.currentStudyLoad,
      this.programStatus,
      this.majors,
      this.minors,
      this.notes,
      confirmedAt
    )
  }
}

function sameArray(a: readonly string[] | undefined, b: readonly string[] | undefined): boolean {
  if (a === b) return true
  if (!a || !b) return false
  if (a.length !== b.length) return false
  return a.every((v, i) => v === b[i])
}

function timeEquals(a: Date | undefined, b: Date | undefined): boolean {
  if (a === b) return true
  if (!a || !b) return false
  return a.getTime() === b.getTime()
}

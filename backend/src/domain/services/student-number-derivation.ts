/**
 * Derive an RMIT student number from the verified student email's local part.
 *
 * The format is fixed: `s` + digits + `@student.rmit.edu.au`. Returns the
 * student number (e.g. `s1234567`) or null if the email isn't a valid RMIT
 * student email.
 *
 * The `studentNumber` invariant is a domain rule: it is derived from the
 * student's RMIT email and remains immutable afterwards. A null return means
 * the supplied email does not carry a valid student number.
 */
const STUDENT_EMAIL_REGEX = /^(s\d+)@student\.rmit\.edu\.au$/i

export function parseStudentNumberFromEmail(email: string | undefined): string | null {
  if (typeof email !== 'string') return null
  const match = email.toLowerCase().match(STUDENT_EMAIL_REGEX)
  return match ? match[1]! : null
}

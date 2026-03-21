import { randomBytes } from "node:crypto";

/**
 * Generates a random ID for test isolation.
 * Each test uses its own IDs so tests can run in parallel
 * without interfering with each other.
 */
export function randomId(): string {
  return randomBytes(12).toString("hex");
}

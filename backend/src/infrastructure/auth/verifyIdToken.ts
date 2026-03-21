import { getAuth } from "firebase-admin/auth";

/**
 * Verifies a Firebase Auth ID token from the Authorization header.
 * Returns the decoded token with uid, email, and custom claims.
 */
export async function verifyIdToken(authorizationHeader: string | undefined) {
  if (!authorizationHeader?.startsWith("Bearer ")) {
    throw new Error("Missing or invalid Authorization header");
  }
  const token = authorizationHeader.split("Bearer ")[1];
  return getAuth().verifyIdToken(token);
}

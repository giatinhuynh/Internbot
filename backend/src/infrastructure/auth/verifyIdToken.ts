import '../config/firebaseAdmin';
import { getAuth } from 'firebase-admin/auth';
import type { Actor } from '../../application/actor';

/**
 * Firebase implementation of TokenVerifier.
 * Verifies a Firebase Auth ID token from the Authorization header
 * and maps it to the plain Actor shape used by the application layer.
 */
export const firebaseTokenVerifier = {
  async verify(authorizationHeader: string | undefined): Promise<Actor> {
    if (authorizationHeader?.startsWith('Bearer ') !== true) {
      throw new Error('Missing or invalid Authorization header');
    }
    const token = authorizationHeader.split('Bearer ')[1];
    const decoded = await getAuth().verifyIdToken(token);
    return {
      uid: decoded.uid,
      email: decoded.email,
      claims: decoded as Record<string, unknown>,
    };
  },
};

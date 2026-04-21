import type { DocumentSnapshot } from 'firebase-admin/firestore'

/**
 * Compute a weak ETag from a Firestore document snapshot's update time.
 * Opaque to clients per WORKFLOW-API-SPEC.md §7.0 Concurrency.
 */
export function computeETag(snap: Pick<DocumentSnapshot, 'updateTime'>): string {
  const updateTime = snap.updateTime
  if (!updateTime) {
    throw new Error('Cannot compute ETag: snapshot has no updateTime')
  }
  return `W/"${updateTime.toMillis()}"`
}

/**
 * Check an incoming If-Match header against the current document ETag.
 * Returns true on match or when the client did not send If-Match (opt-in concurrency).
 * Returns false when the client sent If-Match and it does not match.
 */
export function matchesIfMatch(ifMatch: string | undefined, currentEtag: string): boolean {
  if (ifMatch === undefined || ifMatch === '') return true
  return ifMatch === currentEtag
}

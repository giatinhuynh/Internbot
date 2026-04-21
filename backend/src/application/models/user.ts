import type { UserRecord } from '../../domain/repositories/user-repository'

/**
 * UserResult — application DTO returned by the GetUser query.
 *
 * Wraps a domain `UserRecord` (entity + etag). API serializers convert the
 * entity to wire shape (ISO timestamps, no `firebaseUid`) in `api/mappers/`.
 */
export interface UserResult {
  record: UserRecord
}

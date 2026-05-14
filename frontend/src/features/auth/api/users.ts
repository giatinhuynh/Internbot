import { apiFetch, ApiError } from '@/lib/api/client'
import type { UserResponse } from '@/types/api'

export type CurrentUserResult =
  | { kind: 'ok'; user: UserResponse }
  | { kind: 'unverified' }
  | { kind: 'unauthenticated' }

export async function fetchCurrentUser(): Promise<CurrentUserResult> {
  try {
    const user = await apiFetch<UserResponse>('/api/v1/users/me')
    return { kind: 'ok', user }
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 403 && extractReason(error.body) === 'no_platform_user') {
        return { kind: 'unverified' }
      }
      if (error.status === 401) {
        return { kind: 'unauthenticated' }
      }
    }
    throw error
  }
}

function extractReason(body: unknown): string | undefined {
  if (typeof body !== 'object' || body === null) return undefined
  const top = body as { reason?: unknown; error?: unknown }
  if (typeof top.reason === 'string') return top.reason
  if (typeof top.error === 'object' && top.error !== null) {
    const inner = (top.error as { reason?: unknown }).reason
    if (typeof inner === 'string') return inner
  }
  return undefined
}

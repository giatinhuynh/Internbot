import { auth } from '@/lib/firebase/client'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly body: unknown,
    message: string
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

async function getAuthHeader(): Promise<Record<string, string>> {
  const user = auth.currentUser
  if (!user) {
    if (process.env.NODE_ENV === 'development') {
      console.debug('[apiFetch] auth token', { present: false, reason: 'no Firebase currentUser' })
    }
    return {}
  }
  const token = await user.getIdToken()
  if (process.env.NODE_ENV === 'development') {
    console.debug('[apiFetch] auth token', {
      present: token.length > 0,
      userId: user.uid,
      email: user.email,
    })
  }
  return { Authorization: `Bearer ${token}` }
}

export interface ApiFetchInit extends Omit<RequestInit, 'body'> {
  body?: unknown
}

export async function apiFetch<T = unknown>(path: string, init: ApiFetchInit = {}): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error('NEXT_PUBLIC_API_URL is not set — cannot call backend API')
  }

  const { body, headers, ...rest } = init
  const authHeader = await getAuthHeader()
  const hasBody = body !== undefined
  const url = `${API_BASE_URL}${path}`

  if (process.env.NODE_ENV === 'development') {
    console.debug('[apiFetch] request', { url, method: rest.method ?? 'GET' })
  }

  const response = await fetch(url, {
    ...rest,
    headers: {
      ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
      ...authHeader,
      ...(headers ?? {}),
    },
    body: hasBody ? JSON.stringify(body) : undefined,
  })

  const contentType = response.headers.get('content-type') ?? ''
  const parsed: unknown = contentType.includes('application/json')
    ? await response.json()
    : await response.text()

  if (!response.ok) {
    if (process.env.NODE_ENV === 'development') {
      console.error('[apiFetch] non-2xx response', {
        url,
        status: response.status,
        body: parsed,
      })
    }

    const message =
      typeof parsed === 'object' && parsed && 'message' in parsed
        ? String((parsed as { message: unknown }).message)
        : `Request failed with status ${response.status}`
    throw new ApiError(response.status, parsed, message)
  }

  if (process.env.NODE_ENV === 'development') {
    console.debug('[apiFetch] response', {
      url,
      status: response.status,
      itemCount: getItemCount(parsed),
      hasNextPage: hasNextPageToken(parsed),
    })
  }

  return parsed as T
}

function getItemCount(body: unknown): number | undefined {
  if (typeof body !== 'object' || body === null || !('items' in body)) {
    return undefined
  }
  const items = (body as { items?: unknown }).items
  return Array.isArray(items) ? items.length : undefined
}

function hasNextPageToken(body: unknown): boolean | undefined {
  if (typeof body !== 'object' || body === null || !('nextPageToken' in body)) {
    return undefined
  }
  return Boolean((body as { nextPageToken?: unknown }).nextPageToken)
}

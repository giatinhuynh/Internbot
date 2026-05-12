'use client'

import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from './useAuth'

const coordinatorRoles = new Set(['coordinator', 'staff', 'admin'])
const coordinatorLoginPath = '/coordinator/login'

export function useRequireAuth(): { ready: boolean } {
  const { user, loading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (loading) return
    if (!user) {
      const redirect = pathname ? `?redirect=${encodeURIComponent(pathname)}` : ''
      router.replace(`/login${redirect}`)
    }
  }, [user, loading, router, pathname])

  return { ready: !loading && !!user }
}

export function isCoordinatorRole(role: string | undefined): boolean {
  return !!role && coordinatorRoles.has(role)
}

export function isCoordinatorLoginPath(pathname: string | null): boolean {
  return pathname === coordinatorLoginPath || pathname === `${coordinatorLoginPath}/`
}

export function useRequireCoordinatorAuth({ disabled = false } = {}): { ready: boolean } {
  const { user, profile, loading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (disabled) return
    if (loading) return
    if (isCoordinatorLoginPath(pathname)) return
    if (!user) {
      const currentPath =
        typeof window === 'undefined'
          ? pathname
          : `${window.location.pathname}${window.location.search}`
      const redirect = currentPath ? `?redirect=${encodeURIComponent(currentPath)}` : ''
      router.replace(`/coordinator/login${redirect}`)
      return
    }

    if (profile && !isCoordinatorRole(profile.role)) {
      router.replace('/dashboard')
    }
  }, [user, profile, loading, router, pathname, disabled])

  return { ready: disabled || (!loading && !!user && !!profile && isCoordinatorRole(profile.role)) }
}

export function useRedirectIfAuthed(target = '/dashboard'): { ready: boolean } {
  const { user, profile, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (loading) return
    if (user) {
      router.replace(isCoordinatorRole(profile?.role) ? '/coordinator/dashboard' : target)
    }
  }, [user, profile, loading, router, target])

  return { ready: !loading && !user }
}

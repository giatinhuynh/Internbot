'use client'

import { Bell, LogOut, User } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback } from 'react'
import { useAuth } from '@/hooks/useAuth'

export function CoordinatorTopbar() {
  const router = useRouter()
  const { user, signOut } = useAuth()

  const handleSignOut = useCallback(async () => {
    await signOut()
    router.push('/coordinator/login')
  }, [signOut, router])

  return (
    <header className="flex h-16 items-center justify-end border-b border-slate-200 bg-white/95 px-4 backdrop-blur xl:px-6">
      <div className="flex items-center gap-2">
        <Link
          href="/coordinator/notifications"
          className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
        </Link>

        <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 md:flex">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-white">
            <User className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-slate-900">Coordinator</p>
            <p className="truncate text-[11px] text-slate-500">
              {user?.email ?? 'Coordinator portal'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          aria-label="Sign out"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </header>
  )
}

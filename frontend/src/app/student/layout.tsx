'use client'

import { ReactNode } from 'react'
import { StudentSidebar } from '@/components/student/StudentSidebar'
import { StudentTopbar } from '@/components/student/StudentTopbar'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { useRequireAuth } from '@/hooks/useRequireAuth'

export default function StudentLayout({ children }: { children: ReactNode }) {
  const { ready } = useRequireAuth()

  return (
    <div className="flex h-screen overflow-hidden bg-white">
      {/* SIDEBAR */}
      <StudentSidebar />

      {/* MAIN COLUMN */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* TOPBAR */}
        <StudentTopbar />

        {/* PAGE CONTENT */}
        <main className="flex-1 overflow-y-auto p-6">
          {ready ? (
            children
          ) : (
            <div className="flex h-full items-center justify-center">
              <LoadingSpinner size="lg" />
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

import Link from 'next/link'
import { Bell, CheckCircle2 } from 'lucide-react'
import { CoordinatorPageHeader, SurfaceCard } from '@/components/coordinator/Premium'
import { coordinatorNotifications } from '@/lib/coordinator/mockData'

export default function CoordinatorNotificationsPage() {
  return (
    <div className="space-y-6">
      <CoordinatorPageHeader
        eyebrow="Notification Center"
        title="Notifications"
        description="Workflow-linked alerts, student follow-ups, and system-generated approval updates."
      />
      <SurfaceCard className="overflow-hidden">
        <div className="divide-y divide-slate-100">
          {coordinatorNotifications.map((notification) => (
            <Link
              key={notification.id}
              href={notification.href}
              className="flex gap-4 px-5 py-4 transition hover:bg-slate-50"
            >
              <div className={notification.unread ? 'text-red-700' : 'text-slate-400'}>
                {notification.unread ? (
                  <Bell className="h-5 w-5" />
                ) : (
                  <CheckCircle2 className="h-5 w-5" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-bold text-slate-950">{notification.title}</h2>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                    {notification.urgency}
                  </span>
                  {notification.unread && <span className="h-2 w-2 rounded-full bg-red-600" />}
                </div>
                <p className="mt-1 text-sm leading-6 text-slate-500">{notification.body}</p>
              </div>
            </Link>
          ))}
        </div>
      </SurfaceCard>
    </div>
  )
}

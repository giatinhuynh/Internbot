'use client'

import { useState, useEffect } from 'react'
import { Check, FileUp, Wand2, UserCheck, ArrowRight, X, MapPin, Clock } from 'lucide-react'
import type { StudentUser, CurrentWorkflowStep } from '@/features/profile/types'
import { apiFetch } from '@/lib/api/client'
import { useRouter } from 'next/navigation'

interface Props {
  user: StudentUser
}

interface Internship {
  id: string
  status: string
  opportunityTitle: string
  employerName: string
  location: string | null
  workMode: string | null
  createdAt: string
  updatedAt: string
}

// Map workflow step to which status step index is "current"
const STEP_INDEX: Record<CurrentWorkflowStep, number> = {
  profile: 0,
  semester_selection: 0,
  opportunity_browsing: 1,
  offer_stage: 2,
  completed: 3,
}

export function StudentDashboard({ user }: Props) {
  const workflowStep = user.currentWorkflowStep
  const currentStepIndex = STEP_INDEX[workflowStep]
  const [applications, setApplications] = useState<Internship[]>([])
  const router = useRouter()
  const [showOffersModal, setShowOffersModal] = useState(false)
  const [showApplicationsModal, setShowApplicationsModal] = useState(false)

  // Derive the offer step index from real internship data
  const offerStepIndex = (() => {
    if (applications.length === 0) return currentStepIndex
    const latestOffer = applications.find((i) =>
      ['offer_pending_review', 'offer_changes_requested', 'offer_approved', 'rejected'].includes(
        i.status
      )
    )
    if (!latestOffer) return Math.max(currentStepIndex, 1) // has applications
    if (latestOffer.status === 'offer_approved') return 3
    if (latestOffer.status === 'rejected') return 3
    if (['offer_pending_review', 'offer_changes_requested'].includes(latestOffer.status)) return 2
    return currentStepIndex
  })()

  useEffect(() => {
    apiFetch<{ items: Internship[] }>('/api/v1/internships')
      .then((data) => {
        setApplications(data.items)
      })
      .catch(() => {})
  }, [])

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans text-slate-800">
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-7xl p-10">
          {/* Welcome */}
          <div className="mb-8 flex items-start justify-between">
            <div>
              <p className="mb-2 text-[15px] font-bold tracking-widest text-red-600 uppercase">
                Academic Dashboard
              </p>
              <h2 className="mb-2 text-4xl font-black text-slate-900">
                Welcome back, {user.displayName?.split(' ')[0] ?? 'Student'}.
              </h2>
              <p className="text-gray-500">{workflowStepDescription(workflowStep)}</p>
            </div>
            <button
              onClick={() => router.push('/opportunities')}
              className="rounded-lg bg-red-700 px-8 py-3 font-bold text-white shadow-lg shadow-red-100 transition hover:bg-red-800"
            >
              Apply Now
            </button>
          </div>

          <div className="grid gap-8">
            <div className="col-span-8 space-y-8">
              {/* Placement status tracker */}
              <div className="relative overflow-hidden rounded-xl border border-gray-100 bg-white p-8 shadow-sm">
                <div className="absolute top-0 bottom-0 left-0 w-1 bg-red-600" />
                <div className="mb-10 flex items-center justify-between">
                  <h3 className="text-xs font-black tracking-widest uppercase">
                    Current Placement Status
                  </h3>
                  <span className="rounded-full bg-indigo-100 px-3 py-1 text-[10px] font-bold tracking-tight text-indigo-600 uppercase">
                    {workflowStep === 'completed' ? 'Complete' : 'Action Required'}
                  </span>
                </div>

                <div className="relative flex justify-between">
                  <div className="absolute top-5 left-0 -z-0 h-[2px] w-full bg-gray-100" />
                  <div
                    className="absolute top-5 left-0 -z-0 h-[2px] bg-red-600 transition-all"
                    style={{ width: `${(offerStepIndex / 3) * 100}%` }}
                  />

                  <StatusStep
                    label="Profile Complete"
                    icon={<Check size={16} />}
                    completed={offerStepIndex > 0}
                    current={offerStepIndex === 0}
                  />
                  <StatusStep
                    label="Applied"
                    icon={<FileUp size={16} />}
                    completed={offerStepIndex > 1}
                    current={offerStepIndex === 1}
                  />
                  <StatusStep
                    label="Offer Review"
                    icon={<Wand2 size={16} />}
                    completed={offerStepIndex > 2}
                    current={offerStepIndex === 2}
                    warning={applications.some((i) => i.status === 'offer_changes_requested')}
                  />
                  <StatusStep
                    label="Coordinator Decision"
                    icon={<UserCheck size={16} />}
                    completed={offerStepIndex > 3}
                    current={offerStepIndex === 3}
                    approved={applications.some((i) => i.status === 'offer_approved')}
                    rejected={applications.some((i) => i.status === 'rejected')}
                  />
                </div>

                {/* Status label under tracker */}
                {applications.length > 0 && (
                  <p className="mt-8 text-[10px] font-bold tracking-widest text-gray-400 uppercase">
                    Latest:{' '}
                    <span className="text-slate-700">
                      {applications[0]?.opportunityTitle ?? 'Unnamed Role'} —{' '}
                      {applications[0]?.status
                        .replace(/_/g, ' ')
                        .replace(/\b\w/g, (c) => c.toUpperCase())}
                    </span>
                  </p>
                )}
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-6">
                <StatCard
                  label="Applications"
                  value={String(applications.length).padStart(2, '0')}
                  link="View details"
                  onLinkClick={() => setShowApplicationsModal(true)}
                />
                <StatCard
                  label="Offers"
                  value={String(
                    applications.filter((i) =>
                      ['offer_pending_review', 'offer_approved'].includes(i.status)
                    ).length
                  ).padStart(2, '0')}
                  sub={
                    applications.filter((i) =>
                      ['offer_pending_review', 'offer_approved'].includes(i.status)
                    ).length === 0
                      ? 'No active offers'
                      : undefined
                  }
                  link={
                    applications.filter((i) =>
                      ['offer_pending_review', 'offer_approved'].includes(i.status)
                    ).length > 0
                      ? 'View details'
                      : undefined
                  }
                  onLinkClick={() => setShowOffersModal(true)}
                />
                {/* <StatCard label="Offers" value="00" sub="No active offers" /> */}
              </div>
            </div>
          </div>
        </div>

        {showApplicationsModal && (
          <InternshipListModal
            title="My Applications"
            internships={applications}
            onClose={() => setShowApplicationsModal(false)}
          />
        )}

        {showOffersModal && (
          <InternshipListModal
            title="Active Offers"
            internships={applications.filter((i) =>
              ['offer_pending_review', 'offer_approved'].includes(i.status)
            )}
            onClose={() => setShowOffersModal(false)}
          />
        )}
      </main>
    </div>
  )
}

// ── Helpers ────────────────────────────────────────────────────

function workflowStepDescription(step: CurrentWorkflowStep): string {
  switch (step) {
    case 'profile':
      return 'Complete your profile to begin the internship process.'
    case 'semester_selection':
      return 'Select your semester to unlock internship opportunities.'
    case 'opportunity_browsing':
      return 'Your internship placement is being processed. You are in stage 2 of 4.'
    case 'offer_stage':
      return 'You have an active offer under review. You are in stage 3 of 4.'
    case 'completed':
      return 'Your internship placement is complete. Congratulations!'
  }
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-AU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

// ── Sub-components ─────────────────────────────────────────────

function StatusStep({
  label,
  icon,
  completed,
  current,
  warning = false,
  approved = false,
  rejected = false,
}: {
  label: string
  icon: React.ReactNode
  completed: boolean
  current: boolean
  warning?: boolean
  approved?: boolean
  rejected?: boolean
}) {
  const bgColor = rejected
    ? 'border-red-400 bg-red-400 text-white'
    : approved
      ? 'border-green-600 bg-green-600 text-white'
      : warning
        ? 'border-orange-400 bg-orange-400 text-white'
        : completed
          ? 'border-red-700 bg-red-700 text-white'
          : current
            ? 'scale-110 border-red-700 bg-white text-red-700 shadow-lg shadow-red-100'
            : 'border-gray-100 bg-white text-gray-300'

  return (
    <div className="relative z-10 flex flex-col items-center gap-3">
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-xl border-2 transition-all ${bgColor}`}
      >
        {icon}
      </div>
      <span
        className={`max-w-[80px] text-center text-[10px] leading-tight font-bold ${
          completed || current || warning || approved || rejected
            ? 'text-slate-800'
            : 'text-gray-300'
        }`}
      >
        {label}
      </span>
    </div>
  )
}

function StatCard({
  label,
  value,
  link,
  sub,
  onLinkClick,
}: {
  label: string
  value: string
  link?: string
  sub?: string
  onLinkClick?: () => void
}) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
      <p className="mb-2 text-[10px] font-bold tracking-widest text-gray-400 uppercase">{label}</p>
      <h4 className="mb-4 text-4xl font-black text-slate-800">{value}</h4>
      {link ? (
        <button
          onClick={onLinkClick}
          className="flex items-center gap-2 text-[10px] font-black tracking-tighter text-blue-600 uppercase hover:underline"
        >
          {link} <ArrowRight size={12} />
        </button>
      ) : (
        <p className="text-[10px] font-bold text-gray-300 italic">{sub}</p>
      )}
    </div>
  )
}

function TimelineItem({
  title,
  date,
  status,
}: {
  title: string
  date: string
  status: 'completed' | 'active' | 'pending'
}) {
  return (
    <div className="relative flex gap-4">
      <div
        className={`z-10 mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 bg-white ${
          status === 'completed'
            ? 'border-red-700 bg-red-700'
            : status === 'active'
              ? 'border-red-700 shadow-[0_0_8px_rgba(185,28,28,0.3)]'
              : 'border-gray-200'
        }`}
      >
        {status === 'completed' && <Check size={10} className="text-white" />}
      </div>
      <div>
        <h5
          className={`text-xs font-bold ${
            status === 'pending' ? 'text-gray-400' : 'text-slate-800'
          }`}
        >
          {title}
        </h5>
        <p
          className={`mt-0.5 text-[10px] font-medium ${
            status === 'active' ? 'font-bold text-red-600' : 'text-gray-400'
          }`}
        >
          {date}
        </p>
      </div>
    </div>
  )
}

function InternshipListModal({
  title,
  internships,
  onClose,
}: {
  title: string
  internships: Internship[]
  onClose: () => void
}) {
  function statusStyle(status: string) {
    switch (status) {
      case 'applied':
        return 'bg-blue-50 text-blue-600'
      case 'offer_pending_review':
        return 'bg-yellow-50 text-yellow-600'
      case 'offer_changes_requested':
        return 'bg-orange-50 text-orange-600'
      case 'offer_approved':
        return 'bg-green-50 text-green-600'
      case 'rejected':
        return 'bg-red-50 text-red-500'
      default:
        return 'bg-gray-100 text-gray-500'
    }
  }

  function statusLabel(status: string) {
    return status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-6 backdrop-blur-sm">
      <div className="flex w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 p-6">
          <div>
            <h3 className="text-lg font-black text-slate-900">{title}</h3>
            <p className="text-[10px] font-bold tracking-widest text-gray-400 uppercase">
              {internships.length} {internships.length === 1 ? 'record' : 'records'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        {/* List */}
        <div className="max-h-[60vh] overflow-y-auto">
          {internships.length === 0 ? (
            <div className="py-16 text-center text-sm text-gray-400">Nothing to show yet.</div>
          ) : (
            <div className="divide-y divide-gray-50">
              {internships.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-6 hover:bg-gray-50"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-sm font-black text-white">
                      {item.employerName?.charAt(0).toUpperCase() ?? '?'}
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-slate-900">
                        {item.opportunityTitle ?? 'Untitled Role'}
                      </h4>
                      <p className="text-xs font-bold text-gray-400">{item.employerName}</p>
                      {item.location && (
                        <div className="mt-1 flex items-center gap-1 text-[10px] text-gray-400">
                          <MapPin size={10} /> {item.location}
                          {item.workMode && ` · ${item.workMode.replace('_', ' ')}`}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[9px] font-black uppercase ${statusStyle(item.status)}`}
                    >
                      {statusLabel(item.status)}
                    </span>
                    <div className="flex items-center gap-1 text-[10px] text-gray-300">
                      <Clock size={10} />
                      {new Date(item.updatedAt).toLocaleDateString('en-AU', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-100 p-4 text-center">
          <button
            onClick={onClose}
            className="rounded-xl px-8 py-3 text-xs font-black tracking-widest text-gray-400 uppercase transition hover:bg-gray-100"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

'use client'

import { useState } from 'react'
import { CalendarDays, Plus, Sparkles, X } from 'lucide-react'
import {
  AIInsightCard,
  CoordinatorPageHeader,
  KPIStatCard,
  SurfaceCard,
} from '@/components/student/Premium'
import { StatusBadge } from '@/components/student/StatusBadge'
import { semesterInventory } from '@/lib/coordinator/mockData'
import { useCoordinatorApiResource } from '@/hooks/useCoordinatorApiResource'
import { listSemesters } from '@/lib/coordinator/api'
import { mapSemesterToInventory } from '@/lib/coordinator/apiMappers'
import { SemestersService } from '@/lib/api/openapi-client'
import { CreateSemesterRequest } from '@/api/models/CreateSemesterRequest'

const EMPTY_FORM = {
  semesterCode: '',
  courseCode: '',
  displayName: '',
  status: CreateSemesterRequest.status.DRAFT as CreateSemesterRequest.status,
  enrolmentOpenAt: '',
  enrolmentCloseAt: '',
}

export default function CoordinatorSemestersPage() {
  const {
    data: semesters,
    loading,
    error,
    source,
    reload,
  } = useCoordinatorApiResource(
    async () => {
      const response = await listSemesters({ limit: 100 })
      return response.items.map(mapSemesterToInventory)
    },
    semesterInventory,
    'semesters',
    { emptyData: [] }
  )

  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const openModal = () => {
    setForm(EMPTY_FORM)
    setFormError(null)
    setModalOpen(true)
  }

  const closeModal = () => {
    if (submitting) return
    setModalOpen(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.semesterCode.trim() || !form.courseCode.trim() || !form.displayName.trim()) {
      setFormError('Semester code, course code, and display name are required.')
      return
    }

    try {
      setSubmitting(true)
      setFormError(null)

      await SemestersService.createSemester({
        semesterCode: form.semesterCode.trim(),
        courseCode: form.courseCode.trim().toUpperCase(),
        displayName: form.displayName.trim(),
        status: form.status,
        enrolmentOpenAt: form.enrolmentOpenAt
          ? new Date(form.enrolmentOpenAt).toISOString()
          : undefined,
        enrolmentCloseAt: form.enrolmentCloseAt
          ? new Date(form.enrolmentCloseAt).toISOString()
          : undefined,
      })

      setModalOpen(false)
      reload()
    } catch (err: any) {
      const reason: string | undefined = err.body?.error?.reason
      setFormError(
        reason === 'duplicate_key' || err.status === 409
          ? `A semester with code "${form.semesterCode}" and course "${form.courseCode}" already exists.`
          : err.message || 'Failed to create semester. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const field = (key: keyof typeof EMPTY_FORM) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value })),
  })

  return (
    <>
      <div className="space-y-6">
        <CoordinatorPageHeader
          eyebrow="Semester Management"
          title="Semester Operations"
          description="Manage intake windows, lifecycle phases, cohort enrollment, and approval workload across academic periods."
          actions={
            <button
              type="button"
              onClick={openModal}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-red-700 bg-red-700 px-4 text-sm font-bold text-white transition hover:bg-red-800"
            >
              <Plus className="h-4 w-4" />
              Create New Semester
            </button>
          }
        />

        <div className="grid gap-4 md:grid-cols-3">
          <KPIStatCard
            title="Active cohorts"
            value={String(semesters.filter((s) => s.status === 'active').length)}
            detail="Across current intake windows"
            icon={CalendarDays}
            tone="blue"
            progress={72}
          />
          <KPIStatCard
            title="Total semesters"
            value={String(semesters.length)}
            detail="All lifecycle stages"
            icon={Plus}
            tone="green"
            progress={81}
          />
          <KPIStatCard
            title="AI recommendations"
            value="7"
            detail="Setup and workload signals"
            icon={Sparkles}
            tone="purple"
            progress={46}
          />
        </div>

        <AIInsightCard
          title={`AI Recommendations (${source === 'api' ? 'API-backed semesters' : 'fallback semesters'})`}
          confidence={87}
          insight="Semester 2 should open coordinator review capacity one week earlier based on current contract turnaround and projected application volume."
        />

        {(loading || error) && (
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
            {loading
              ? 'Loading semesters from the workflow API...'
              : `Using isolated fallback data: ${error}`}
          </div>
        )}

        <SurfaceCard className="overflow-hidden">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-lg font-bold text-slate-950">Semester Inventory</h2>
            <p className="text-sm text-slate-500">
              Lifecycle status, enrollment windows, and flagged workload.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-bold tracking-wide text-slate-500 uppercase">
                <tr>
                  {[
                    'Semester',
                    'Lifecycle',
                    'Enrollment Window',
                    'Students',
                    'Current Phase',
                    'Flags',
                  ].map((head) => (
                    <th key={head} className="px-5 py-3">
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {semesters.length === 0 && !loading && (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                      No semesters yet. Create one to get started.
                    </td>
                  </tr>
                )}
                {semesters.map((semester) => (
                  <tr key={semester.name} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-bold text-slate-950">{semester.name}</td>
                    <td className="px-5 py-4">
                      <StatusBadge status={semester.status as 'active' | 'pending' | 'archived'} />
                    </td>
                    <td className="px-5 py-4 text-slate-600">{semester.window}</td>
                    <td className="px-5 py-4 font-semibold text-slate-900">{semester.students}</td>
                    <td className="px-5 py-4 text-slate-600">{semester.phase}</td>
                    <td className="px-5 py-4 font-bold text-red-700">{semester.flagged}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SurfaceCard>

        <div className="grid gap-4 md:grid-cols-3">
          {semesters.map((semester) => (
            <SurfaceCard key={semester.name} className="p-5">
              <CalendarDays className="h-5 w-5 text-red-700" />
              <h2 className="mt-4 font-bold text-slate-950">{semester.name}</h2>
              <p className="mt-2 text-sm text-slate-500">{semester.phase}</p>
            </SurfaceCard>
          ))}
        </div>
      </div>

      {/* CREATE SEMESTER MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-7 py-5">
              <div>
                <p className="text-[10px] font-bold tracking-widest text-red-600 uppercase">
                  Semester Management
                </p>
                <h2 className="mt-0.5 text-lg font-bold text-slate-900">Create New Semester</h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close"
                className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5 px-7 py-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                    Semester Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    {...field('semesterCode')}
                    placeholder="e.g. 2026-S1"
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm transition outline-none focus:border-red-300 focus:ring-2 focus:ring-red-100"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                    Course Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    {...field('courseCode')}
                    placeholder="e.g. INTE2710"
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm transition outline-none focus:border-red-300 focus:ring-2 focus:ring-red-100"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                  Display Name <span className="text-red-500">*</span>
                </label>
                <input
                  {...field('displayName')}
                  placeholder="e.g. Semester 1 2026"
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm transition outline-none focus:border-red-300 focus:ring-2 focus:ring-red-100"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                  Status <span className="text-red-500">*</span>
                </label>
                <select
                  {...field('status')}
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm transition outline-none focus:border-red-300 focus:ring-2 focus:ring-red-100"
                >
                  <option value={CreateSemesterRequest.status.DRAFT}>Draft</option>
                  <option value={CreateSemesterRequest.status.ACTIVE}>Active</option>
                  <option value={CreateSemesterRequest.status.ARCHIVED}>Archived</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                    Enrolment Opens
                  </label>
                  <input
                    type="datetime-local"
                    {...field('enrolmentOpenAt')}
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm transition outline-none focus:border-red-300 focus:ring-2 focus:ring-red-100"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                    Enrolment Closes
                  </label>
                  <input
                    type="datetime-local"
                    {...field('enrolmentCloseAt')}
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm transition outline-none focus:border-red-300 focus:ring-2 focus:ring-red-100"
                  />
                </div>
              </div>

              {formError && (
                <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
                  {formError}
                </div>
              )}

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={submitting}
                  className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 rounded-xl bg-red-700 py-2.5 text-sm font-bold text-white transition hover:bg-red-800 disabled:opacity-50"
                >
                  {submitting ? 'Creating...' : 'Create Semester'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

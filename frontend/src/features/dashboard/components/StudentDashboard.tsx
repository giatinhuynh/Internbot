'use client'

import { useRef, useState } from 'react'
import { Check, FileUp, Wand2, UserCheck, ArrowRight, MessageSquare, Send } from 'lucide-react'
import type { StudentUser, CurrentWorkflowStep } from '@/features/profile/types'

interface Props {
  user: StudentUser
}

// Map workflow step to which status step index is "current"
const STEP_INDEX: Record<CurrentWorkflowStep, number> = {
  profile: 0,
  semester_selection: 1,
  opportunity_browsing: 2,
  offer_stage: 2,
  completed: 3,
}

export function StudentDashboard({ user }: Props) {
  const workflowStep = user.currentWorkflowStep
  const currentStepIndex = STEP_INDEX[workflowStep]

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
            <button className="rounded-lg bg-red-700 px-8 py-3 font-bold text-white shadow-lg shadow-red-100 transition hover:bg-red-800">
              Apply Now
            </button>
          </div>

          <div className="grid grid-cols-12 gap-8">
            {/* LEFT */}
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
                  {/* Background line */}
                  <div className="absolute top-5 left-0 -z-0 h-[2px] w-full bg-gray-100" />
                  {/* Progress line */}
                  <div
                    className="absolute top-5 left-0 -z-0 h-[2px] bg-red-600 transition-all"
                    style={{ width: `${(currentStepIndex / 3) * 100}%` }}
                  />

                  <StatusStep
                    label="Profile Complete"
                    icon={<Check size={16} />}
                    completed={currentStepIndex > 0}
                    current={currentStepIndex === 0}
                  />
                  <StatusStep
                    label="Job Submission"
                    icon={<FileUp size={16} />}
                    completed={currentStepIndex > 1}
                    current={currentStepIndex === 1}
                  />
                  <StatusStep
                    label="AI Check"
                    icon={<Wand2 size={16} />}
                    completed={currentStepIndex > 2}
                    current={currentStepIndex === 2}
                  />
                  <StatusStep
                    label="Coordinator Review"
                    icon={<UserCheck size={16} />}
                    completed={currentStepIndex > 3}
                    current={currentStepIndex === 3}
                  />
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-6">
                <StatCard label="Applications" value="00" link="View details" />
                <StatCard label="Shortlisted" value="00" link="View details" />
                <StatCard label="Offers" value="00" sub="No active offers" />
              </div>

              {/* AI recommendation banner */}
              <div className="relative flex gap-6 overflow-hidden rounded-xl bg-[#2B78C5] p-6 text-white shadow-lg shadow-blue-100">
                <div className="absolute top-0 bottom-0 left-0 w-1 bg-red-600" />
                <div className="h-fit shrink-0 rounded-lg bg-white/10 p-3">
                  <Wand2 size={24} />
                </div>
                <div>
                  <h4 className="mb-2 text-lg font-bold">AI Recommendation</h4>
                  <p className="mb-4 text-sm leading-relaxed text-blue-50 opacity-90">
                    Based on your{' '}
                    <span className="font-bold">
                      {user.studentProfile.academicInfo?.programName ?? 'program'}
                    </span>{' '}
                    and a GPA of{' '}
                    <span className="font-bold">
                      {user.studentProfile.academicInfo?.gpa ?? '—'}
                    </span>
                    , our AI advisor suggests exploring opportunities that align with your academic
                    strengths. Visit the AI Advisor tab for personalised recommendations.
                  </p>
                  <button className="border-b-2 border-white pb-0.5 text-[10px] font-black tracking-widest uppercase">
                    View AI Advisor
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT */}
            <div className="col-span-4 space-y-6">
              {/* Process timeline */}
              <div className="rounded-xl border border-gray-100 bg-white p-8 shadow-sm">
                <h3 className="mb-8 text-xs font-black tracking-widest uppercase">
                  Process Timeline
                </h3>
                <div className="relative space-y-8">
                  <div className="absolute top-2 bottom-2 left-[7px] w-[2px] bg-gray-100" />
                  <TimelineItem
                    title="Profile Complete"
                    date={
                      user.studentProfile.academicInfo?.confirmedAt
                        ? `Verified on ${formatDate(user.studentProfile.academicInfo.confirmedAt)}`
                        : 'Not yet complete'
                    }
                    status={
                      currentStepIndex > 0
                        ? 'completed'
                        : currentStepIndex === 0
                          ? 'active'
                          : 'pending'
                    }
                  />
                  <TimelineItem
                    title="Self-sourced job submitted"
                    date="Active — awaiting manual entry"
                    status={
                      currentStepIndex > 1
                        ? 'completed'
                        : currentStepIndex === 1
                          ? 'active'
                          : 'pending'
                    }
                  />
                  <TimelineItem
                    title="AI Check"
                    date="Pending submission"
                    status={
                      currentStepIndex > 2
                        ? 'completed'
                        : currentStepIndex === 2
                          ? 'active'
                          : 'pending'
                    }
                  />
                  <TimelineItem
                    title="Coordinator Review"
                    date="Waiting for AI results"
                    status={
                      currentStepIndex === 3
                        ? 'active'
                        : currentStepIndex > 3
                          ? 'completed'
                          : 'pending'
                    }
                  />
                </div>
              </div>

              {/* AI FAQ bot — static placeholder */}
              <AiFaqBot firstName={user.displayName?.split(' ')[0] ?? 'there'} />
            </div>
          </div>
        </div>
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
}: {
  label: string
  icon: React.ReactNode
  completed: boolean
  current: boolean
}) {
  return (
    <div className="relative z-10 flex flex-col items-center gap-3">
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-xl border-2 transition-all ${
          completed
            ? 'border-red-700 bg-red-700 text-white'
            : current
              ? 'scale-110 border-red-700 bg-white text-red-700 shadow-lg shadow-red-100'
              : 'border-gray-100 bg-white text-gray-300'
        }`}
      >
        {icon}
      </div>
      <span
        className={`max-w-[80px] text-center text-[10px] leading-tight font-bold ${
          completed || current ? 'text-slate-800' : 'text-gray-300'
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
}: {
  label: string
  value: string
  link?: string
  sub?: string
}) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
      <p className="mb-2 text-[10px] font-bold tracking-widest text-gray-400 uppercase">{label}</p>
      <h4 className="mb-4 text-4xl font-black text-slate-800">{value}</h4>
      {link ? (
        <a
          href="#"
          className="flex items-center gap-2 text-[10px] font-black tracking-tighter text-blue-600 uppercase hover:underline"
        >
          {link} <ArrowRight size={12} />
        </a>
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

function AiFaqBot({ firstName }: { firstName: string }) {
  type Message = {
    role: 'bot' | 'user'
    text: string
  }

  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'bot',
      text: `Hi ${firstName}! I'm here to help with your internship questions. Ask me anything about credit points or the approval process.`,
    },
  ])
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  const handleSend = () => {
    if (!input.trim()) return
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: input.trim() },
      {
        role: 'bot',
        text: 'Thanks for your question! This feature is coming soon. In the meantime, visit the Help Center for answers.',
      },
    ])
    setInput('')
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50)
  }

  return (
    <div className="flex h-[400px] flex-col overflow-hidden rounded-xl border border-gray-100 bg-white shadow-xl">
      {/* Bot header */}
      <div className="flex items-center justify-between bg-slate-900 p-4">
        <div className="flex items-center gap-2">
          <div className="rounded bg-red-600 p-1.5">
            <MessageSquare size={14} className="text-white" />
          </div>
          <span className="text-[10px] font-black tracking-widest text-white uppercase">
            AI FAQ Bot
          </span>
        </div>
        <div className="h-2 w-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-4 overflow-y-auto bg-gray-50/50 p-6">
        {messages.map((msg, i) =>
          msg.role === 'bot' ? (
            <div
              key={i}
              className="max-w-[85%] rounded-xl rounded-tl-none border border-gray-100 bg-white p-4 text-xs leading-relaxed shadow-sm"
            >
              {msg.text}
            </div>
          ) : (
            <div
              key={i}
              className="ml-auto max-w-[85%] rounded-xl rounded-tr-none border border-blue-100 bg-blue-100/50 p-4 text-xs font-medium text-blue-900"
            >
              {msg.text}
            </div>
          )
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-gray-100 bg-white p-4">
        <div className="flex items-center gap-2 rounded-lg bg-gray-100 p-1">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask a question..."
            className="flex-1 bg-transparent px-3 py-2 text-xs outline-none"
          />
          <button
            onClick={handleSend}
            className="rounded-lg bg-red-700 p-2 text-white transition hover:bg-red-800"
          >
            <Send size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}

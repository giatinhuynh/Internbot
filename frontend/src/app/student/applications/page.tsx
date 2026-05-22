import { Suspense } from 'react'
import { ContractsList } from './ContractsList'

function CoordinatorPageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description: string
}) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-bold tracking-wide text-red-700 uppercase">{eyebrow}</p>

      <h1 className="text-2xl font-bold text-black">{title}</h1>

      <p className="text-sm text-black/60">{description}</p>
    </div>
  )
}

export default function StudentApplicationsPage() {
  return (
    <div className="space-y-6">
      <CoordinatorPageHeader
        eyebrow="My Applications"
        title="Applications"
        description="Track the status of your internship applications and offer submissions."
      />

      <Suspense fallback={<div className="text-sm text-black/50">Loading applications...</div>}>
        <ContractsList />
      </Suspense>
    </div>
  )
}

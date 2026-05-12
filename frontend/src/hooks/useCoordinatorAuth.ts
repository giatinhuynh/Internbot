'use client'

import { useAuth } from '@/hooks/useAuth'
import {
  coordinatorPreviewEmail,
  coordinatorPreviewPassword,
  isCoordinatorPreviewCredentials,
  isCoordinatorPreviewEnabled,
} from '@/lib/coordinator/auth'

export function useCoordinatorAuth() {
  const auth = useAuth()

  return {
    ...auth,
    coordinatorPreviewEmail,
    coordinatorPreviewPassword,
    coordinatorPreviewEnabled: isCoordinatorPreviewEnabled(),
    isCoordinatorPreviewCredentials,
  }
}

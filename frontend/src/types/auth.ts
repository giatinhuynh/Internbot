import type { User } from 'firebase/auth'

export type UserRole = 'user' | 'student' | 'admin' | 'coordinator' | 'staff'

export interface UserProfile {
  uid: string
  email: string
  displayName: string | null
  photoURL: string | null
  role: UserRole
  createdAt?: unknown
  updatedAt?: unknown
}

export interface AuthContextValue {
  user: User | null
  profile: UserProfile | null
  loading: boolean
  authError: string | null
  signInWithEmail: (email: string, password: string) => Promise<UserProfile>
  signUpWithEmail: (email: string, password: string, displayName: string) => Promise<void>
  signInWithGoogle: () => Promise<UserProfile>
  signInAsCoordinatorDemo: () => Promise<void>
  signOut: () => Promise<void>
}

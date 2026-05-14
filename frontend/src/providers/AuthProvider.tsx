'use client'

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { onAuthStateChanged, type User } from 'firebase/auth'
import { auth } from '@/lib/firebase/client'
import {
  signInWithEmail as fbSignInWithEmail,
  signUpWithEmail as fbSignUpWithEmail,
  signInWithGoogle as fbSignInWithGoogle,
  signOut as fbSignOut,
} from '@/lib/firebase/auth'
import { fetchCurrentUser } from '@/features/auth/api/users'
import {
  clearCoordinatorPreviewSession,
  hasCoordinatorPreviewSession,
  setCoordinatorPreviewSession,
} from '@/lib/coordinator/auth'
import type { AuthContextValue, UserProfile } from '@/types/auth'
import type { UserResponse } from '@/types/api'

const AuthContext = createContext<AuthContextValue | null>(null)

function createCoordinatorDemoUser(): User {
  return {
    uid: 'local-coordinator-demo',
    email: 'coordinator@internbot.local',
    displayName: 'Coordinator Demo',
    phoneNumber: null,
    photoURL: null,
    emailVerified: true,
    isAnonymous: false,
    metadata: {},
    providerData: [],
    providerId: 'local-demo',
    refreshToken: 'local-demo',
    tenantId: null,
    delete: async () => undefined,
    getIdToken: async () => 'local-coordinator-demo-token',
    getIdTokenResult: async () => ({
      token: 'local-coordinator-demo-token',
      authTime: new Date().toISOString(),
      issuedAtTime: new Date().toISOString(),
      expirationTime: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      signInProvider: 'local-demo',
      signInSecondFactor: null,
      claims: {},
    }),
    reload: async () => undefined,
    toJSON: () => ({ uid: 'local-coordinator-demo' }),
  } as unknown as User
}

function fromBackendUser(user: UserResponse): UserProfile {
  return {
    uid: user.id,
    email: user.email,
    displayName: user.displayName,
    photoURL: null,
    role: user.role,
  }
}

function fallbackFirebaseProfile(user: User): UserProfile {
  return {
    uid: user.uid,
    email: user.email ?? '',
    displayName: user.displayName,
    photoURL: user.photoURL,
    role: 'user',
  }
}

function createCoordinatorDemoProfile(): UserProfile {
  return {
    uid: 'local-coordinator-demo',
    email: 'coordinator@internbot.local',
    displayName: 'Coordinator Demo',
    photoURL: null,
    role: 'coordinator',
  }
}

async function loadBackendProfile(firebaseUser: User): Promise<UserProfile> {
  if (!process.env.NEXT_PUBLIC_API_URL) {
    return fallbackFirebaseProfile(firebaseUser)
  }

  try {
    await firebaseUser.getIdToken(true).catch(() => undefined)
    const result = await fetchCurrentUser()
    if (result.kind === 'ok') {
      return fromBackendUser(result.user)
    }
    if (result.kind === 'unverified') {
      throw new Error(
        'Your Firebase account is signed in, but no verified platform profile is available yet.'
      )
    }
    throw new Error('The backend rejected this Firebase session. Please sign in again.')
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Unable to load your Internbot profile: ${error.message}`)
    }
    throw new Error('Unable to load your Internbot profile.')
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState<string | null>(null)

  const setCoordinatorPreviewAuth = useCallback(() => {
    setUser(createCoordinatorDemoUser())
    setProfile(createCoordinatorDemoProfile())
    setAuthError(null)
  }, [])

  const hydrateFirebaseUser = useCallback(async (firebaseUser: User) => {
    clearCoordinatorPreviewSession()
    setUser(firebaseUser)
    const nextProfile = await loadBackendProfile(firebaseUser)
    setProfile(nextProfile)
    setAuthError(null)
    return nextProfile
  }, [])

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          await hydrateFirebaseUser(firebaseUser)
        } else if (hasCoordinatorPreviewSession()) {
          setCoordinatorPreviewAuth()
        } else {
          setUser(null)
          setProfile(null)
          setAuthError(null)
        }
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Unable to initialize the authenticated user profile.'
        console.error('[AuthProvider] auth/profile hydration failed:', error)
        setAuthError(message)
        setProfile(null)
      } finally {
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [hydrateFirebaseUser, setCoordinatorPreviewAuth])

  const signInWithEmail = async (email: string, password: string) => {
    clearCoordinatorPreviewSession()
    const firebaseUser = await fbSignInWithEmail(email, password)
    return hydrateFirebaseUser(firebaseUser)
  }

  const signUpWithEmail = async (email: string, password: string, displayName: string) => {
    clearCoordinatorPreviewSession()
    await fbSignUpWithEmail(email, password, displayName)
  }

  const signInWithGoogle = async () => {
    clearCoordinatorPreviewSession()
    const firebaseUser = await fbSignInWithGoogle()
    return hydrateFirebaseUser(firebaseUser)
  }

  const signInAsCoordinatorDemo = async () => {
    // Development-only: local demo auth for previewing coordinator UI without Firebase/backend data.
    if (process.env.NODE_ENV !== 'development') {
      return
    }

    setCoordinatorPreviewSession()
    setCoordinatorPreviewAuth()
    setLoading(false)
  }

  const signOut = async () => {
    clearCoordinatorPreviewSession()
    await fbSignOut()
    setUser(null)
    setProfile(null)
    setAuthError(null)
    setLoading(false)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        authError,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        signInAsCoordinatorDemo,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuthContext(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuthContext must be used within an AuthProvider')
  }
  return context
}

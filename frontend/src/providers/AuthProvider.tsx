'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { onAuthStateChanged, type User } from 'firebase/auth'
import { doc, getDoc, setDoc, serverTimestamp, Timestamp } from 'firebase/firestore'
import { auth, db } from '@/lib/firebase/client'
import {
  signInWithEmail as fbSignInWithEmail,
  signUpWithEmail as fbSignUpWithEmail,
  signInWithGoogle as fbSignInWithGoogle,
  signOut as fbSignOut,
} from '@/lib/firebase/auth'
import { apiFetch } from '@/lib/api/client'
import {
  clearCoordinatorPreviewSession,
  hasCoordinatorPreviewSession,
  setCoordinatorPreviewSession,
} from '@/lib/coordinator/auth'
import type { AuthContextValue } from '@/types/auth'
import type { UserProfile } from '@/types/firestore'

const AuthContext = createContext<AuthContextValue | null>(null)
interface BackendUserProfile {
  id: string
  email: string
  displayName: string | null
  role: UserProfile['role']
}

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

function createCoordinatorDemoProfile(): UserProfile {
  const now = Timestamp.now()

  return {
    uid: 'local-coordinator-demo',
    email: 'coordinator@internbot.local',
    displayName: 'Coordinator Demo',
    photoURL: null,
    role: 'coordinator',
    createdAt: now,
    updatedAt: now,
  }
}

async function syncUserProfile(user: User): Promise<UserProfile> {
  const profileRef = doc(db, 'users', user.uid)
  const snap = await getDoc(profileRef)

  if (!snap.exists()) {
    const newProfile: Omit<UserProfile, 'createdAt' | 'updatedAt'> = {
      uid: user.uid,
      email: user.email ?? '',
      displayName: user.displayName,
      photoURL: user.photoURL,
      role: 'user',
    }
    await setDoc(profileRef, {
      ...newProfile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    const now = Timestamp.now()
    return {
      ...newProfile,
      createdAt: now,
      updatedAt: now,
    }
  }

  return snap.data() as UserProfile
}

async function syncBackendUserProfile(
  user: User,
  fallbackProfile: UserProfile
): Promise<UserProfile> {
  if (!process.env.NEXT_PUBLIC_API_URL) {
    return fallbackProfile
  }

  try {
    const backendProfile = await apiFetch<BackendUserProfile>('/api/v1/users/me')
    return {
      ...fallbackProfile,
      uid: backendProfile.id || user.uid,
      email: backendProfile.email || fallbackProfile.email,
      displayName: backendProfile.displayName ?? fallbackProfile.displayName,
      role: backendProfile.role,
    }
  } catch {
    return fallbackProfile
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        clearCoordinatorPreviewSession()
        setUser(firebaseUser)
        const firestoreProfile = await syncUserProfile(firebaseUser)
        const userProfile = await syncBackendUserProfile(firebaseUser, firestoreProfile)
        setProfile(userProfile)
      } else if (hasCoordinatorPreviewSession()) {
        setUser(createCoordinatorDemoUser())
        setProfile(createCoordinatorDemoProfile())
      } else {
        setUser(null)
        setProfile(null)
      }
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const signInWithEmail = async (email: string, password: string) => {
    clearCoordinatorPreviewSession()
    const firebaseUser = await fbSignInWithEmail(email, password)
    const firestoreProfile = await syncUserProfile(firebaseUser)
    const userProfile = await syncBackendUserProfile(firebaseUser, firestoreProfile)
    setUser(firebaseUser)
    setProfile(userProfile)
    return userProfile
  }

  const signUpWithEmail = async (email: string, password: string, displayName: string) => {
    clearCoordinatorPreviewSession()
    await fbSignUpWithEmail(email, password, displayName)
  }

  const signInWithGoogle = async () => {
    clearCoordinatorPreviewSession()
    const firebaseUser = await fbSignInWithGoogle()
    const firestoreProfile = await syncUserProfile(firebaseUser)
    const userProfile = await syncBackendUserProfile(firebaseUser, firestoreProfile)
    setUser(firebaseUser)
    setProfile(userProfile)
    return userProfile
  }

  const signInAsCoordinatorDemo = async () => {
    // Development-only: local demo auth for previewing coordinator UI without seeded Firebase data.
    if (!process.env.NODE_ENV || process.env.NODE_ENV !== 'development') {
      return
    }

    setCoordinatorPreviewSession()
    setUser(createCoordinatorDemoUser())
    setProfile(createCoordinatorDemoProfile())
    setLoading(false)
  }

  const signOut = async () => {
    clearCoordinatorPreviewSession()
    await fbSignOut()
    setUser(null)
    setProfile(null)
    setLoading(false)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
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

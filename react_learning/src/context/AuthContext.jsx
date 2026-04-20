import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'

import { auth } from '../services/dbConfig.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null)
  const [isAuthLoading, setIsAuthLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user ?? null)
      setIsAuthLoading(false)
    })

    return unsubscribe
  }, [])

  const login = async (email, password) => {
    try {
      if (!email || !password) throw new Error('login: email and password are required')
      const cred = await signInWithEmailAndPassword(auth, email, password)
      return cred.user
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      throw new Error(`login failed: ${message}`)
    }
  }

  const signup = async (email, password) => {
    try {
      if (!email || !password) throw new Error('signup: email and password are required')
      const cred = await createUserWithEmailAndPassword(auth, email, password)
      return cred.user
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      throw new Error(`signup failed: ${message}`)
    }
  }

  const logout = async () => {
    try {
      await signOut(auth)
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      throw new Error(`logout failed: ${message}`)
    }
  }

  const value = useMemo(
    () => ({
      currentUser,
      isAuthLoading,
      login,
      signup,
      logout,
    }),
    [currentUser, isAuthLoading]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}


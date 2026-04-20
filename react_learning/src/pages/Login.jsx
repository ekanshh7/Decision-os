import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { useAuth } from '../context/AuthContext.jsx'

function friendlyFirebaseAuthMessage(err) {
  const code = err?.code
  switch (code) {
    case 'auth/invalid-credential':
      return 'Invalid email or password.'
    case 'auth/user-not-found':
      return 'No account found for that email.'
    case 'auth/wrong-password':
      return 'Incorrect password.'
    case 'auth/invalid-email':
      return 'Please enter a valid email address.'
    case 'auth/missing-password':
      return 'Please enter your password.'
    case 'auth/weak-password':
      return 'Password is too weak. Try at least 6 characters.'
    case 'auth/email-already-in-use':
      return 'An account already exists for that email.'
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.'
    default: {
      const msg = err instanceof Error ? err.message : ''
      return msg || 'Authentication failed. Please try again.'
    }
  }
}

export default function Login() {
  const { currentUser, isAuthLoading, login, signup } = useAuth()
  const navigate = useNavigate()

  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const title = useMemo(
    () => (isLogin ? 'Sign in' : 'Create account'),
    [isLogin]
  )

  useEffect(() => {
    if (currentUser) navigate('/', { replace: true })
  }, [currentUser, navigate])

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-6">
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white/70" />
          <div className="text-sm text-zinc-200">Checking session…</div>
        </div>
      </div>
    )
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setIsSubmitting(true)
    try {
      if (isLogin) {
        await login(email.trim(), password)
      } else {
        await signup(email.trim(), password)
      }
      navigate('/', { replace: true })
    } catch (err) {
      setError(friendlyFirebaseAuthMessage(err))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/40">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="text-sm text-zinc-400">
            {isLogin
              ? 'Sign in with your email and password.'
              : 'Create an account to start logging decisions.'}
          </p>
        </div>

        {error ? (
          <div className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        ) : null}

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-200">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              placeholder="you@domain.com"
              className="w-full rounded-xl border border-white/10 bg-zinc-950/40 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-white/20 focus:ring-2 focus:ring-white/10"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-200">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              placeholder="••••••••"
              className="w-full rounded-xl border border-white/10 bg-zinc-950/40 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-white/20 focus:ring-2 focus:ring-white/10"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-400 disabled:opacity-60 disabled:cursor-not-allowed transition"
          >
            {isSubmitting ? (isLogin ? 'Signing in…' : 'Creating…') : title}
          </button>
        </form>

        <div className="mt-5 text-center text-sm text-zinc-400">
          {isLogin ? (
            <button
              type="button"
              onClick={() => {
                setIsLogin(false)
                setError('')
              }}
              className="text-indigo-200 hover:text-indigo-100"
            >
              New here? Create an account
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setIsLogin(true)
                setError('')
              }}
              className="text-indigo-200 hover:text-indigo-100"
            >
              Already have an account? Sign in
            </button>
          )}
        </div>
      </div>
    </div>
  )
}


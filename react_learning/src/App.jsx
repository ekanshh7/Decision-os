import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'

import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import Login from './pages/Login.jsx'

const Dashboard = lazy(() => import('./pages/Dashboard.jsx'))
const LogDecision = lazy(() => import('./pages/LogDecision.jsx'))
const DecisionHistory = lazy(() => import('./pages/DecisionHistory.jsx'))
const DecisionReplay = lazy(() => import('./pages/DecisionReplay.jsx'))

function AppFallback() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="flex items-center justify-center py-20">
        <div className="w-full max-w-3xl px-6">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/30">
            <div className="flex items-center gap-3">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white/70" />
              <div className="text-sm text-zinc-200">Loading…</div>
            </div>
            <div className="mt-5 space-y-3">
              <div className="h-3 w-1/3 rounded bg-white/10" />
              <div className="h-3 w-2/3 rounded bg-white/10" />
              <div className="h-3 w-1/2 rounded bg-white/10" />
              <div className="h-24 w-full rounded-xl bg-white/5" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<AppFallback />}>
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                <Route index element={<Dashboard />} />
                <Route path="/log" element={<LogDecision />} />
                <Route path="/history" element={<DecisionHistory />} />
                <Route path="/decision/:id" element={<DecisionReplay />} />
              </Route>
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  )
}

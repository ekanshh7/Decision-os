import { useMemo } from 'react'
import { Link } from 'react-router-dom'

import { useAuth } from '../context/AuthContext.jsx'
import { useDecisions } from '../hooks/useDecisions.js'

function formatDate(isoString) {
  if (!isoString) return 'Unknown date'
  const d = new Date(isoString)
  if (Number.isNaN(d.getTime())) return 'Unknown date'
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  })
}

function InsightCard({ label, value, hint }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-5 shadow-2xl shadow-black/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_30px_80px_-40px_rgba(99,102,241,0.55)]">
      <div className="text-xs font-medium text-zinc-400">{label}</div>
      <div className="mt-2 text-2xl font-semibold tracking-tight text-zinc-50">
        {value}
      </div>
      {hint ? <div className="mt-2 text-xs text-zinc-400">{hint}</div> : null}
    </div>
  )
}

function Spinner() {
  return (
    <div className="flex items-center justify-center py-16">
      <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white/70" />
        <div className="text-sm text-zinc-200">Loading analytics…</div>
      </div>
    </div>
  )
}

function clampNumber(n, min, max) {
  if (typeof n !== 'number' || Number.isNaN(n)) return null
  return Math.min(max, Math.max(min, n))
}

function avg(nums) {
  if (!Array.isArray(nums) || nums.length === 0) return null
  const sum = nums.reduce((acc, n) => acc + n, 0)
  return sum / nums.length
}

export default function Dashboard() {
  const { currentUser } = useAuth()
  const { decisions, isLoading, error } = useDecisions(currentUser?.uid)

  const totalDecisions = decisions.length

  const pendingReflectionDecisions = useMemo(() => {
    return decisions.filter((d) => !d?.reflection)
  }, [decisions])

  const pendingReflections = pendingReflectionDecisions.length

  const confidenceGap = useMemo(() => {
    const confidences = decisions
      .map((d) => clampNumber(d?.confidence, 1, 100))
      .filter((n) => typeof n === 'number')

    const completedRatingsScaled = decisions
      .map((d) => clampNumber(d?.reflection?.rating, 1, 5))
      .filter((n) => typeof n === 'number')
      .map((r) => r * 20)

    const avgConfidence = avg(confidences)
    const avgRating = avg(completedRatingsScaled)

    if (avgConfidence == null || avgRating == null) {
      return {
        avgConfidence,
        avgRating,
        gap: null,
      }
    }

    return {
      avgConfidence,
      avgRating,
      gap: avgConfidence - avgRating,
    }
  }, [decisions])

  const confidenceGapLabel = useMemo(() => {
    if (confidenceGap.gap == null) return 'N/A'
    const signed = confidenceGap.gap >= 0 ? '+' : ''
    return `${signed}${Math.round(confidenceGap.gap)}`
  }, [confidenceGap.gap])

  const confidenceGapHint = useMemo(() => {
    if (confidenceGap.gap == null) {
      return 'Complete reflections to compute this metric.'
    }
    const abs = Math.abs(confidenceGap.gap)
    const descriptor =
      abs >= 15 ? 'Strong signal' : abs >= 7 ? 'Moderate signal' : 'Small signal'
    if (confidenceGap.gap > 0) {
      return `${descriptor}: confidence > outcome rating (possible overconfidence).`
    }
    if (confidenceGap.gap < 0) {
      return `${descriptor}: outcome rating > confidence (possible underconfidence).`
    }
    return 'Aligned: confidence matches outcome rating.'
  }, [confidenceGap.gap])

  if (isLoading) return <Spinner />

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            Dashboard
          </h1>
          <p className="text-sm text-zinc-400">
            Your analytics center for decision quality and calibration.
          </p>
        </div>
        <Link
          to="/log"
          className="rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white transition-all duration-300 hover:bg-indigo-400 hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_rgba(99,102,241,0.35),0_18px_45px_-20px_rgba(99,102,241,0.85)]"
        >
          Log a decision
        </Link>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        <InsightCard
          label="Total Decisions Logged"
          value={String(totalDecisions)}
          hint="All-time count for this user."
        />
        <InsightCard
          label="Pending Reflections"
          value={String(pendingReflections)}
          hint="Decisions that still need a reflection."
        />
        <InsightCard
          label="Confidence Gap"
          value={confidenceGapLabel}
          hint={confidenceGapHint}
        />
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-6 shadow-2xl shadow-black/20">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold tracking-tight text-zinc-100">
              Needs Reflection
            </h2>
            <p className="text-sm text-zinc-400">
              Close the loop on these decisions to power your replay feed.
            </p>
          </div>
          <Link
            to="/history"
            className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm font-medium text-zinc-200 transition-all duration-300 hover:bg-white/10 hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_16px_40px_-24px_rgba(168,85,247,0.5)]"
          >
            View all
          </Link>
        </div>

        {pendingReflectionDecisions.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-white/10 bg-zinc-950/30 p-8 text-center">
            <div className="text-sm font-medium text-zinc-100">
              You’re all caught up
            </div>
            <div className="mt-1 text-sm text-zinc-400">
              No pending reflections right now.
            </div>
          </div>
        ) : (
          <div className="mt-5 divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/30">
            {pendingReflectionDecisions.map((d) => (
              <Link
                key={d.id ?? d.created_at}
                to={`/decision/${d.id}`}
                className="block p-4 transition-all duration-300 hover:bg-white/5 hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_18px_55px_-32px_rgba(99,102,241,0.55)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-xs text-zinc-500">
                      {formatDate(d.created_at ?? d.createdAt)}
                    </div>
                    <div className="mt-1 line-clamp-2 text-sm font-medium text-zinc-100">
                      {d.situation ?? '—'}
                    </div>
                    <div className="mt-2 text-xs text-zinc-400">
                      Chosen: <span className="text-zinc-200">{d.chosenOption ?? '—'}</span>
                    </div>
                  </div>
                  <div className="shrink-0 rounded-xl bg-indigo-500/15 px-3 py-2 text-xs font-semibold text-indigo-200 ring-1 ring-inset ring-indigo-400/20">
                    Reflect →
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}


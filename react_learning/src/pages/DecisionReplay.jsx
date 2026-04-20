import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { addReflection, getDecisionById } from '../services/decisionService.js'

function formatDate(isoString) {
  if (!isoString) return 'Unknown date'
  const d = new Date(isoString)
  if (Number.isNaN(d.getTime())) return 'Unknown date'
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function Spinner({ label }) {
  return (
    <div className="flex items-center justify-center py-16">
      <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white/70" />
        <div className="text-sm text-zinc-200">{label}</div>
      </div>
    </div>
  )
}

function Section({ title, description, children }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/20">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold tracking-tight text-zinc-100">
          {title}
        </h2>
        {description ? (
          <p className="text-sm text-zinc-400">{description}</p>
        ) : null}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  )
}

function RatingPill({ value }) {
  const label = `${value}/5`
  return (
    <span className="inline-flex items-center rounded-lg bg-indigo-500/15 px-2 py-1 text-xs font-semibold text-indigo-200 ring-1 ring-inset ring-indigo-400/20">
      {label}
    </span>
  )
}

export default function DecisionReplay() {
  const { id } = useParams()

  const [decision, setDecision] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [actualOutcome, setActualOutcome] = useState('')
  const [rating, setRating] = useState(4)
  const [notes, setNotes] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const createdAt = useMemo(() => {
    return formatDate(decision?.created_at ?? decision?.createdAt)
  }, [decision])

  const reflection = decision?.reflection ?? null

  useEffect(() => {
    let isAlive = true

    async function load() {
      setIsLoading(true)
      setLoadError('')
      try {
        if (!id) throw new Error('Missing decision id.')
        const data = await getDecisionById(id)
        if (!isAlive) return
        setDecision(data)
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err)
        if (!isAlive) return
        setLoadError(message)
        setDecision(null)
      } finally {
        if (!isAlive) return
        setIsLoading(false)
      }
    }

    load()
    return () => {
      isAlive = false
    }
  }, [id])

  const onSubmitReflection = async (e) => {
    e.preventDefault()
    setFormError('')

    if (!id) {
      setFormError('Missing decision id.')
      return
    }

    const trimmedOutcome = actualOutcome.trim()
    if (!trimmedOutcome) {
      setFormError('Please enter the actual outcome.')
      return
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      setFormError('Rating must be an integer from 1 to 5.')
      return
    }

    setIsSaving(true)
    try {
      const updated = await addReflection(id, {
        actualOutcome: trimmedOutcome,
        rating,
        notes,
      })
      setDecision(updated)
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      setFormError(message)
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) return <Spinner label="Loading replay…" />

  if (!decision) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            Decision Replay
          </h1>
          <Link
            to="/history"
            className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm font-medium text-zinc-200 hover:bg-white/10 transition"
          >
            Back to History
          </Link>
        </div>
        {loadError ? (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {loadError}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-10 text-center text-sm text-zinc-400">
            Decision not found.
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            Decision Replay
          </h1>
          <p className="text-sm text-zinc-400">
            Logged on <span className="text-zinc-200">{createdAt}</span>
          </p>
        </div>
        <Link
          to="/history"
          className="w-fit rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm font-medium text-zinc-200 hover:bg-white/10 transition"
        >
          Back to History
        </Link>
      </div>

      {loadError ? (
        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
          {loadError}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <Section
          title="The Replay"
          description="A read-only snapshot of your original thinking."
        >
          <div className="space-y-5">
            <div className="space-y-2">
              <div className="text-xs font-medium text-zinc-400">Situation</div>
              <div className="whitespace-pre-wrap text-sm text-zinc-100">
                {decision.situation ?? '—'}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium text-zinc-400">
                Options considered
              </div>
              {Array.isArray(decision.options) && decision.options.length > 0 ? (
                <ul className="space-y-2">
                  {decision.options.map((opt) => (
                    <li
                      key={opt}
                      className={[
                        'rounded-xl border px-4 py-3 text-sm',
                        opt === decision.chosenOption
                          ? 'border-indigo-400/20 bg-indigo-500/10 text-indigo-100'
                          : 'border-white/10 bg-zinc-950/30 text-zinc-100',
                      ].join(' ')}
                    >
                      {opt}
                      {opt === decision.chosenOption ? (
                        <span className="ml-2 text-xs text-indigo-200">
                          (chosen)
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-sm text-zinc-400">—</div>
              )}
            </div>

            <div className="rounded-xl border border-white/10 bg-zinc-950/30 px-4 py-3">
              <div className="text-xs font-medium text-zinc-400">
                Expected outcome
              </div>
              <div className="mt-1 whitespace-pre-wrap text-sm text-zinc-100">
                {decision.expectedOutcome ?? '—'}
              </div>
            </div>
          </div>
        </Section>

        <Section
          title="The Reflection"
          description="Close the loop with what actually happened."
        >
          {reflection ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-white/10 bg-zinc-950/30 p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-zinc-400">
                      Insights
                    </div>
                    <div className="text-sm text-zinc-300">
                      Reflection completed
                    </div>
                  </div>
                  <RatingPill value={reflection.rating} />
                </div>

                <div className="mt-4 space-y-3">
                  <div>
                    <div className="text-xs font-medium text-zinc-400">
                      Actual outcome
                    </div>
                    <div className="mt-1 whitespace-pre-wrap text-sm text-zinc-100">
                      {reflection.actualOutcome ?? '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-zinc-400">Notes</div>
                    <div className="mt-1 whitespace-pre-wrap text-sm text-zinc-100">
                      {reflection.notes || '—'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmitReflection} className="space-y-5">
              {formError ? (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                  {formError}
                </div>
              ) : null}

              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-200">
                  Actual outcome
                </label>
                <textarea
                  value={actualOutcome}
                  onChange={(e) => setActualOutcome(e.target.value)}
                  rows={4}
                  placeholder="What actually happened after you chose this option?"
                  className="w-full resize-y rounded-2xl border border-white/10 bg-zinc-950/40 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-white/20 focus:ring-2 focus:ring-white/10"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <label className="text-sm font-medium text-zinc-200">
                    Rating
                  </label>
                  <RatingPill value={rating} />
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full accent-indigo-400"
                />
                <div className="flex justify-between text-xs text-zinc-500">
                  <span>1</span>
                  <span>5</span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-200">
                  Reflection notes
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                  placeholder="What did you learn? What would you do differently next time?"
                  className="w-full resize-y rounded-2xl border border-white/10 bg-zinc-950/40 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-white/20 focus:ring-2 focus:ring-white/10"
                />
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex w-full items-center justify-center rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-400 disabled:opacity-60 disabled:cursor-not-allowed transition"
              >
                {isSaving ? 'Saving reflection…' : 'Save reflection'}
              </button>
            </form>
          )}
        </Section>
      </div>
    </div>
  )
}


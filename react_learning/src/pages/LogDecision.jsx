import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { useAuth } from '../context/AuthContext.jsx'
import { createDecision } from '../services/decisionService.js'

function IconPlus() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className="h-4 w-4"
    >
      <path d="M10 4.75a.75.75 0 0 1 .75.75v3.75h3.75a.75.75 0 0 1 0 1.5h-3.75v3.75a.75.75 0 0 1-1.5 0v-3.75H5.5a.75.75 0 0 1 0-1.5h3.75V5.5a.75.75 0 0 1 .75-.75Z" />
    </svg>
  )
}

function OptionRow({ value, index, onChange, onRemove, canRemove }) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-8 shrink-0 text-xs font-medium text-zinc-400">
        #{index + 1}
      </div>
      <input
        value={value}
        onChange={(e) => onChange(index, e.target.value)}
        placeholder="Type an option…"
        className="w-full rounded-xl border border-white/10 bg-white/5 backdrop-blur-md px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition-all duration-300 focus:border-indigo-400/30 focus:ring-2 focus:ring-indigo-400/15"
      />
      <button
        type="button"
        onClick={() => onRemove(index)}
        disabled={!canRemove}
        className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-md px-3 py-2 text-sm text-zinc-200 transition-all duration-300 hover:bg-white/10 hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_18px_45px_-28px_rgba(244,63,94,0.35)] disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Remove
      </button>
    </div>
  )
}

export default function LogDecision() {
  const navigate = useNavigate()
  const { currentUser } = useAuth()

  const situationInputRef = useRef(null)
  const optionsEndRef = useRef(null)
  const prevOptionsLengthRef = useRef(0)

  const [situation, setSituation] = useState('')
  const [options, setOptions] = useState([''])
  const [chosenOption, setChosenOption] = useState('')
  const [confidence, setConfidence] = useState(70)
  const [expectedOutcome, setExpectedOutcome] = useState('')

  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')

  const normalizedOptions = useMemo(
    () => options.map((o) => o.trim()).filter(Boolean),
    [options]
  )

  const chosenIsValid = useMemo(() => {
    return chosenOption && normalizedOptions.includes(chosenOption)
  }, [chosenOption, normalizedOptions])

  const addOption = () => setOptions((prev) => [...prev, ''])

  const updateOption = (idx, value) => {
    setOptions((prev) => prev.map((o, i) => (i === idx ? value : o)))
  }

  const removeOption = (idx) => {
    setOptions((prev) => {
      if (prev.length <= 1) return prev
      const next = prev.filter((_, i) => i !== idx)
      const nextNormalized = next.map((o) => o.trim()).filter(Boolean)
      if (chosenOption && !nextNormalized.includes(chosenOption)) {
        setChosenOption('')
      }
      return next
    })
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const userId = currentUser?.uid
    if (!userId) {
      setError('You must be logged in to save a decision.')
      return
    }

    const trimmedSituation = situation.trim()
    const trimmedExpected = expectedOutcome.trim()

    if (!trimmedSituation) {
      setError('Please describe the situation.')
      return
    }
    if (normalizedOptions.length < 2) {
      setError('Please add at least two options.')
      return
    }
    if (!chosenIsValid) {
      setError('Please choose one of the listed options.')
      return
    }

    setIsSaving(true)
    try {
      await createDecision(userId, {
        situation: trimmedSituation,
        options: normalizedOptions,
        chosenOption,
        confidence,
        expectedOutcome: trimmedExpected,
      })
      navigate('/history')
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      setError(message)
    } finally {
      setIsSaving(false)
    }
  }

  useEffect(() => {
    situationInputRef.current?.focus?.()
  }, [])

  useEffect(() => {
    const prevLen = prevOptionsLengthRef.current
    const nextLen = options.length
    prevOptionsLengthRef.current = nextLen

    if (nextLen > prevLen) {
      optionsEndRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' })
    }
  }, [options.length])

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            Log a decision
          </h1>
          <p className="text-sm text-zinc-400">
            Capture context, options, and your expected outcome.
          </p>
        </div>
        <div className="hidden sm:block rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
          <div className="text-xs text-zinc-400">Signed in as</div>
          <div className="text-sm font-medium text-zinc-100">
            {currentUser?.name ?? 'Unknown'}
          </div>
        </div>
      </div>

      <form
        onSubmit={onSubmit}
        className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-6 shadow-2xl shadow-black/30 space-y-6"
      >
        {error ? (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        ) : null}

        <div className="grid gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-200">
              Situation
            </label>
            <textarea
              ref={situationInputRef}
              value={situation}
              onChange={(e) => setSituation(e.target.value)}
              rows={5}
              placeholder="What’s happening? What decision do you need to make?"
              className="w-full resize-y rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition-all duration-300 focus:border-indigo-400/30 focus:ring-2 focus:ring-indigo-400/15"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-medium text-zinc-200">Options</div>
                <div className="text-xs text-zinc-400">
                  Add, refine, and pick a winner.
                </div>
              </div>
              <button
                type="button"
                onClick={addOption}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-500/15 px-3.5 py-2 text-sm font-medium text-indigo-100 ring-1 ring-inset ring-indigo-400/25 transition-all duration-300 hover:bg-indigo-500/25 hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_rgba(99,102,241,0.25),0_18px_55px_-28px_rgba(99,102,241,0.7)]"
              >
                <IconPlus />
                Add Option
              </button>
            </div>

            <div className="space-y-2">
              {options.map((value, idx) => (
                <OptionRow
                  key={idx}
                  value={value}
                  index={idx}
                  onChange={updateOption}
                  onRemove={removeOption}
                  canRemove={options.length > 1}
                />
              ))}
              <div ref={optionsEndRef} />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-200">
              Chosen option
            </label>
            <div className="grid gap-2 rounded-2xl border border-white/10 bg-zinc-950/30 p-3">
              {normalizedOptions.length === 0 ? (
                <div className="text-sm text-zinc-500">
                  Add options to choose from.
                </div>
              ) : (
                normalizedOptions.map((opt) => (
                  <label
                    key={opt}
                    className={[
                      'flex items-center justify-between gap-3 rounded-xl px-3 py-2 cursor-pointer transition',
                      chosenOption === opt
                        ? 'bg-white/10 ring-1 ring-inset ring-white/10'
                        : 'hover:bg-white/5',
                    ].join(' ')}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="chosenOption"
                        value={opt}
                        checked={chosenOption === opt}
                        onChange={() => setChosenOption(opt)}
                        className="h-4 w-4 accent-indigo-400"
                      />
                      <span className="text-sm text-zinc-100">{opt}</span>
                    </div>
                    {chosenOption === opt ? (
                      <span className="text-xs text-indigo-200">Selected</span>
                    ) : null}
                  </label>
                ))
              )}
            </div>
            {!chosenIsValid && chosenOption ? (
              <div className="text-xs text-amber-200/90">
                Your selected option is no longer in the list. Please re-select.
              </div>
            ) : null}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <label className="text-sm font-medium text-zinc-200">
                Confidence
              </label>
              <div className="rounded-lg bg-white/5 px-2 py-1 text-xs text-zinc-200 ring-1 ring-inset ring-white/10">
                {confidence}%
              </div>
            </div>
            <input
              type="range"
              min={1}
              max={100}
              value={confidence}
              onChange={(e) => setConfidence(Number(e.target.value))}
              className="w-full accent-indigo-400"
            />
            <div className="flex justify-between text-xs text-zinc-500">
              <span>Low</span>
              <span>High</span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-200">
              Expected outcome
            </label>
            <textarea
              value={expectedOutcome}
              onChange={(e) => setExpectedOutcome(e.target.value)}
              rows={4}
              placeholder="What do you expect will happen if you choose this option?"
              className="w-full resize-y rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition-all duration-300 focus:border-indigo-400/30 focus:ring-2 focus:ring-indigo-400/15"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
          <div className="text-xs text-zinc-500">
            Saved decisions will appear in Decision History.
          </div>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center justify-center rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white transition-all duration-300 hover:bg-indigo-400 hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_rgba(99,102,241,0.35),0_18px_45px_-20px_rgba(99,102,241,0.85)] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSaving ? 'Saving…' : 'Save decision'}
          </button>
        </div>
      </form>
    </div>
  )
}


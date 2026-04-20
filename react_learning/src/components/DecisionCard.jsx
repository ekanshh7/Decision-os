import { memo, useMemo } from 'react'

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

function DecisionCardImpl({ decision, onReplay, onDelete, isDeleting }) {
  const createdAt = useMemo(
    () => formatDate(decision?.created_at ?? decision?.createdAt),
    [decision]
  )

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-5 shadow-2xl shadow-black/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_30px_80px_-44px_rgba(99,102,241,0.55)]">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs text-zinc-400">{createdAt}</div>
          <div className="text-sm font-medium text-zinc-200">Situation</div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onDelete?.(decision?.id)}
            disabled={isDeleting}
            className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2 text-sm font-medium text-rose-100 transition-all duration-300 hover:bg-rose-500/15 hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_rgba(244,63,94,0.22),0_18px_45px_-24px_rgba(244,63,94,0.55)] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isDeleting ? 'Deleting…' : 'Delete'}
          </button>
          <button
            type="button"
            onClick={() => onReplay?.(decision?.id)}
            className="rounded-xl bg-indigo-500/15 px-3.5 py-2 text-sm font-medium text-indigo-100 ring-1 ring-inset ring-indigo-400/25 transition-all duration-300 hover:bg-indigo-500/25 hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_rgba(99,102,241,0.25),0_18px_55px_-28px_rgba(99,102,241,0.7)]"
          >
            Replay Thinking
          </button>
        </div>
      </div>

      <div className="mt-3 whitespace-pre-wrap text-sm text-zinc-100">
        {decision?.situation ?? '—'}
      </div>

      <div className="mt-4 rounded-xl border border-white/10 bg-zinc-950/30 px-4 py-3">
        <div className="text-xs font-medium text-zinc-400">Chosen option</div>
        <div className="mt-1 text-sm font-semibold text-zinc-50">
          {decision?.chosenOption ?? '—'}
        </div>
      </div>
    </div>
  )
}

const DecisionCard = memo(DecisionCardImpl)
export default DecisionCard


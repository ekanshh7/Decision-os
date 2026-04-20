export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
}) {
  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900/90 shadow-2xl shadow-black/60">
        <div className="p-6 space-y-2">
          <h2
            id="confirm-modal-title"
            className="text-lg font-semibold tracking-tight text-zinc-50"
          >
            {title || 'Confirm action'}
          </h2>
          {message ? (
            <p className="text-sm text-zinc-300 leading-relaxed">{message}</p>
          ) : null}
        </div>

        <div className="px-6 pb-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-zinc-200 hover:bg-white/10 transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white shadow-[0_0_0_1px_rgba(244,63,94,0.35),0_10px_30px_-10px_rgba(244,63,94,0.65)] hover:bg-rose-400 transition"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}


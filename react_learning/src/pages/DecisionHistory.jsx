import { useCallback, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { useAuth } from '../context/AuthContext.jsx'
import DecisionCard from '../components/DecisionCard.jsx'
import ConfirmModal from '../components/ConfirmModal.jsx'
import { useDecisions } from '../hooks/useDecisions.js'
import { deleteDecision } from '../services/decisionService.js'

function Spinner() {
  return (
    <div className="flex items-center justify-center py-16">
      <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white/70" />
        <div className="text-sm text-zinc-200">Loading decisions…</div>
      </div>
    </div>
  )
}

export default function DecisionHistory() {
  const { currentUser } = useAuth()
  const navigate = useNavigate()

  const { decisions, isLoading, error, refetch } = useDecisions(currentUser?.uid)
  const [deletingId, setDeletingId] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [decisionToDelete, setDecisionToDelete] = useState(null)

  const requestDeleteDecision = useCallback((id) => {
    if (!id) return
    setDecisionToDelete(id)
    setIsModalOpen(true)
  }, [])

  const closeModal = useCallback(() => {
    setIsModalOpen(false)
    setDecisionToDelete(null)
  }, [])

  const confirmDeleteDecision = useCallback(async () => {
    if (!decisionToDelete) return

    setDeletingId(decisionToDelete)
    try {
      await deleteDecision(decisionToDelete)
      await refetch()
      closeModal()
    } catch (err) {
      console.error(err)
      closeModal()
    } finally {
      setDeletingId(null)
    }
  }, [closeModal, decisionToDelete, refetch])

  if (isLoading) return <Spinner />

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            Decision History
          </h1>
          <p className="text-sm text-zinc-400">
            Your latest cognitive logs, newest first.
          </p>
        </div>
        <Link
          to="/log"
          className="rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-400 transition"
        >
          Log a decision
        </Link>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      ) : null}

      {decisions.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-10 text-center">
          <div className="mx-auto max-w-md space-y-2">
            <div className="text-lg font-semibold text-zinc-100">
              No decisions logged yet
            </div>
            <div className="text-sm text-zinc-400">
              Your replay feed will show up here once you log your first decision.
            </div>
            <div className="pt-4">
              <Link
                to="/log"
                className="inline-flex items-center justify-center rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-400 transition"
              >
                Go to Log Decision
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {decisions.map((decision) => (
            <DecisionCard
              key={decision.id ?? decision.created_at}
              decision={decision}
              onReplay={(id) => navigate(`/decision/${id}`)}
              onDelete={requestDeleteDecision}
              isDeleting={deletingId === decision?.id}
            />
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onConfirm={confirmDeleteDecision}
        title="Delete decision?"
        message="This will permanently remove the decision and its reflection. This action cannot be undone."
      />
    </div>
  )
}


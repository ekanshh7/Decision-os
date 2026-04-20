import { useCallback, useEffect, useState } from 'react'

import { fetchUserDecisions } from '../services/decisionService.js'

export function useDecisions(userId) {
  const [decisions, setDecisions] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const refetch = useCallback(async () => {
    setIsLoading(true)
    setError('')
    try {
      if (!userId) throw new Error('Missing user id. Please log in again.')
      const data = await fetchUserDecisions(userId)
      setDecisions(Array.isArray(data) ? data : [])
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      setError(message)
      setDecisions([])
    } finally {
      setIsLoading(false)
    }
  }, [userId])

  useEffect(() => {
    let isAlive = true
    ;(async () => {
      if (!isAlive) return
      await refetch()
    })()
    return () => {
      isAlive = false
    }
  }, [refetch])

  return { decisions, isLoading, error, refetch }
}


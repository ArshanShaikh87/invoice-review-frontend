import { useCallback, useState } from 'react'
import { invoiceService } from '../services/invoiceService'

const AI_DISABLED = /disabled/i

// Extraction state for one invoice. Never fakes success: the invoice is only
// refreshed from the backend, and the backend message is shown as received.
export function useExtraction(id, refresh, invalidate) {
  const [running, setRunning] = useState(false)
  const [error, setError] = useState('')
  const [aiDisabled, setAiDisabled] = useState('')

  const extract = useCallback(async () => {
    setRunning(true)
    setError('')
    setAiDisabled('')
    try {
      await invoiceService.extract(id)
    } catch (e) {
      if (AI_DISABLED.test(e.message)) setAiDisabled(e.message)
      else setError(e.message)
    }
    try {
      await refresh()
      invalidate()
    } catch (e) {
      setError((prev) => prev || e.message)
    } finally {
      setRunning(false)
    }
  }, [id, refresh, invalidate])

  return { extract, running, error, aiDisabled }
}

export function useReview(id, refresh, invalidate) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const submit = useCallback(
    async ({ reviewerLabel, reviewNotes }) => {
      setSubmitting(true)
      setError('')
      try {
        await invoiceService.markReviewed(id, { reviewerLabel, reviewNotes })
        await refresh()
        invalidate()
        return true
      } catch (e) {
        setError(e.message)
        return false
      } finally {
        setSubmitting(false)
      }
    },
    [id, refresh, invalidate],
  )

  return { submit, submitting, error }
}
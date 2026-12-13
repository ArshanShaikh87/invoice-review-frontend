import { useCallback, useEffect, useState } from 'react'
import { invoiceService } from '../services/invoiceService'

const fetchAll = (id) =>
  Promise.all([invoiceService.get(id), invoiceService.corrections(id), invoiceService.reviews(id)])

// Loads an invoice with its correction and review history.
// refresh() reloads silently (no skeleton) after a mutation.
export function useInvoiceDetail(id) {
  const [state, setState] = useState({
    invoice: null,
    corrections: [],
    reviews: [],
    loading: true,
    error: '',
  })
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let cancelled = false
    fetchAll(id)
      .then(([invoice, corrections, reviews]) => {
        if (!cancelled) setState({ invoice, corrections, reviews, loading: false, error: '' })
      })
      .catch((e) => {
        if (!cancelled) setState((s) => ({ ...s, loading: false, error: e.message }))
      })
    return () => {
      cancelled = true
    }
  }, [id, tick])

  const retry = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: '' }))
    setTick((t) => t + 1)
  }, [])

  const refresh = useCallback(async () => {
    const [invoice, corrections, reviews] = await fetchAll(id)
    setState({ invoice, corrections, reviews, loading: false, error: '' })
    return invoice
  }, [id])

  return { ...state, retry, refresh }
}
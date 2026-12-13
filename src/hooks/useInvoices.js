import { useCallback, useEffect, useState } from 'react'
import { invoiceService } from '../services/invoiceService'
import { useApp } from './useApp'

export function useInvoices() {
  const { dataVersion } = useApp()
  const [state, setState] = useState({ data: null, error: '', loading: true })
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let cancelled = false
    invoiceService
      .list()
      .then((data) => !cancelled && setState({ data, error: '', loading: false }))
      .catch((e) => !cancelled && setState((s) => ({ data: s.data, error: e.message, loading: false })))
    return () => {
      cancelled = true
    }
  }, [dataVersion, tick])

  const reload = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: '' }))
    setTick((t) => t + 1)
  }, [])

  return { ...state, reload }
}
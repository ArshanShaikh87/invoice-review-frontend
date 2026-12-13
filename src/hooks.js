import { useCallback, useEffect, useState } from 'react'
import { api } from './api'

export function useInvoices() {
  const [invoices, setInvoices] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setError('')
    try {
      setInvoices(await api.listInvoices())
    } catch (e) {
      setError(e.message)
      setInvoices([])
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load()
  }, [load])

  return { invoices, error, reload: load }
}

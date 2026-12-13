import { useMemo, useState } from 'react'
import InvoiceTable from '../components/InvoiceTable'
import { displayStatus } from '../format'
import { useInvoices } from '../hooks'

const FILTERS = [
  ['all', 'All statuses'],
  ['ready', 'Ready for Review'],
  ['attention', 'Needs Attention'],
  ['duplicate', 'Possible Duplicate'],
  ['reviewed', 'Reviewed'],
  ['failed', 'Processing Failed'],
  ['uploaded', 'Not Extracted'],
]

export default function History() {
  const { invoices, error, reload } = useInvoices()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (invoices || [])
      .filter((i) => status === 'all' || displayStatus(i).key === status)
      .filter(
        (i) =>
          !q ||
          (i.invoiceNumber || '').toLowerCase().includes(q) ||
          (i.vendorName || '').toLowerCase().includes(q) ||
          (i.originalFileName || '').toLowerCase().includes(q),
      )
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }, [invoices, query, status])

  return (
    <>
      <div className="page-head">
        <h1>Invoice history</h1>
        <a className="btn btn-primary" href="#/upload">Upload invoice</a>
      </div>

      <div className="filters">
        <div>
          <label htmlFor="search">Search invoice number or vendor</label>
          <input id="search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. INV-1001 or Acme" />
        </div>
        <div>
          <label htmlFor="status">Status</label>
          <select id="status" value={status} onChange={(e) => setStatus(e.target.value)}>
            {FILTERS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
      </div>

      {!invoices && !error && <p role="status">Loading invoices…</p>}
      {error && (
        <div className="alert alert-error" role="alert">
          {error} <button className="btn btn-link" onClick={reload}>Retry</button>
        </div>
      )}
      {invoices && filtered.length === 0 && !error && (
        <div className="empty">
          {invoices.length === 0 ? 'No invoices have been uploaded yet.' : 'No invoices match your search or filter.'}
        </div>
      )}
      {filtered.length > 0 && <InvoiceTable invoices={filtered} />}
    </>
  )
}

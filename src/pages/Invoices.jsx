import { useMemo, useState } from 'react'
import InvoiceTable from '../components/InvoiceTable'
import PageHeader from '../components/PageHeader'
import { EmptyState, ErrorState, TableSkeleton } from '../components/States'
import { useApp } from '../hooks/useApp'
import { useInvoices } from '../hooks/useInvoices'
import { DUPLICATE_STATUS, EXTRACTION_STATUS, REVIEW_STATUS } from '../utils/status'
import { useLocation } from '../utils/navigation'

const FILTERS = [
  { param: 'extraction', field: 'extractionStatus', label: 'Extraction', options: EXTRACTION_STATUS },
  { param: 'review', field: 'reviewStatus', label: 'Review', options: REVIEW_STATUS },
  { param: 'duplicate', field: 'duplicateStatus', label: 'Duplicate', options: DUPLICATE_STATUS },
]

const compare = (a, b) => {
  if (a === b) return 0
  if (a === null || a === undefined || a === '') return 1
  if (b === null || b === undefined || b === '') return -1
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' })
}

export default function Invoices() {
  const { search } = useLocation()
  const { openUpload } = useApp()
  const { data, error, loading, reload } = useInvoices()

  const initial = useMemo(() => new URLSearchParams(search), [search])
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState(() =>
    Object.fromEntries(FILTERS.map((f) => [f.param, initial.get(f.param) || ''])),
  )
  const [sort, setSort] = useState({ key: 'createdAt', dir: 'desc' })

  const onSort = (key) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }))

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    const rows = (data ?? []).filter((inv) => {
      if (q && !((inv.vendorName || '').toLowerCase().includes(q) || (inv.invoiceNumber || '').toLowerCase().includes(q) || (inv.originalFileName || '').toLowerCase().includes(q))) return false
      return FILTERS.every((f) => !filters[f.param] || inv[f.field] === filters[f.param])
    })
    const factor = sort.dir === 'asc' ? 1 : -1
    return rows.sort((a, b) => {
      const key = sort.key
      const va = key === 'totalAmount' ? (a[key] === null ? null : Number(a[key])) : a[key]
      const vb = key === 'totalAmount' ? (b[key] === null ? null : Number(b[key])) : b[key]
      return compare(va, vb) * factor
    })
  }, [data, query, filters, sort])

  const filtering = query || Object.values(filters).some(Boolean)
  const clear = () => {
    setQuery('')
    setFilters(Object.fromEntries(FILTERS.map((f) => [f.param, ''])))
  }

  return (
    <>
      <PageHeader
        title="Invoices"
        subtitle={data ? `${visible.length} of ${data.length} invoices` : undefined}
        actions={<button className="btn btn-primary" onClick={openUpload}>Upload invoice</button>}
      />

      <div className="filters">
        <div className="field filters-search">
          <label className="field-label" htmlFor="search">Search vendor or invoice number</label>
          <input id="search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. Acme or INV-1001" />
        </div>
        {FILTERS.map((f) => (
          <div className="field" key={f.param}>
            <label className="field-label" htmlFor={`f-${f.param}`}>{f.label}</label>
            <select id={`f-${f.param}`} value={filters[f.param]} onChange={(e) => setFilters((s) => ({ ...s, [f.param]: e.target.value }))}>
              <option value="">All</option>
              {Object.entries(f.options).map(([value, o]) => <option key={value} value={value}>{o.label}</option>)}
            </select>
          </div>
        ))}
        {filtering && <button className="btn btn-ghost" onClick={clear}>Clear filters</button>}
      </div>

      {error && <ErrorState message={error} onRetry={reload} />}
      {loading && !data && <TableSkeleton />}
      {data && visible.length === 0 && !error && (
        data.length === 0 ? (
          <EmptyState title="No invoices yet" action={<button className="btn btn-primary" onClick={openUpload}>Upload invoice</button>}>
            Upload a PDF or image to get started.
          </EmptyState>
        ) : (
          <EmptyState title="No invoices match" action={<button className="btn" onClick={clear}>Clear filters</button>}>
            Try a different search or filter.
          </EmptyState>
        )
      )}
      {visible.length > 0 && <InvoiceTable invoices={visible} sort={sort} onSort={onSort} />}
    </>
  )
}
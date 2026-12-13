import { useMemo } from 'react'
import InvoiceTable from '../components/InvoiceTable'
import Link from '../components/Link'
import PageHeader from '../components/PageHeader'
import { EmptyState, ErrorState, Skeleton } from '../components/States'
import { useApp } from '../hooks/useApp'
import { useInvoices } from '../hooks/useInvoices'

export default function Dashboard() {
  const { openUpload } = useApp()
  const { data, error, loading, reload } = useInvoices()

  const { stats, recent } = useMemo(() => {
    const list = data ?? []
    const count = (fn) => list.filter(fn).length
    return {
      stats: [
        { label: 'Total invoices', value: list.length, to: '/invoices' },
        { label: 'Uploaded, not extracted', value: count((i) => i.extractionStatus === 'UPLOADED'), to: '/invoices?extraction=UPLOADED' },
        { label: 'Extraction completed', value: count((i) => i.extractionStatus === 'COMPLETED'), to: '/invoices?extraction=COMPLETED' },
        { label: 'Extraction failed', value: count((i) => i.extractionStatus === 'FAILED'), to: '/invoices?extraction=FAILED', tone: 'danger' },
        { label: 'Pending review', value: count((i) => i.extractionStatus === 'COMPLETED' && i.reviewStatus === 'PENDING'), to: '/invoices?review=PENDING&extraction=COMPLETED' },
        { label: 'Needs attention', value: count((i) => i.reviewStatus === 'NEEDS_ATTENTION'), to: '/invoices?review=NEEDS_ATTENTION', tone: 'warn' },
        { label: 'Possible duplicates', value: count((i) => i.duplicateStatus === 'POSSIBLE_DUPLICATE' || i.duplicateStatus === 'CONFIRMED_DUPLICATE'), to: '/invoices?duplicate=POSSIBLE_DUPLICATE', tone: 'warn' },
      ],
      recent: [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5),
    }
  }, [data])

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Where invoices stand right now. Figures come straight from the invoice list."
        actions={<button className="btn btn-primary" onClick={openUpload}>Upload invoice</button>}
      />

      {error && <ErrorState message={error} onRetry={reload} />}

      {loading && !data ? (
        <Skeleton lines={4} height={48} />
      ) : data && (
        <>
          <div className="stats">
            {stats.map((s) => (
              <Link key={s.label} to={s.to} className={`stat ${s.tone && s.value > 0 ? `stat-${s.tone}` : ''}`}>
                <span className="stat-value mono">{s.value}</span>
                <span className="stat-label">{s.label}</span>
              </Link>
            ))}
          </div>

          <div className="section-head">
            <h2>Recently uploaded</h2>
            <Link to="/invoices">View all</Link>
          </div>
          {recent.length === 0 ? (
            <EmptyState
              title="No invoices yet"
              action={<button className="btn btn-primary" onClick={openUpload}>Upload your first invoice</button>}
            >
              Uploaded invoices will appear here.
            </EmptyState>
          ) : (
            <InvoiceTable invoices={recent} compact />
          )}
          <p className="soft small">
            “Completed” extraction means the AI finished reading the file. It does not mean the invoice is correct,
            approved or paid.
          </p>
        </>
      )}
    </>
  )
}
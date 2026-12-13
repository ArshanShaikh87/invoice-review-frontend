import { useEffect, useState } from 'react'
import { invoiceService } from '../services/invoiceService'
import { formatDate, formatMoney } from '../utils/format'
import { isDuplicateFlagged } from '../utils/status'
import Link from './Link'
import StatusBadge from './StatusBadge'
import { Notice } from './States'

function MatchedInvoice({ id }) {
  const [state, setState] = useState({ invoice: null, error: '' })

  useEffect(() => {
    let cancelled = false
    invoiceService
      .get(id)
      .then((invoice) => !cancelled && setState({ invoice, error: '' }))
      .catch((e) => !cancelled && setState({ invoice: null, error: e.message }))
    return () => {
      cancelled = true
    }
  }, [id])

  if (state.error) return <p className="soft small">Matched invoice could not be loaded: {state.error}</p>
  if (!state.invoice) return <p className="soft small" role="status">Loading matched invoice…</p>
  const m = state.invoice
  return (
    <dl className="meta">
      <dt>Matched invoice</dt>
      <dd>
        <Link to={`/invoices/${m.id}`}>
          <span className="mono">{m.invoiceNumber || m.originalFileName}</span>
        </Link>
      </dd>
      <dt>Vendor</dt>
      <dd>{m.vendorName || '—'}</dd>
      <dt>Invoice date</dt>
      <dd>{formatDate(m.invoiceDate)}</dd>
      <dt>Total</dt>
      <dd className="mono">{formatMoney(m.totalAmount, m.currencyCode)}</dd>
      <dt>Review status</dt>
      <dd><StatusBadge kind="review" value={m.reviewStatus} /></dd>
    </dl>
  )
}

export default function DuplicatePanel({ invoice }) {
  const flagged = isDuplicateFlagged(invoice.duplicateStatus)
  const confirmed = invoice.duplicateStatus === 'CONFIRMED_DUPLICATE'
  return (
    <section className="card" aria-labelledby="dup-title">
      <div className="card-head">
        <h2 id="dup-title">Duplicate detection</h2>
        <StatusBadge kind="duplicate" value={invoice.duplicateStatus} />
      </div>

      {confirmed && (
        <Notice tone="danger" title="Confirmed duplicate.">
          This invoice is recorded as a confirmed duplicate of another invoice.
        </Notice>
      )}
      {invoice.duplicateStatus === 'POSSIBLE_DUPLICATE' && (
        <Notice tone="warn" title="Possible duplicate.">
          Another invoice has the same vendor and invoice number. This is not confirmed. Compare both invoices before
          doing anything else. Nothing has been rejected or deleted.
        </Notice>
      )}
      {invoice.duplicateStatus === 'CLEAR' && (
        <Notice tone="ok">No earlier invoice with the same vendor and invoice number was found.</Notice>
      )}
      {invoice.duplicateStatus === 'NOT_CHECKED' && (
        <p className="soft">
          Duplicates are checked during extraction, or again after the vendor or invoice number is corrected.
        </p>
      )}
      {flagged && invoice.matchedInvoiceId && <MatchedInvoice id={invoice.matchedInvoiceId} />}
    </section>
  )
}
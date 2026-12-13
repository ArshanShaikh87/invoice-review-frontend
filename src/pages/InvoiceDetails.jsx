import { useCallback, useRef, useState } from 'react'
import CorrectionHistory from '../components/CorrectionHistory'
import DocumentPanel from '../components/DocumentPanel'
import DuplicatePanel from '../components/DuplicatePanel'
import ExtractionPanel from '../components/ExtractionPanel'
import InvoiceSummary from '../components/InvoiceSummary'
import LineItems from '../components/LineItems'
import Link from '../components/Link'
import PageHeader from '../components/PageHeader'
import ReviewHistory from '../components/ReviewHistory'
import ReviewPanel from '../components/ReviewPanel'
import StatusBadge from '../components/StatusBadge'
import { ErrorState, Notice, Skeleton } from '../components/States'
import { useApp } from '../hooks/useApp'
import { useInvoiceDetail } from '../hooks/useInvoiceDetail'
import { invoiceService } from '../services/invoiceService'

export default function InvoiceDetails({ id }) {
  const { invalidate } = useApp()
  const { invoice, corrections, reviews, loading, error, retry, refresh } = useInvoiceDetail(id)
  const [flash, setFlash] = useState('')
  const timer = useRef(null)

  const showFlash = useCallback((message) => {
    setFlash(message)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setFlash(''), 6000)
  }, [])

  // Returns the save handler for one field. Throws on failure so the field can show the error.
  const onCorrect = (fieldName, lineItemId = null) => async (newValue) => {
    await invoiceService.recordCorrection(id, { lineItemId, fieldName, newValue })
    await refresh()
    invalidate()
    showFlash('Correction saved. The original value is kept in the correction history.')
  }

  const back = <Link to="/invoices">← All invoices</Link>

  if (loading && !invoice) {
    return (<>{back}<Skeleton lines={5} height={28} /></>)
  }
  if (error && !invoice) {
    return (<>{back}<ErrorState message={error} onRetry={retry} /></>)
  }

  const extracted = invoice.extractionStatus === 'COMPLETED'

  return (
    <>
      {back}
      <PageHeader
        title={invoice.invoiceNumber || invoice.originalFileName || 'Invoice'}
        subtitle={invoice.vendorName || 'Vendor not extracted yet'}
        actions={
          <div className="badges">
            <StatusBadge kind="extraction" value={invoice.extractionStatus} />
            <StatusBadge kind="review" value={invoice.reviewStatus} />
            <StatusBadge kind="duplicate" value={invoice.duplicateStatus} />
          </div>
        }
      />

      <div aria-live="polite">
        {flash && <Notice tone="ok">{flash}</Notice>}
      </div>
      {error && <ErrorState message={error} />}

      <div className="detail-layout">
        <div className="stack">
          <ExtractionPanel key={invoice.extractionStatus} invoice={invoice} refresh={refresh} invalidate={invalidate} />
          {extracted && <InvoiceSummary invoice={invoice} onCorrect={onCorrect} />}
          {extracted && <LineItems invoice={invoice} onCorrect={onCorrect} />}
          {extracted && (
            <section className="card" aria-labelledby="corr-title">
              <h2 id="corr-title">Correction history</h2>
              <CorrectionHistory corrections={corrections} />
            </section>
          )}
        </div>
        <div className="stack">
          <DocumentPanel invoice={invoice} />
          <DuplicatePanel invoice={invoice} />
          <ReviewPanel invoice={invoice} refresh={refresh} invalidate={invalidate} onDone={showFlash} />
          <section className="card" aria-labelledby="revhist-title">
            <h2 id="revhist-title">Review history</h2>
            <ReviewHistory reviews={reviews} />
          </section>
        </div>
      </div>
    </>
  )
}
import { useState } from 'react'
import { useReview } from '../hooks/useInvoiceActions'
import ConfirmDialog from './ConfirmDialog'
import StatusBadge from './StatusBadge'
import { Notice } from './States'

export default function ReviewPanel({ invoice, refresh, invalidate, onDone }) {
  const { submit, submitting, error } = useReview(invoice.id, refresh, invalidate)
  const [reviewerLabel, setReviewerLabel] = useState('')
  const [reviewNotes, setReviewNotes] = useState('')
  const [confirming, setConfirming] = useState(false)

  const ready = invoice.extractionStatus === 'COMPLETED'
  const alreadyReviewed = invoice.reviewStatus === 'REVIEWED'

  const confirm = async () => {
    const ok = await submit({
      reviewerLabel: reviewerLabel.trim() || null,
      reviewNotes: reviewNotes.trim() || null,
    })
    if (ok) {
      setConfirming(false)
      setReviewNotes('')
      onDone('Review saved. This only records that a person checked the invoice. It is not a payment approval.')
    }
  }

  return (
    <section className="card" aria-labelledby="review-title">
      <div className="card-head">
        <h2 id="review-title">Review</h2>
        <StatusBadge kind="review" value={invoice.reviewStatus} />
      </div>

      <Notice tone="info">
        Marking an invoice as reviewed records a human check only. It does not approve or pay the invoice.
      </Notice>

      {!ready && <p className="soft">Extract the invoice before reviewing it.</p>}

      <div className="grid">
        <div className="field">
          <label className="field-label" htmlFor="reviewer">Reviewer name (optional)</label>
          <input id="reviewer" value={reviewerLabel} maxLength={150} disabled={!ready}
            onChange={(e) => setReviewerLabel(e.target.value)} />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="notes">Review notes (optional)</label>
          <textarea id="notes" rows={3} value={reviewNotes} disabled={!ready}
            onChange={(e) => setReviewNotes(e.target.value)} />
        </div>
      </div>

      {error && <Notice tone="danger" title="Could not save review.">{error}</Notice>}

      <div className="row">
        <button className="btn btn-primary" disabled={!ready || submitting} onClick={() => setConfirming(true)}>
          {alreadyReviewed ? 'Add another review' : 'Mark as reviewed'}
        </button>
      </div>

      <ConfirmDialog
        open={confirming}
        title="Mark this invoice as reviewed?"
        confirmLabel="Yes, mark as reviewed"
        busy={submitting}
        onConfirm={confirm}
        onCancel={() => setConfirming(false)}
      >
        <p>
          You are confirming that you checked the extracted details of{' '}
          <span className="mono">{invoice.invoiceNumber || invoice.originalFileName}</span>.
        </p>
        <p className="soft">This does not approve the invoice and does not trigger any payment.</p>
      </ConfirmDialog>
    </section>
  )
}
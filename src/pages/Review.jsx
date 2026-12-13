import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'
import EditableField from '../components/EditableField'
import StatusBadge from '../components/StatusBadge'
import { FIELD_LABELS, formatDate, formatDateTime, formatMoney } from '../format'

const isEmpty = (v) => v === null || v === undefined || String(v).trim() === ''

export default function Review({ id }) {
  const [invoice, setInvoice] = useState(null)
  const [corrections, setCorrections] = useState([])
  const [reviews, setReviews] = useState([])
  const [error, setError] = useState('')
  const [extracting, setExtracting] = useState(false)
  const [reviewer, setReviewer] = useState('')
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')

  const load = useCallback(async () => {
    try {
      const [inv, cor, rev] = await Promise.all([
        api.getInvoice(id),
        api.getCorrections(id),
        api.getReviews(id),
      ])
      setInvoice(inv)
      setCorrections(cor)
      setReviews(rev)
      setError('')
    } catch (e) {
      setError(e.message)
    }
  }, [id])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load()
  }, [load])

  if (error && !invoice) {
    return (
      <>
        <div className="alert alert-error" role="alert">{error}</div>
        <a href="#/history">← Back to history</a>
      </>
    )
  }
  if (!invoice) return <p role="status">Loading invoice…</p>

  const saveField = (fieldName, lineItemId = null) => async (newValue) => {
    await api.recordCorrection(id, { lineItemId, fieldName, newValue })
    await load()
  }

  const runExtraction = async () => {
    setExtracting(true)
    setMessage('')
    try {
      await api.extractInvoice(id)
      await load()
    } catch (e) {
      setError(e.message)
    } finally {
      setExtracting(false)
    }
  }

  const submitReview = async () => {
    setSubmitting(true)
    setMessage('')
    setError('')
    try {
      await api.markReviewed(id, { reviewerLabel: reviewer.trim() || null, reviewNotes: notes.trim() || null })
      setNotes('')
      setMessage('Review saved. This records your decision only; no payment or approval is made by this tool.')
      await load()
    } catch (e) {
      setError(e.message)
    } finally {
      setSubmitting(false)
    }
  }

  const extracted = invoice.extractionStatus === 'COMPLETED'
  const validationErrors = Array.isArray(invoice.extractedData?.validationErrors)
    ? invoice.extractedData.validationErrors
    : []
  const isDuplicate = ['POSSIBLE_DUPLICATE', 'CONFIRMED_DUPLICATE'].includes(invoice.duplicateStatus)
  const cur = invoice.currencyCode

  const text = (name, opts = {}) => (
    <EditableField
      label={FIELD_LABELS[name]}
      value={invoice[name]}
      missing={extracted && isEmpty(invoice[name])}
      onSave={saveField(name)}
      {...opts}
    />
  )
  const money = (name) =>
    text(name, { type: 'number', display: formatMoney(invoice[name], cur) })

  return (
    <>
      <a href="#/history">← Back to history</a>
      <div className="page-head">
        <h1>{invoice.invoiceNumber ? `Invoice ${invoice.invoiceNumber}` : invoice.originalFileName}</h1>
        <StatusBadge invoice={invoice} />
      </div>
      <p className="muted">File: {invoice.originalFileName} · Uploaded {formatDateTime(invoice.createdAt)}</p>

      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {message && <div className="alert alert-success" role="status">{message}</div>}

      {(invoice.extractionStatus === 'UPLOADED' || invoice.extractionStatus === 'FAILED') && (
        <div className={`alert ${invoice.extractionStatus === 'FAILED' ? 'alert-error' : 'alert-warn'}`} role="alert">
          <strong>
            {invoice.extractionStatus === 'FAILED' ? '✕ Processing failed.' : 'This invoice has not been extracted yet.'}
          </strong>
          {invoice.extractionError && <div>{invoice.extractionError}</div>}
          <div className="row">
            <button className="btn btn-primary btn-sm" onClick={runExtraction} disabled={extracting}>
              {extracting ? 'Extracting…' : invoice.extractionStatus === 'FAILED' ? 'Retry extraction' : 'Run extraction'}
            </button>
          </div>
        </div>
      )}
      {invoice.extractionStatus === 'PROCESSING' && (
        <div className="alert alert-info" role="status">
          Extraction is in progress. <button className="btn btn-link" onClick={load}>Refresh</button>
        </div>
      )}

      {isDuplicate && (
        <div className="alert alert-warn" role="alert">
          <strong>⚠ Possible duplicate.</strong> This invoice has the same vendor and invoice number as one already processed.
          {invoice.matchedInvoiceId && (
            <> <a href={`#/invoices/${invoice.matchedInvoiceId}`}>View the matching invoice</a>.</>
          )}{' '}
          Please check before continuing.
        </div>
      )}

      {extracted && (
        <section className="card">
          <h2>Validation results</h2>
          {validationErrors.length === 0 ? (
            <p>✓ No validation issues were found at extraction time.</p>
          ) : (
            <ul className="issues">
              {validationErrors.map((v, i) => <li key={i}>⚠ {v}</li>)}
            </ul>
          )}
          <p className="muted small">
            These checks ran when the invoice was extracted. They are not re-run after you correct a value, so check totals yourself after editing.
          </p>
        </section>
      )}

      {extracted && (
        <>
          <section className="card">
            <h2>Vendor</h2>
            <div className="grid">
              {text('vendorName')}
              {text('vendorTaxId')}
              {text('vendorAddress', { multiline: true })}
            </div>
          </section>

          <section className="card">
            <h2>Invoice details</h2>
            <div className="grid">
              {text('invoiceNumber')}
              {text('poNumber')}
              {text('invoiceDate', { type: 'date', display: formatDate(invoice.invoiceDate) })}
              {text('dueDate', { type: 'date', display: formatDate(invoice.dueDate) })}
              {text('currencyCode')}
            </div>
          </section>

          <section className="card">
            <h2>Line items</h2>
            {invoice.lineItems.length === 0 ? (
              <p className="muted">No line items were extracted.</p>
            ) : (
              invoice.lineItems.map((li) => (
                <div className="line-item" key={li.id}>
                  <h3>Line {li.lineNumber ?? '—'}</h3>
                  <div className="grid">
                    {['description', 'quantity', 'unitPrice', 'taxRate', 'taxAmount', 'lineTotal'].map((f) => (
                      <EditableField
                        key={f}
                        label={FIELD_LABELS[f]}
                        value={li[f]}
                        type={f === 'description' ? 'text' : 'number'}
                        multiline={f === 'description'}
                        display={['unitPrice', 'taxAmount', 'lineTotal'].includes(f) ? formatMoney(li[f], cur) : undefined}
                        missing={f === 'description' && isEmpty(li[f])}
                        onSave={saveField(f, li.id)}
                      />
                    ))}
                  </div>
                </div>
              ))
            )}
          </section>

          <section className="card">
            <h2>Totals</h2>
            <div className="grid">
              {money('subtotal')}
              {money('taxTotal')}
              {money('totalAmount')}
            </div>
          </section>

          <section className="card">
            <h2>Save review</h2>
            <p className="muted small">
              Saving a review records that a person has checked this invoice. It does not approve or pay it.
            </p>
            <div className="grid">
              <div>
                <label htmlFor="reviewer">Your name (optional)</label>
                <input id="reviewer" value={reviewer} maxLength={150} onChange={(e) => setReviewer(e.target.value)} />
              </div>
              <div>
                <label htmlFor="notes">Review notes (optional)</label>
                <textarea id="notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
            </div>
            <button className="btn btn-primary" onClick={submitReview} disabled={submitting}>
              {submitting ? 'Saving…' : invoice.reviewStatus === 'REVIEWED' ? 'Save another review note' : 'Mark as reviewed'}
            </button>
          </section>

          <section className="card">
            <h2>Corrections history</h2>
            {corrections.length === 0 ? (
              <p className="muted">No values have been corrected. Original extracted values are unchanged.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr><th>Field</th><th>Original value</th><th>Corrected value</th><th>When</th></tr>
                  </thead>
                  <tbody>
                    {corrections.map((c) => (
                      <tr key={c.id}>
                        <td>{FIELD_LABELS[c.fieldName] || c.fieldName}{c.lineItemId && ' (line item)'}</td>
                        <td>{c.oldValue ?? '—'}</td>
                        <td>{c.newValue}</td>
                        <td>{formatDateTime(c.correctedAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="card">
            <h2>Review history</h2>
            {reviews.length === 0 ? (
              <p className="muted">This invoice has not been reviewed yet.</p>
            ) : (
              <ul className="history">
                {reviews.map((r) => (
                  <li key={r.id}>
                    <strong>{r.reviewerLabel || 'Unnamed reviewer'}</strong> · {formatDateTime(r.reviewedAt)}
                    {r.reviewNotes && <div>{r.reviewNotes}</div>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </>
  )
}

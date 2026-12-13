import { useExtraction } from '../hooks/useInvoiceActions'
import StatusBadge from './StatusBadge'
import { Notice } from './States'

export default function ExtractionPanel({ invoice, refresh, invalidate }) {
  const { extract, running, error, aiDisabled } = useExtraction(invoice.id, refresh, invalidate)
  const canExtract = invoice.extractionStatus === 'UPLOADED' || invoice.extractionStatus === 'FAILED'
  const validationErrors = Array.isArray(invoice.extractedData?.validationErrors)
    ? invoice.extractedData.validationErrors
    : []
  const completed = invoice.extractionStatus === 'COMPLETED'

  return (
    <section className="card" aria-labelledby="extraction-title">
      <div className="card-head">
        <h2 id="extraction-title">Extraction</h2>
        <StatusBadge kind="extraction" value={invoice.extractionStatus} />
      </div>

      <p className="soft">
        AI extraction only reads the document. It is not an approval, and every value still needs a human check.
      </p>

      {invoice.extractionStatus === 'FAILED' && (
        <Notice tone="danger" title="Extraction failed.">
          {invoice.extractionError || 'No error detail was returned.'}
        </Notice>
      )}
      {invoice.extractionStatus === 'PROCESSING' && (
        <Notice tone="info" title="Extraction in progress.">
          Reload this page in a moment to see the result.
        </Notice>
      )}
      {aiDisabled && (
        <Notice tone="info" title="Extraction is switched off.">
          The server replied: “{aiDisabled}” The invoice has not been changed. An administrator needs to enable AI
          processing on the backend before extraction can run.
        </Notice>
      )}
      {error && (
        <Notice tone="danger" title="Could not extract.">
          {error}
        </Notice>
      )}

      {canExtract && (
        <div className="row">
          <button className="btn btn-primary" onClick={extract} disabled={running}>
            {running ? 'Extracting…' : 'Extract Invoice'}
          </button>
          {running && <span className="soft small" role="status">Reading the document, this can take a while…</span>}
        </div>
      )}

      {completed && (
        <div className="group">
          <h3>Validation results</h3>
          {validationErrors.length === 0 ? (
            <Notice tone="ok">No validation errors were reported at extraction time.</Notice>
          ) : (
            <Notice tone="warn" title={`${validationErrors.length} validation ${validationErrors.length === 1 ? 'issue needs' : 'issues need'} human attention.`}>
              <ul className="issue-list">
                {validationErrors.map((message, i) => (
                  <li key={i}>{message}</li>
                ))}
              </ul>
            </Notice>
          )}
          <p className="soft small">
            Validation runs when the invoice is extracted and is not repeated after corrections, so re-check totals
            yourself after editing.
          </p>

          {invoice.extractedData && (
            <details className="raw">
              <summary>Extracted structured data (original AI output)</summary>
              <pre className="mono">{JSON.stringify(invoice.extractedData, null, 2)}</pre>
            </details>
          )}
        </div>
      )}
    </section>
  )
}
export default function DocumentPanel({ invoice }) {
  return (
    <section className="card" aria-labelledby="doc-title">
      <h2 id="doc-title">Uploaded document</h2>
      <dl className="meta">
        <dt>Original filename</dt>
        <dd className="mono">{invoice.originalFileName || '—'}</dd>
        <dt>Invoice ID</dt>
        <dd className="mono">{invoice.id}</dd>
      </dl>
      <p className="soft small">
        A document preview is not available: the backend does not provide an endpoint for viewing the original file,
        and private storage links are never exposed to the browser. File size and type are not included in the API
        response either.
      </p>
    </section>
  )
}
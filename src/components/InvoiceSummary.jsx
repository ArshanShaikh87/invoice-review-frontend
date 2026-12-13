import { INVOICE_FIELDS } from '../utils/fields'
import EditableField from './EditableField'

// Invoice overview: vendor, invoice details and totals. Each value can be corrected.
export default function InvoiceSummary({ invoice, onCorrect }) {
  const groups = [
    ['Vendor', INVOICE_FIELDS.vendor],
    ['Invoice details', INVOICE_FIELDS.details],
    ['Totals', INVOICE_FIELDS.totals],
  ]
  return (
    <section className="card" aria-labelledby="overview-title">
      <h2 id="overview-title">Invoice overview</h2>
      {groups.map(([title, fields]) => (
        <div key={title} className="group">
          <h3>{title}</h3>
          <div className="grid">
            {fields.map((f) => (
              <EditableField
                key={f.name}
                field={f}
                value={invoice[f.name]}
                currency={invoice.currencyCode}
                onSave={onCorrect(f.name)}
              />
            ))}
          </div>
        </div>
      ))}
    </section>
  )
}
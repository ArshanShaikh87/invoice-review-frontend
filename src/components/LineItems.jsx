import { LINE_ITEM_FIELDS } from '../utils/fields'
import EditableField from './EditableField'
import { EmptyState } from './States'

export default function LineItems({ invoice, onCorrect }) {
  const items = invoice.lineItems ?? []
  return (
    <section className="card" aria-labelledby="lines-title">
      <h2 id="lines-title">Line items</h2>
      {items.length === 0 ? (
        <EmptyState title="No line items">
          {invoice.extractionStatus === 'COMPLETED'
            ? 'No line items were extracted from this invoice. This needs human attention.'
            : 'Line items appear here after extraction.'}
        </EmptyState>
      ) : (
        items.map((item, index) => (
          <div key={item.id} className="line-item">
            <h3>Line {item.lineNumber ?? index + 1}</h3>
            <div className="grid">
              {LINE_ITEM_FIELDS.map((f) => (
                <EditableField
                  key={f.name}
                  field={f}
                  value={item[f.name]}
                  currency={invoice.currencyCode}
                  onSave={onCorrect(f.name, item.id)}
                />
              ))}
            </div>
          </div>
        ))
      )}
    </section>
  )
}
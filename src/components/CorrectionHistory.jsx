import { FIELD_LABELS } from '../utils/fields'
import { formatDateTime } from '../utils/format'
import { EmptyState } from './States'

export default function CorrectionHistory({ corrections }) {
  if (corrections.length === 0) {
    return (
      <EmptyState title="No corrections yet">
        Extracted values are unchanged. Corrections you save will be listed here with the original value.
      </EmptyState>
    )
  }
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Field</th>
            <th>Old value</th>
            <th>New value</th>
            <th>Corrected at</th>
          </tr>
        </thead>
        <tbody>
          {corrections.map((c) => (
            <tr key={c.id}>
              <td>
                {FIELD_LABELS[c.fieldName] || c.fieldName}
                {c.lineItemId && <span className="soft"> (line item)</span>}
              </td>
              <td className="mono">{c.oldValue ?? '—'}</td>
              <td className="mono">{c.newValue}</td>
              <td>{formatDateTime(c.correctedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
import { formatDateTime } from '../utils/format'
import { EmptyState } from './States'

export default function ReviewHistory({ reviews }) {
  if (reviews.length === 0) {
    return <EmptyState title="Not reviewed yet">No review has been recorded for this invoice.</EmptyState>
  }
  return (
    <ul className="timeline">
      {reviews.map((r) => (
        <li key={r.id}>
          <div>
            <strong>{r.reviewerLabel || 'Unnamed reviewer'}</strong>
            <span className="soft"> · {formatDateTime(r.reviewedAt)}</span>
          </div>
          <div className="soft small">Marked as reviewed</div>
          {r.reviewNotes && <p>{r.reviewNotes}</p>}
        </li>
      ))}
    </ul>
  )
}
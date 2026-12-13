import { STATUS_MAPS } from '../utils/status'

// kind: 'extraction' | 'review' | 'duplicate'
export default function StatusBadge({ kind, value }) {
  const entry = STATUS_MAPS[kind]?.[value] ?? { label: value || 'Unknown', tone: 'neutral', icon: '?' }
  return (
    <span className={`badge badge-${entry.tone}`}>
      <span aria-hidden="true">{entry.icon}</span>
      {entry.label}
    </span>
  )
}
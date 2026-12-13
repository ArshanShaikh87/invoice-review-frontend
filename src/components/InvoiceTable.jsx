import { formatDate, formatMoney } from '../utils/format'
import { navigate } from '../utils/navigation'
import Link from './Link'
import StatusBadge from './StatusBadge'

const COLUMNS = [
  { key: 'vendorName', label: 'Vendor' },
  { key: 'invoiceNumber', label: 'Invoice no.' },
  { key: 'invoiceDate', label: 'Invoice date' },
  { key: 'dueDate', label: 'Due date' },
  { key: 'totalAmount', label: 'Total', numeric: true },
  { key: 'extractionStatus', label: 'Extraction' },
  { key: 'reviewStatus', label: 'Review' },
  { key: 'duplicateStatus', label: 'Duplicate' },
]

export default function InvoiceTable({ invoices, sort, onSort, compact = false }) {
  const columns = compact ? COLUMNS.filter((c) => !['dueDate', 'duplicateStatus'].includes(c.key)) : COLUMNS

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            {columns.map((c) => {
              const active = sort?.key === c.key
              return (
                <th
                  key={c.key}
                  className={c.numeric ? 'num' : ''}
                  aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}
                >
                  {onSort ? (
                    <button className="th-button" onClick={() => onSort(c.key)}>
                      {c.label}
                      <span aria-hidden="true">{active ? (sort.dir === 'asc' ? ' ▲' : ' ▼') : ''}</span>
                    </button>
                  ) : (
                    c.label
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {invoices.map((inv) => (
            <tr key={inv.id} className="row-link" onClick={() => navigate(`/invoices/${inv.id}`)}>
              <td>
                <Link to={`/invoices/${inv.id}`} onClick={(e) => e.stopPropagation()}>
                  {inv.vendorName || <span className="soft">{inv.originalFileName}</span>}
                </Link>
              </td>
              <td className="mono">{inv.invoiceNumber || '—'}</td>
              <td>{formatDate(inv.invoiceDate)}</td>
              {!compact && <td>{formatDate(inv.dueDate)}</td>}
              <td className="num mono">{formatMoney(inv.totalAmount, inv.currencyCode)}</td>
              <td><StatusBadge kind="extraction" value={inv.extractionStatus} /></td>
              <td><StatusBadge kind="review" value={inv.reviewStatus} /></td>
              {!compact && <td><StatusBadge kind="duplicate" value={inv.duplicateStatus} /></td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
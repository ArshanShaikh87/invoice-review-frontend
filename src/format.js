export const MAX_FILE_BYTES = 5 * 1024 * 1024
export const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png']

export function formatMoney(value, currency) {
  if (value === null || value === undefined) return '—'
  const num = Number(value)
  if (Number.isNaN(num)) return String(value)
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currency || 'USD',
    }).format(num)
  } catch {
    return `${currency ? currency + ' ' : ''}${num.toFixed(2)}`
  }
}

export function formatDate(value) {
  if (!value) return '—'
  const d = new Date(value.length === 10 ? `${value}T00:00:00` : value)
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString(undefined, { dateStyle: 'medium' })
}

export function formatDateTime(value) {
  if (!value) return '—'
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString()
}

// One display status per invoice, derived from the three backend statuses.
export function displayStatus(inv) {
  if (inv.extractionStatus === 'FAILED') return { key: 'failed', label: 'Processing Failed', icon: '✕' }
  if (inv.extractionStatus === 'PROCESSING') return { key: 'processing', label: 'Processing', icon: '…' }
  if (inv.extractionStatus === 'UPLOADED') return { key: 'uploaded', label: 'Not Extracted', icon: '○' }
  if (inv.reviewStatus === 'REVIEWED') return { key: 'reviewed', label: 'Reviewed', icon: '✓' }
  if (inv.duplicateStatus === 'POSSIBLE_DUPLICATE' || inv.duplicateStatus === 'CONFIRMED_DUPLICATE')
    return { key: 'duplicate', label: 'Possible Duplicate', icon: '⚠' }
  if (inv.reviewStatus === 'NEEDS_ATTENTION') return { key: 'attention', label: 'Needs Attention', icon: '!' }
  return { key: 'ready', label: 'Ready for Review', icon: '●' }
}

export const FIELD_LABELS = {
  vendorName: 'Vendor name',
  vendorAddress: 'Vendor address',
  vendorTaxId: 'Vendor tax ID',
  invoiceNumber: 'Invoice number',
  invoiceDate: 'Invoice date',
  dueDate: 'Due date',
  poNumber: 'PO number',
  currencyCode: 'Currency',
  subtotal: 'Subtotal',
  taxTotal: 'Tax total',
  totalAmount: 'Total amount',
  description: 'Description',
  quantity: 'Quantity',
  unitPrice: 'Unit price',
  taxRate: 'Tax rate',
  taxAmount: 'Tax amount',
  lineTotal: 'Line total',
}

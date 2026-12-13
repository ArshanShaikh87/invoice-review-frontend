// Fields the backend accepts through POST /api/invoices/{id}/corrections.
const isNumber = (v) => v.trim() !== '' && Number.isFinite(Number(v))

export const validators = {
  text: () => '',
  number: (v) => (isNumber(v) ? '' : 'Enter a valid number.'),
  date: (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) ? '' : 'Enter a valid date.'),
  currency: (v) => (/^[A-Za-z]{3}$/.test(v.trim()) ? '' : 'Use a 3-letter currency code, e.g. INR.'),
}

export const INVOICE_FIELDS = {
  vendor: [
    { name: 'vendorName', label: 'Vendor name', kind: 'text' },
    { name: 'vendorTaxId', label: 'Vendor tax ID', kind: 'text', mono: true },
    { name: 'vendorAddress', label: 'Vendor address', kind: 'textarea' },
  ],
  details: [
    { name: 'invoiceNumber', label: 'Invoice number', kind: 'text', mono: true },
    { name: 'poNumber', label: 'PO number', kind: 'text', mono: true },
    { name: 'invoiceDate', label: 'Invoice date', kind: 'date' },
    { name: 'dueDate', label: 'Due date', kind: 'date' },
    { name: 'currencyCode', label: 'Currency', kind: 'currency', mono: true },
  ],
  totals: [
    { name: 'subtotal', label: 'Subtotal', kind: 'number', money: true },
    { name: 'taxTotal', label: 'Tax total', kind: 'number', money: true },
    { name: 'totalAmount', label: 'Total amount', kind: 'number', money: true },
  ],
}

export const LINE_ITEM_FIELDS = [
  { name: 'description', label: 'Description', kind: 'textarea' },
  { name: 'quantity', label: 'Quantity', kind: 'number', mono: true },
  { name: 'unitPrice', label: 'Unit price', kind: 'number', money: true },
  { name: 'taxRate', label: 'Tax rate', kind: 'number', mono: true },
  { name: 'taxAmount', label: 'Tax amount', kind: 'number', money: true },
  { name: 'lineTotal', label: 'Line total', kind: 'number', money: true },
]

export const FIELD_LABELS = Object.fromEntries(
  [...Object.values(INVOICE_FIELDS).flat(), ...LINE_ITEM_FIELDS].map((f) => [f.name, f.label]),
)
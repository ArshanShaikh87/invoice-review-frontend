import { jsonBody, request } from './api'

export const invoiceService = {
  list: () => request('/api/invoices'),

  get: (id) => request(`/api/invoices/${id}`),

  // Do not set Content-Type: the browser adds the multipart boundary itself.
  upload: (file) => {
    const form = new FormData()
    form.append('file', file)
    return request('/api/invoices', { method: 'POST', body: form })
  },

  extract: (id) => request(`/api/invoices/${id}/extract`, { method: 'POST' }),

  recordCorrection: (id, { lineItemId = null, fieldName, newValue }) =>
    request(`/api/invoices/${id}/corrections`, jsonBody('POST', { lineItemId, fieldName, newValue })),

  corrections: (id) => request(`/api/invoices/${id}/corrections`),

  markReviewed: (id, { reviewerLabel, reviewNotes }) =>
    request(`/api/invoices/${id}/review`, jsonBody('POST', { reviewerLabel, reviewNotes })),

  reviews: (id) => request(`/api/invoices/${id}/reviews`),
}
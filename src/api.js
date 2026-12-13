const BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/$/, '')

async function request(path, options = {}) {
  let res
  try {
    res = await fetch(`${BASE}${path}`, options)
  } catch {
    throw new Error('Cannot reach the server. Check that the backend is running and CORS is enabled.')
  }
  if (!res.ok) {
    let message = `Request failed (${res.status})`
    try {
      const body = await res.json()
      if (body?.message) message = body.message
    } catch { /* body was not JSON */ }
    throw new Error(message)
  }
  if (res.status === 204) return null
  return res.json()
}

const json = (method, body) => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

export const api = {
  listInvoices: () => request('/api/invoices'),
  getInvoice: (id) => request(`/api/invoices/${id}`),
  uploadInvoice: (file) => {
    const form = new FormData()
    form.append('file', file)
    return request('/api/invoices', { method: 'POST', body: form })
  },
  extractInvoice: (id) => request(`/api/invoices/${id}/extract`, { method: 'POST' }),
  recordCorrection: (id, { lineItemId = null, fieldName, newValue }) =>
    request(`/api/invoices/${id}/corrections`, json('POST', { lineItemId, fieldName, newValue })),
  getCorrections: (id) => request(`/api/invoices/${id}/corrections`),
  markReviewed: (id, { reviewerLabel, reviewNotes }) =>
    request(`/api/invoices/${id}/review`, json('POST', { reviewerLabel, reviewNotes })),
  getReviews: (id) => request(`/api/invoices/${id}/reviews`),
}

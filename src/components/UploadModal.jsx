import { useRef, useState } from 'react'
import { useApp } from '../hooks/useApp'
import { invoiceService } from '../services/invoiceService'
import { formatBytes } from '../utils/format'
import { navigate } from '../utils/navigation'
import Link from './Link'
import Modal from './Modal'
import { Notice } from './States'

const MAX_BYTES = 5 * 1024 * 1024
const ALLOWED = ['application/pdf', 'image/jpeg', 'image/png']

export default function UploadModal({ open, onClose }) {
  const [busy, setBusy] = useState(false)
  return (
    <Modal open={open} onClose={onClose} title="Upload invoice" locked={busy}>
      <UploadForm onClose={onClose} onBusyChange={setBusy} />
    </Modal>
  )
}

function UploadForm({ onClose, onBusyChange }) {
  const { invalidate } = useApp()
  const inputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)
  const [created, setCreated] = useState(null)

  const choose = (candidate) => {
    setError(null)
    setCreated(null)
    if (!candidate) return
    if (!ALLOWED.includes(candidate.type)) {
      setFile(null)
      setError({ title: 'Unsupported file type.', message: 'Choose a PDF, JPEG or PNG file.' })
      return
    }
    if (candidate.size > MAX_BYTES) {
      setFile(null)
      setError({
        title: 'File is too large.',
        message: `${formatBytes(candidate.size)} is over the 5 MB limit.`,
      })
      return
    }
    setFile(candidate)
  }

  const upload = async () => {
    if (!file || uploading) return
    setUploading(true)
    onBusyChange(true)
    setError(null)
    try {
      const result = await invoiceService.upload(file)
      setCreated(result)
      setFile(null)
      invalidate()
    } catch (e) {
      setError({
        title: e.status === 409 ? 'Duplicate file.' : 'Upload failed.',
        message: e.message,
      })
    } finally {
      setUploading(false)
      onBusyChange(false)
    }
  }

  if (created) {
    return (
      <div className="stack">
        <Notice tone="ok" title="Invoice uploaded.">
          <span className="mono">{created.originalFileName}</span> is saved. It has not been read by AI yet. Open it
          to run extraction.
        </Notice>
        <div className="row row-end">
          <button className="btn" onClick={() => setCreated(null)}>
            Upload another
          </button>
          <button
            className="btn btn-primary"
            onClick={() => {
              onClose()
              navigate(`/invoices/${created.id}`)
            }}
          >
            Open invoice
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="stack">
      <div
        className={`dropzone ${dragging ? 'dropzone-active' : ''}`}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          if (!uploading) choose(e.dataTransfer.files?.[0])
        }}
      >
        <p>
          <strong>Drag and drop an invoice here</strong>
        </p>
        <button className="btn" onClick={() => inputRef.current?.click()} disabled={uploading}>
          Choose file
        </button>
        <input
          ref={inputRef}
          type="file"
          hidden
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          aria-label="Invoice file"
          onChange={(e) => {
            choose(e.target.files?.[0])
            e.target.value = ''
          }}
        />
        <p className="soft small">PDF, JPEG or PNG · up to 5 MB</p>
      </div>

      {file && (
        <div className="file-row">
          <div>
            <div className="mono">{file.name}</div>
            <div className="soft small">{formatBytes(file.size)}</div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => setFile(null)} disabled={uploading}>
            Remove
          </button>
        </div>
      )}

      {uploading && (
        <div role="status">
          <div className="progress" aria-hidden="true">
            <div className="progress-bar" />
          </div>
          <p className="soft small">Uploading…</p>
        </div>
      )}

      {error && (
        <Notice tone="danger" title={error.title}>
          {error.message}
        </Notice>
      )}

      <div className="row row-end">
        <button className="btn" onClick={onClose} disabled={uploading}>
          Cancel
        </button>
        <button className="btn btn-primary" onClick={upload} disabled={!file || uploading}>
          {uploading ? 'Uploading…' : 'Upload'}
        </button>
      </div>
      <p className="soft small">
        Uploading only stores the file. Reading it with AI is a separate step, and nothing is approved or paid.{' '}
        <Link to="/invoices" onClick={onClose}>
          View all invoices
        </Link>
      </p>
    </div>
  )
}
import { useRef, useState } from 'react'
import { api } from '../api'
import { ALLOWED_TYPES, MAX_FILE_BYTES } from '../format'

export default function Upload() {
  const inputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [step, setStep] = useState('idle') // idle | uploading | extracting | done
  const [error, setError] = useState('')
  const [invoiceId, setInvoiceId] = useState(null)
  const [note, setNote] = useState('')

  const busy = step === 'uploading' || step === 'extracting'

  const pick = (f) => {
    setError('')
    setNote('')
    setInvoiceId(null)
    setStep('idle')
    if (!f) return
    if (!ALLOWED_TYPES.includes(f.type)) {
      setFile(null)
      setError('Unsupported file type. Please choose a PDF, JPEG or PNG file.')
      return
    }
    if (f.size > MAX_FILE_BYTES) {
      setFile(null)
      setError('File is larger than 5 MB. Please choose a smaller file.')
      return
    }
    setFile(f)
  }

  const submit = async () => {
    if (!file || busy) return
    setError('')
    setNote('')
    setStep('uploading')
    let created
    try {
      created = await api.uploadInvoice(file)
      setInvoiceId(created.id)
    } catch (e) {
      setStep('idle')
      setError(`Upload failed: ${e.message}`)
      return
    }
    setStep('extracting')
    try {
      const result = await api.extractInvoice(created.id)
      if (result.extractionStatus === 'FAILED') {
        setNote(`The file was uploaded but extraction failed: ${result.extractionError || 'unknown error'}`)
      }
      window.location.hash = `#/invoices/${created.id}`
    } catch (e) {
      setStep('done')
      setNote(`The file was uploaded, but extraction did not run: ${e.message}`)
    }
  }

  return (
    <>
      <div className="page-head"><h1>Upload invoice</h1></div>

      <div
        className={`dropzone ${dragging ? 'dropzone-active' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); pick(e.dataTransfer.files?.[0]) }}
      >
        <p><strong>Drag and drop an invoice here</strong></p>
        <p className="muted">or</p>
        <button className="btn" onClick={() => inputRef.current?.click()} disabled={busy}>Choose file</button>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          hidden
          onChange={(e) => pick(e.target.files?.[0])}
          aria-label="Invoice file"
        />
        <p className="muted small">Supported: PDF, JPEG, PNG · Maximum size: 5 MB</p>
      </div>

      {file && (
        <div className="card selected-file">
          <div>
            <strong>{file.name}</strong>
            <div className="muted small">{(file.size / 1024).toFixed(0)} KB · {file.type}</div>
          </div>
          <button className="btn btn-primary" onClick={submit} disabled={busy}>
            {step === 'uploading' ? 'Uploading…' : step === 'extracting' ? 'Extracting data…' : 'Upload and extract'}
          </button>
        </div>
      )}

      {busy && (
        <div className="alert alert-info" role="status">
          {step === 'uploading'
            ? 'Uploading the invoice…'
            : 'Reading the invoice with AI. This can take a little while, please keep this page open.'}
        </div>
      )}
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {note && (
        <div className="alert alert-warn" role="alert">
          {note} {invoiceId && <a href={`#/invoices/${invoiceId}`}>Open invoice</a>}
        </div>
      )}
    </>
  )
}

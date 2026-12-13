import Modal from './Modal'

export default function ConfirmDialog({ open, title, children, confirmLabel, busy, onConfirm, onCancel }) {
  return (
    <Modal open={open} onClose={onCancel} title={title} locked={busy}>
      <div className="stack">
        {children}
        <div className="row row-end">
          <button className="btn" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={onConfirm} disabled={busy}>
            {busy ? 'Saving…' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  )
}
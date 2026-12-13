import { useEffect, useRef } from 'react'

// Accessible modal built on the native <dialog> element (focus trap and Escape handling come for free).
export default function Modal({ open, onClose, title, locked = false, children, wide = false }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className={`dialog ${wide ? 'dialog-wide' : ''}`}
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault()
        if (!locked) onClose()
      }}
      onMouseDown={(e) => {
        if (e.target === ref.current && !locked) onClose()
      }}
    >
      <div className="dialog-body">
        <div className="dialog-head">
          <h2 id="dialog-title">{title}</h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose} disabled={locked} aria-label="Close">
            ✕
          </button>
        </div>
        {open && children}
      </div>
    </dialog>
  )
}
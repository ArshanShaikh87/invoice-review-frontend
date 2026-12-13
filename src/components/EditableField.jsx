import { useId, useState } from 'react'
import { validators } from '../utils/fields'
import { formatDate, formatMoney, isBlank } from '../utils/format'

// A read-only value with an Edit action. Saving goes through onSave(newValue),
// which calls the corrections endpoint. The backend rejects blank values.
export default function EditableField({ field, value, currency, onSave }) {
  const id = useId()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const missing = isBlank(value)
  const display = missing
    ? 'Missing'
    : field.money
      ? formatMoney(value, currency)
      : field.kind === 'date'
        ? formatDate(value)
        : String(value)

  const start = () => {
    setDraft(missing ? '' : String(value))
    setError('')
    setEditing(true)
  }

  const save = async () => {
    const trimmed = draft.trim()
    if (!trimmed) return setError('A value is required.')
    const problem = (validators[field.kind] ?? validators.text)(trimmed)
    if (problem) return setError(problem)
    if (trimmed === String(value ?? '')) return setEditing(false)

    setSaving(true)
    setError('')
    try {
      await onSave(trimmed)
      setEditing(false)
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  const common = {
    id,
    value: draft,
    disabled: saving,
    autoFocus: true,
    onChange: (e) => setDraft(e.target.value),
    onKeyDown: (e) => {
      if (e.key === 'Escape') setEditing(false)
      if (e.key === 'Enter' && field.kind !== 'textarea') save()
    },
    'aria-invalid': error ? true : undefined,
  }

  return (
    <div className={`field ${missing ? 'field-missing' : ''}`}>
      <label className="field-label" htmlFor={editing ? id : undefined}>
        {field.label}
        {missing && <span className="tag-missing"> · Missing</span>}
      </label>
      {editing ? (
        <div className="stack-sm">
          {field.kind === 'textarea' ? (
            <textarea rows={3} {...common} />
          ) : (
            <input
              type={field.kind === 'date' ? 'date' : 'text'}
              inputMode={field.kind === 'number' ? 'decimal' : undefined}
              className={field.mono ? 'mono' : ''}
              {...common}
            />
          )}
          <div className="row">
            <button className="btn btn-primary btn-sm" onClick={save} disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button className="btn btn-sm" onClick={() => setEditing(false)} disabled={saving}>
              Cancel
            </button>
          </div>
          {error && (
            <p className="error-text" role="alert">
              {error}
            </p>
          )}
        </div>
      ) : (
        <div className="field-view">
          <span className={`field-value ${field.mono ? 'mono' : ''} ${missing ? 'soft' : ''}`}>{display}</span>
          <button className="btn btn-ghost btn-sm" onClick={start} aria-label={`Edit ${field.label}`}>
            Edit
          </button>
        </div>
      )}
    </div>
  )
}
import { useState } from 'react'
import { HANDOFF_TYPES, FACILITIES, COURIERS, REJECTION_REASONS } from '../lib/constants'

export default function HandoffForm({ specimen, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    type: 'dispatched',
    facility: specimen.destinationLab || FACILITIES[0],
    actor: '',
    courier: specimen.courier || COURIERS[0],
    note: '',
    rejectionReason: REJECTION_REASONS[0],
    timestamp: new Date().toISOString().slice(0, 16),
  })
  const [error, setError] = useState('')

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.actor.trim()) {
      setError('Actor / scanned by is required.')
      return
    }
    setError('')
    onSubmit({
      ...form,
      timestamp: new Date(form.timestamp).toISOString(),
      rejectionReason: form.type === 'rejected' ? form.rejectionReason : null,
    })
  }

  return (
    <form className="panel form form--compact" onSubmit={handleSubmit}>
      <header className="panel__header">
        <h3>Scan / update handoff</h3>
        <p>Log the next custody event for {specimen.trackingId}</p>
      </header>

      <div className="form__grid">
        <label>
          Event type
          <select value={form.type} onChange={set('type')}>
            {HANDOFF_TYPES.filter((h) => h.id !== 'collected').map((h) => (
              <option key={h.id} value={h.id}>{h.label}</option>
            ))}
          </select>
        </label>
        <label>
          Timestamp
          <input type="datetime-local" value={form.timestamp} onChange={set('timestamp')} />
        </label>
        <label>
          Facility
          <select value={form.facility} onChange={set('facility')}>
            {FACILITIES.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </label>
        <label>
          Scanned / logged by
          <input value={form.actor} onChange={set('actor')} placeholder="Name or badge ID" />
        </label>
        <label>
          Courier
          <select value={form.courier} onChange={set('courier')}>
            {COURIERS.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
        {form.type === 'rejected' && (
          <label>
            Rejection reason
            <select value={form.rejectionReason} onChange={set('rejectionReason')}>
              {REJECTION_REASONS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </label>
        )}
        <label className="form__span">
          Note
          <input value={form.note} onChange={set('note')} placeholder="Optional detail" />
        </label>
      </div>

      {error && <p className="form__error" role="alert">{error}</p>}

      <div className="form__actions">
        <button type="button" className="btn btn--ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn--primary">
          Record handoff
        </button>
      </div>
    </form>
  )
}

import { useState } from 'react'
import { FACILITIES, COURIERS, SAMPLE_TYPES } from '../lib/constants'

const initial = {
  patientRef: '',
  sampleType: SAMPLE_TYPES[0],
  testRequested: '',
  referringFacility: FACILITIES[0],
  destinationLab: FACILITIES[5],
  courier: COURIERS[0],
  collectorName: '',
  notes: '',
}

export default function RegisterForm({ onSubmit, onCancel }) {
  const [form, setForm] = useState(initial)
  const [error, setError] = useState('')

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.patientRef.trim() || !form.testRequested.trim() || !form.collectorName.trim()) {
      setError('Patient reference, test requested, and collector name are required.')
      return
    }
    if (form.referringFacility === form.destinationLab) {
      setError('Referring facility and destination lab should differ for a referral.')
      return
    }
    setError('')
    onSubmit(form)
  }

  return (
    <form className="panel form" onSubmit={handleSubmit}>
      <header className="panel__header">
        <h2>Register specimen</h2>
        <p>Creates a synthetic tracking ID and starts the chain of custody.</p>
      </header>

      <div className="form__grid">
        <label>
          Patient reference
          <input value={form.patientRef} onChange={set('patientRef')} placeholder="PT-12345" />
        </label>
        <label>
          Sample type
          <select value={form.sampleType} onChange={set('sampleType')}>
            {SAMPLE_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="form__span">
          Test requested
          <input
            value={form.testRequested}
            onChange={set('testRequested')}
            placeholder="e.g. GeneXpert MTB/RIF"
          />
        </label>
        <label>
          Referring facility
          <select value={form.referringFacility} onChange={set('referringFacility')}>
            {FACILITIES.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </label>
        <label>
          Destination lab
          <select value={form.destinationLab} onChange={set('destinationLab')}>
            {FACILITIES.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </label>
        <label>
          Assigned courier
          <select value={form.courier} onChange={set('courier')}>
            {COURIERS.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Collector name
          <input
            value={form.collectorName}
            onChange={set('collectorName')}
            placeholder="Name of person who collected"
          />
        </label>
        <label className="form__span">
          Notes
          <textarea
            value={form.notes}
            onChange={set('notes')}
            rows={2}
            placeholder="Priority, special handling…"
          />
        </label>
      </div>

      {error && <p className="form__error" role="alert">{error}</p>}

      <div className="form__actions">
        <button type="button" className="btn btn--ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn--primary">
          Register &amp; generate ID
        </button>
      </div>
    </form>
  )
}

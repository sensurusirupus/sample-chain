import { useEffect, useMemo, useState } from 'react'
import { FlaskConical, Plus, Search, TriangleAlert } from 'lucide-react'
import {
  loadSpecimens,
  saveSpecimens,
  createSpecimen,
  addHandoff,
  findByTrackingId,
} from './lib/storage'
import SpecimenCard from './components/SpecimenCard'
import SpecimenDetail from './components/SpecimenDetail'
import RegisterForm from './components/RegisterForm'
import './App.css'

export default function App() {
  const [specimens, setSpecimens] = useState(() => loadSpecimens())
  const [view, setView] = useState('home') // home | register | detail
  const [selectedId, setSelectedId] = useState(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all') // all | delayed | active | closed
  const [toast, setToast] = useState(null)

  useEffect(() => {
    saveSpecimens(specimens)
  }, [specimens])

  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(t)
  }, [toast])

  const selected = specimens.find((s) => s.trackingId === selectedId)

  const filtered = useMemo(() => {
    let list = findByTrackingId(specimens, query)
    if (filter === 'delayed') list = list.filter((s) => s.isDelayed)
    if (filter === 'active') {
      list = list.filter((s) => !['result_returned', 'rejected', 'lost'].includes(s.status))
    }
    if (filter === 'closed') {
      list = list.filter((s) => ['result_returned', 'rejected', 'lost'].includes(s.status))
    }
    return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }, [specimens, query, filter])

  const delayedCount = specimens.filter((s) => s.isDelayed).length
  const inTransit = specimens.filter((s) => s.status === 'in_transit').length

  const openDetail = (id) => {
    setSelectedId(id)
    setView('detail')
  }

  const handleRegister = (form) => {
    const specimen = createSpecimen(form)
    setSpecimens((prev) => [specimen, ...prev])
    setToast(`Registered ${specimen.trackingId}`)
    openDetail(specimen.trackingId)
  }

  const handleHandoff = (trackingId, handoff) => {
    setSpecimens((prev) =>
      prev.map((s) => (s.trackingId === trackingId ? addHandoff(s, handoff) : s))
    )
    setToast(`Handoff recorded for ${trackingId}`)
  }

  return (
    <div className="app">
      <div className="atmosphere" aria-hidden>
        <div className="atmosphere__glow" />
        <div className="atmosphere__grid" />
        <svg className="atmosphere__path" viewBox="0 0 800 400" preserveAspectRatio="none">
          <path
            d="M40 280 C160 260, 200 120, 320 140 S480 220, 560 160 S700 80, 760 100"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="6 8"
          />
          <circle cx="40" cy="280" r="5" />
          <circle cx="320" cy="140" r="5" />
          <circle cx="560" cy="160" r="5" />
          <circle cx="760" cy="100" r="5" />
        </svg>
      </div>

      <header className="topbar">
        <button type="button" className="brand" onClick={() => setView('home')}>
          <span className="brand__mark">
            <FlaskConical size={18} />
          </span>
          <span className="brand__text">SampleChain</span>
        </button>
        {view === 'home' && (
          <button type="button" className="btn btn--primary" onClick={() => setView('register')}>
            <Plus size={16} /> Register specimen
          </button>
        )}
      </header>

      <main className="main">
        {view === 'home' && (
          <>
            <section className="hero">
              <h1 className="hero__brand">SampleChain</h1>
              <p className="hero__lede">
                Track medical specimens from collection through courier handoff to laboratory
                result — so referring facilities always know what happened.
              </p>
              <div className="hero__cta">
                <button
                  type="button"
                  className="btn btn--primary btn--lg"
                  onClick={() => setView('register')}
                >
                  <Plus size={18} /> Register specimen
                </button>
                <div className="search">
                  <Search size={16} aria-hidden />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Scan or search tracking ID…"
                    aria-label="Search tracking ID"
                  />
                </div>
              </div>
            </section>

            <section className="stats" aria-label="Snapshot">
              <div className="stat">
                <span className="stat__value">{specimens.length}</span>
                <span className="stat__label">Specimens</span>
              </div>
              <div className="stat">
                <span className="stat__value">{inTransit}</span>
                <span className="stat__label">In transit</span>
              </div>
              <div className={`stat ${delayedCount ? 'stat--alert' : ''}`}>
                <span className="stat__value">
                  {delayedCount > 0 && <TriangleAlert size={16} />}
                  {delayedCount}
                </span>
                <span className="stat__label">Delayed</span>
              </div>
            </section>

            <section className="list-section">
              <div className="list-section__head">
                <h2>Custody board</h2>
                <div className="filters" role="tablist">
                  {[
                    ['all', 'All'],
                    ['active', 'Active'],
                    ['delayed', 'Delayed'],
                    ['closed', 'Closed'],
                  ].map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={filter === id}
                      className={`chip ${filter === id ? 'chip--active' : ''}`}
                      onClick={() => setFilter(id)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {filtered.length === 0 ? (
                <p className="empty">No specimens match this view. Register one to start the chain.</p>
              ) : (
                <div className="specimen-grid">
                  {filtered.map((s) => (
                    <SpecimenCard key={s.trackingId} specimen={s} onSelect={openDetail} />
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {view === 'register' && (
          <RegisterForm onSubmit={handleRegister} onCancel={() => setView('home')} />
        )}

        {view === 'detail' && selected && (
          <SpecimenDetail
            specimen={selected}
            onBack={() => setView('home')}
            onHandoff={handleHandoff}
          />
        )}
      </main>

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  )
}

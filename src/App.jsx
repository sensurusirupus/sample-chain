import { useEffect, useMemo, useState } from 'react'
import {
  Archive,
  ArrowRight,
  FlaskConical,
  LayoutGrid,
  Plus,
  Search,
  TriangleAlert,
} from 'lucide-react'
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
import AtlassianLogo from './components/AtlassianLogo'
import './App.css'

const NAV = [
  { id: 'all', label: 'Custody board', icon: LayoutGrid },
  { id: 'active', label: 'Active chain', icon: ArrowRight },
  { id: 'delayed', label: 'Delay queue', icon: TriangleAlert },
  { id: 'closed', label: 'Closed', icon: Archive },
]

const PAGE_COPY = {
  all: {
    title: 'Custody board',
    lede: 'Every specimen from collection through courier handoff to laboratory result.',
  },
  active: {
    title: 'Active chain',
    lede: 'Specimens still moving between the referring facility, courier, and lab.',
  },
  delayed: {
    title: 'Delay queue',
    lede: 'Handoffs that passed the expected transit window and need a follow-up.',
  },
  closed: {
    title: 'Closed specimens',
    lede: 'Results returned, rejected, or marked lost.',
  },
}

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
  const activeCount = specimens.filter(
    (s) => !['result_returned', 'rejected', 'lost'].includes(s.status),
  ).length

  const openDetail = (id) => {
    setSelectedId(id)
    setView('detail')
  }

  const showBoard = (nextFilter) => {
    setFilter(nextFilter)
    setView('home')
  }

  const handleRegister = (form) => {
    const specimen = createSpecimen(form)
    setSpecimens((prev) => [specimen, ...prev])
    setToast(`Registered ${specimen.trackingId}`)
    openDetail(specimen.trackingId)
  }

  const handleHandoff = (trackingId, handoff) => {
    setSpecimens((prev) =>
      prev.map((s) => (s.trackingId === trackingId ? addHandoff(s, handoff) : s)),
    )
    setToast(`Handoff recorded for ${trackingId}`)
  }

  const page = PAGE_COPY[filter] || PAGE_COPY.all

  return (
    <div className="app">
      <div className="shell">
        <aside className="sidebar">
          <button type="button" className="brand" onClick={() => showBoard('all')}>
            <span className="brand__mark">
              <FlaskConical size={18} />
            </span>
            <span className="brand__copy">
              <span className="brand__text">SampleChain</span>
              <span className="brand__sub">Specimen custody</span>
            </span>
          </button>

          <nav className="nav" aria-label="Workspace">
            {NAV.map((item) => {
              const Icon = item.icon
              const selectedNav = view !== 'register' && filter === item.id
              const count =
                item.id === 'delayed' ? delayedCount : item.id === 'active' ? activeCount : null
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-item ${selectedNav ? 'nav-item--active' : ''}`}
                  aria-current={selectedNav ? 'page' : undefined}
                  onClick={() => showBoard(item.id)}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                  {count > 0 && (
                    <span className={`nav-item__count ${item.id === 'delayed' ? 'nav-item__count--alert' : ''}`}>
                      {count}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>

          <button
            type="button"
            className={`nav-item nav-item--register ${view === 'register' ? 'nav-item--active' : ''}`}
            aria-current={view === 'register' ? 'page' : undefined}
            onClick={() => setView('register')}
          >
            <Plus size={16} />
            <span>Register specimen</span>
          </button>

          <div className="sidebar__workspace">
            <span className="sidebar__dot" aria-hidden />
            <div>
              <strong>Greater Accra labs</strong>
              <span>Referral network</span>
            </div>
          </div>
        </aside>

        <div className="workspace">
          <header className="topbar">
            <p className="crumb">
              <span>Jira</span>
              <span aria-hidden>/</span>
              <span>Clinical operations</span>
              <span aria-hidden>/</span>
              <span className="crumb__current">
                {view === 'register' ? 'Register' : view === 'detail' ? 'Specimen' : page.title}
              </span>
            </p>
            <div className="topbar__end">
              <span className="userchip">
                <span className="userchip__avatar" aria-hidden>LO</span>
                Lab operations
              </span>
            </div>
          </header>

          <main className="main">
            {view === 'home' && (
              <>
                <div className="page-head">
                  <div>
                    <h1>{page.title}</h1>
                    <p>{page.lede}</p>
                  </div>
                  <button type="button" className="btn btn--primary" onClick={() => setView('register')}>
                    <Plus size={16} /> Register specimen
                  </button>
                </div>

                <section className="metrics" aria-label="Snapshot">
                  <article className="metric">
                    <span className="metric__label">Specimens</span>
                    <span className="metric__value">{specimens.length}</span>
                    <span className="metric__hint">On this workspace</span>
                  </article>
                  <article className="metric">
                    <span className="metric__label">In transit</span>
                    <span className="metric__value">{inTransit}</span>
                    <span className="metric__hint">With a courier now</span>
                  </article>
                  <article className={`metric ${delayedCount ? 'metric--alert' : ''}`}>
                    <span className="metric__label">Delayed</span>
                    <span className="metric__value">
                      {delayedCount > 0 && <TriangleAlert size={18} />}
                      {delayedCount}
                    </span>
                    <span className="metric__hint">Past the handoff window</span>
                  </article>
                </section>

                <section className="board">
                  <div className="board__toolbar">
                    <div className="search">
                      <Search size={16} aria-hidden />
                      <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search tracking ID, patient, or test"
                        aria-label="Search specimens"
                      />
                    </div>
                    <div className="filters" role="tablist" aria-label="Filter specimens">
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
                    <div className="board__table">
                      <div className="board__cols" aria-hidden>
                        <span>Tracking ID</span>
                        <span>Test</span>
                        <span>Route</span>
                        <span>Updated</span>
                        <span>Status</span>
                      </div>
                      {filtered.map((s) => (
                        <SpecimenCard key={s.trackingId} specimen={s} onSelect={openDetail} />
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}

            {view === 'register' && (
              <div className="view-narrow">
                <RegisterForm onSubmit={handleRegister} onCancel={() => showBoard('all')} />
              </div>
            )}

            {view === 'detail' && selected && (
              <SpecimenDetail
                specimen={selected}
                onBack={() => showBoard(filter)}
                onHandoff={handleHandoff}
              />
            )}
          </main>
        </div>
      </div>

      <footer className="app-footer">
        <div className="app-footer__story">
          <p className="app-footer__kicker">Codegeist 2026 · Apps for Specialized Industries</p>
          <p className="app-footer__line">
            SampleChain keeps the chain of custody for specimen referrals inside the tools labs already use.
          </p>
        </div>
        <div className="app-footer__platform">
          <p className="app-footer__kicker">Built on</p>
          <AtlassianLogo />
          <p className="app-footer__products">Forge · Jira · Jira Service Management · Rovo</p>
        </div>
      </footer>

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  )
}

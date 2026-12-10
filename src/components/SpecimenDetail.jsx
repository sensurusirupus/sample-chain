import { useState } from 'react'
import { format } from 'date-fns'
import { ArrowLeft, ScanLine, AlertTriangle } from 'lucide-react'
import StatusBadge from './StatusBadge'
import CustodyTimeline from './CustodyTimeline'
import HandoffForm from './HandoffForm'

export default function SpecimenDetail({ specimen, onBack, onHandoff }) {
  const [showHandoff, setShowHandoff] = useState(false)
  const closed = ['result_returned', 'rejected', 'lost'].includes(specimen.status)

  return (
    <div className="detail">
      <button type="button" className="back-link" onClick={onBack}>
        <ArrowLeft size={16} /> All specimens
      </button>

      <header className="detail__hero">
        <div>
          <p className="eyebrow">Tracking ID</p>
          <h2 className="detail__id">{specimen.trackingId}</h2>
          <div className="detail__badges">
            <StatusBadge status={specimen.status} delayed={specimen.isDelayed} />
            {specimen.delayCount > 0 && (
              <span className="badge badge--warning">
                {specimen.delayCount} delay{specimen.delayCount > 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>
        {!closed && (
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => setShowHandoff((v) => !v)}
          >
            <ScanLine size={16} />
            {showHandoff ? 'Hide handoff' : 'Scan handoff'}
          </button>
        )}
      </header>

      {specimen.isDelayed && (
        <div className="callout callout--warning" role="status">
          <AlertTriangle size={18} />
          <div>
            <strong>Delay flagged</strong>
            <p>
              {specimen.openDelay
                ? `No update for ${specimen.openDelay.hoursOpen}h since last event (threshold ${specimen.openDelay.limit}h).`
                : 'One or more handoffs exceeded expected transit time.'}
            </p>
          </div>
        </div>
      )}

      {showHandoff && (
        <HandoffForm
          specimen={specimen}
          onCancel={() => setShowHandoff(false)}
          onSubmit={(handoff) => {
            onHandoff(specimen.trackingId, handoff)
            setShowHandoff(false)
          }}
        />
      )}

      <section className="detail__grid">
        <div className="panel">
          <header className="panel__header">
            <h3>Specimen</h3>
          </header>
          <dl className="meta-list">
            <div><dt>Patient ref</dt><dd>{specimen.patientRef}</dd></div>
            <div><dt>Sample type</dt><dd>{specimen.sampleType}</dd></div>
            <div><dt>Test</dt><dd>{specimen.testRequested}</dd></div>
            <div><dt>Referring</dt><dd>{specimen.referringFacility}</dd></div>
            <div><dt>Destination</dt><dd>{specimen.destinationLab}</dd></div>
            <div><dt>Courier</dt><dd>{specimen.courier || '—'}</dd></div>
            <div>
              <dt>Registered</dt>
              <dd>{format(new Date(specimen.createdAt), 'dd MMM yyyy HH:mm')}</dd>
            </div>
            {specimen.rejectionReason && (
              <div><dt>Rejection</dt><dd className="text-danger">{specimen.rejectionReason}</dd></div>
            )}
            {specimen.notes && <div><dt>Notes</dt><dd>{specimen.notes}</dd></div>}
          </dl>
        </div>

        <div className="panel">
          <header className="panel__header">
            <h3>Chain of custody</h3>
            <p>Full handoff history from collection to result return.</p>
          </header>
          <CustodyTimeline chain={specimen.custodyChain} />
        </div>
      </section>
    </div>
  )
}

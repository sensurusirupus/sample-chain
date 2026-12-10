import { format, formatDistanceToNow } from 'date-fns'
import { AlertTriangle, CheckCircle2, Circle } from 'lucide-react'
import { HANDOFF_TYPES } from '../lib/constants'

const labelFor = (type) => HANDOFF_TYPES.find((h) => h.id === type)?.label || type

export default function CustodyTimeline({ chain }) {
  if (!chain?.length) {
    return <p className="muted">No custody events yet.</p>
  }

  return (
    <ol className="timeline">
      {chain.map((event, index) => {
        const isLast = index === chain.length - 1
        const Icon = event.delayed
          ? AlertTriangle
          : event.type === 'rejected'
            ? AlertTriangle
            : event.type.startsWith('result')
              ? CheckCircle2
              : Circle

        return (
          <li
            key={event.id}
            className={`timeline__item ${event.delayed ? 'timeline__item--delayed' : ''} ${isLast ? 'timeline__item--current' : ''}`}
          >
            <div className="timeline__rail">
              <span className="timeline__dot">
                <Icon size={14} strokeWidth={2.25} />
              </span>
              {!isLast && <span className="timeline__line" />}
            </div>
            <div className="timeline__body">
              <div className="timeline__head">
                <strong>{labelFor(event.type)}</strong>
                <time dateTime={event.timestamp}>
                  {format(new Date(event.timestamp), 'dd MMM yyyy · HH:mm')}
                </time>
              </div>
              <p className="timeline__meta">
                {event.facility}
                {event.actor ? ` · ${event.actor}` : ''}
                {event.courier ? ` · Courier: ${event.courier}` : ''}
              </p>
              {event.note && <p className="timeline__note">{event.note}</p>}
              {event.rejectionReason && (
                <p className="timeline__reject">Rejection: {event.rejectionReason}</p>
              )}
              {event.delayed && (
                <p className="timeline__delay">
                  Gap of {event.hoursSincePrevious}h exceeded {event.delayThresholdHours}h threshold
                </p>
              )}
              {isLast && (
                <p className="timeline__ago muted">
                  {formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}
                </p>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

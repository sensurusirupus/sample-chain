import { formatDistanceToNow } from 'date-fns'
import { ArrowRight, Clock } from 'lucide-react'
import StatusBadge from './StatusBadge'

export default function SpecimenCard({ specimen, onSelect }) {
  return (
    <button type="button" className="specimen-card" onClick={() => onSelect(specimen.trackingId)}>
      <div className="specimen-card__top">
        <span className="specimen-card__id">{specimen.trackingId}</span>
        <StatusBadge status={specimen.status} delayed={specimen.isDelayed} />
      </div>
      <p className="specimen-card__test">{specimen.testRequested}</p>
      <p className="specimen-card__route">
        <span>{specimen.referringFacility}</span>
        <ArrowRight size={14} aria-hidden />
        <span>{specimen.destinationLab}</span>
      </p>
      <div className="specimen-card__foot">
        <span>{specimen.sampleType} · {specimen.patientRef}</span>
        <span className="specimen-card__time">
          <Clock size={12} aria-hidden />
          {formatDistanceToNow(new Date(specimen.createdAt), { addSuffix: true })}
        </span>
      </div>
      {specimen.isDelayed && (
        <span className="specimen-card__alert">Delay flagged on custody chain</span>
      )}
    </button>
  )
}

import { formatDistanceToNow } from 'date-fns'
import { ArrowRight } from 'lucide-react'
import StatusBadge from './StatusBadge'

export default function SpecimenCard({ specimen, onSelect }) {
  const updated = specimen.custodyChain?.at(-1)?.timestamp || specimen.createdAt

  return (
    <button
      type="button"
      className={`specimen-row ${specimen.isDelayed ? 'specimen-row--delayed' : ''}`}
      onClick={() => onSelect(specimen.trackingId)}
    >
      <span className="specimen-row__id">{specimen.trackingId}</span>
      <span className="specimen-row__test">
        <strong>{specimen.testRequested}</strong>
        <span>
          {specimen.sampleType} · {specimen.patientRef}
        </span>
      </span>
      <span className="specimen-row__route">
        <span>{specimen.referringFacility}</span>
        <ArrowRight size={13} aria-hidden />
        <span>{specimen.destinationLab}</span>
      </span>
      <span className="specimen-row__time">
        {formatDistanceToNow(new Date(updated), { addSuffix: true })}
      </span>
      <StatusBadge status={specimen.status} delayed={specimen.isDelayed} />
    </button>
  )
}

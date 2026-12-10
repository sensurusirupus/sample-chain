import { STATUSES } from '../lib/constants'

export default function StatusBadge({ status, delayed }) {
  const meta = STATUSES[status] || STATUSES.registered
  const tone = delayed && status !== 'rejected' ? 'warning' : meta.tone
  const label = delayed && !['rejected', 'result_returned'].includes(status)
    ? `${meta.label} · delayed`
    : meta.label

  return <span className={`badge badge--${tone}`}>{label}</span>
}

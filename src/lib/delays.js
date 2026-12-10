import { differenceInHours } from 'date-fns'
import { DELAY_THRESHOLDS_HOURS } from './constants'

function thresholdFor(prevType, nextType) {
  if (prevType === 'collected' && (nextType === 'dispatched' || nextType === 'courier_pickup')) {
    return DELAY_THRESHOLDS_HOURS.collected_to_dispatched
  }
  if (
    (prevType === 'dispatched' || prevType === 'courier_pickup' || prevType === 'in_transit') &&
    nextType === 'received'
  ) {
    return DELAY_THRESHOLDS_HOURS.dispatched_to_received
  }
  if (prevType === 'received' && nextType === 'processing') {
    return DELAY_THRESHOLDS_HOURS.received_to_processing
  }
  if (
    prevType === 'processing' &&
    (nextType === 'result_ready' || nextType === 'result_returned')
  ) {
    return DELAY_THRESHOLDS_HOURS.processing_to_result
  }
  return DELAY_THRESHOLDS_HOURS.default
}

/**
 * Annotate custody events with delay flags and return specimen-level delay summary.
 */
export function evaluateDelays(specimen) {
  const chain = [...(specimen.custodyChain || [])].sort(
    (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
  )

  const annotated = chain.map((event, index) => {
    if (index === 0) return { ...event, delayed: false, hoursSincePrevious: 0 }

    const prev = chain[index - 1]
    const hours = differenceInHours(new Date(event.timestamp), new Date(prev.timestamp))
    const limit = thresholdFor(prev.type, event.type)
    const delayed = hours > limit

    return {
      ...event,
      delayed,
      hoursSincePrevious: hours,
      delayThresholdHours: limit,
    }
  })

  const terminal = ['result_returned', 'rejected', 'lost'].includes(specimen.status)
  let openDelay = null

  if (!terminal && annotated.length > 0) {
    const last = annotated[annotated.length - 1]
    const hoursOpen = differenceInHours(new Date(), new Date(last.timestamp))
    const limit = DELAY_THRESHOLDS_HOURS.default
    if (hoursOpen > limit) {
      openDelay = {
        hoursOpen,
        limit,
        since: last.timestamp,
        lastEvent: last.type,
      }
    }
  }

  const delayedEvents = annotated.filter((e) => e.delayed)
  const isDelayed = delayedEvents.length > 0 || Boolean(openDelay)

  return {
    custodyChain: annotated,
    isDelayed,
    openDelay,
    delayCount: delayedEvents.length + (openDelay ? 1 : 0),
  }
}

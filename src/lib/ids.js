/** Synthetic tracking ID: SC-XXXX-XXXX */
export function generateTrackingId() {
  const segment = () =>
    Math.random().toString(36).substring(2, 6).toUpperCase().padEnd(4, 'X')
  return `SC-${segment()}-${segment()}`
}

export function generateEventId() {
  return `evt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}

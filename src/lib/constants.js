export const HANDOFF_TYPES = [
  { id: 'collected', label: 'Collected', nextStatus: 'collected' },
  { id: 'dispatched', label: 'Dispatched to courier', nextStatus: 'in_transit' },
  { id: 'courier_pickup', label: 'Courier pickup', nextStatus: 'in_transit' },
  { id: 'in_transit', label: 'In transit', nextStatus: 'in_transit' },
  { id: 'received', label: 'Received at lab', nextStatus: 'received' },
  { id: 'processing', label: 'Lab processing', nextStatus: 'processing' },
  { id: 'result_ready', label: 'Result ready', nextStatus: 'result_ready' },
  { id: 'result_returned', label: 'Result returned', nextStatus: 'result_returned' },
  { id: 'rejected', label: 'Rejected', nextStatus: 'rejected' },
]

export const STATUSES = {
  registered: { label: 'Registered', tone: 'neutral' },
  collected: { label: 'Collected', tone: 'info' },
  in_transit: { label: 'In transit', tone: 'info' },
  received: { label: 'Received', tone: 'info' },
  processing: { label: 'Processing', tone: 'info' },
  result_ready: { label: 'Result ready', tone: 'success' },
  result_returned: { label: 'Result returned', tone: 'success' },
  rejected: { label: 'Rejected', tone: 'danger' },
  delayed: { label: 'Delayed', tone: 'warning' },
  lost: { label: 'Lost', tone: 'danger' },
}

export const REJECTION_REASONS = [
  'Insufficient volume',
  'Hemolyzed sample',
  'Wrong container / anticoagulant',
  'Label mismatch',
  'Sample leaked',
  'Exceeded stability window',
  'Clotted sample',
  'Other',
]

export const FACILITIES = [
  'Korle Bu Polyclinic',
  'Ridge Hospital OP Clinic',
  'Tema General Hospital',
  '37 Military Hospital Lab',
  'Noguchi Memorial Institute',
  'Central Reference Lab — Accra',
  'Kumasi Public Health Lab',
]

export const COURIERS = [
  'Kwame Asante',
  'Ama Mensah',
  'Yaw Boateng',
  'Efua Darko',
  'Kofi Owusu',
]

/** Expected max hours between successive handoffs before delay flag */
export const DELAY_THRESHOLDS_HOURS = {
  collected_to_dispatched: 4,
  dispatched_to_received: 24,
  received_to_processing: 6,
  processing_to_result: 48,
  default: 12,
}

export const SAMPLE_TYPES = [
  'Whole blood',
  'Serum',
  'Plasma',
  'Sputum',
  'Urine',
  'Stool',
  'CSF',
  'Swab',
]

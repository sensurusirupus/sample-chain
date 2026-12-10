import { generateEventId, generateTrackingId } from './ids'
import { evaluateDelays } from './delays'
import { FACILITIES, COURIERS, SAMPLE_TYPES } from './constants'

const STORAGE_KEY = 'samplechain_specimens_v1'

function hoursAgo(h) {
  return new Date(Date.now() - h * 60 * 60 * 1000).toISOString()
}

function seedSpecimens() {
  const a = generateTrackingId()
  const b = generateTrackingId()
  const c = generateTrackingId()

  return [
    {
      id: a,
      trackingId: a,
      patientRef: 'PT-10482',
      sampleType: 'Sputum',
      testRequested: 'GeneXpert MTB/RIF',
      referringFacility: FACILITIES[0],
      destinationLab: FACILITIES[4],
      courier: COURIERS[0],
      status: 'in_transit',
      rejectionReason: null,
      notes: 'Priority TB referral',
      createdAt: hoursAgo(18),
      custodyChain: [
        {
          id: generateEventId(),
          type: 'collected',
          facility: FACILITIES[0],
          actor: 'Nurse A. Addo',
          timestamp: hoursAgo(18),
          note: 'Collected at 06:40',
        },
        {
          id: generateEventId(),
          type: 'dispatched',
          facility: FACILITIES[0],
          actor: 'Dispatch desk',
          courier: COURIERS[0],
          timestamp: hoursAgo(14),
          note: 'Handed to courier',
        },
        {
          id: generateEventId(),
          type: 'courier_pickup',
          facility: FACILITIES[0],
          actor: COURIERS[0],
          courier: COURIERS[0],
          timestamp: hoursAgo(13.5),
          note: 'En route to Noguchi',
        },
      ],
    },
    {
      id: b,
      trackingId: b,
      patientRef: 'PT-20911',
      sampleType: 'Whole blood',
      testRequested: 'Full blood count + malaria',
      referringFacility: FACILITIES[1],
      destinationLab: FACILITIES[5],
      courier: COURIERS[1],
      status: 'rejected',
      rejectionReason: 'Hemolyzed sample',
      notes: '',
      createdAt: hoursAgo(40),
      custodyChain: [
        {
          id: generateEventId(),
          type: 'collected',
          facility: FACILITIES[1],
          actor: 'Phlebotomist J. Tetteh',
          timestamp: hoursAgo(40),
          note: '',
        },
        {
          id: generateEventId(),
          type: 'dispatched',
          facility: FACILITIES[1],
          actor: 'Lab clerk',
          courier: COURIERS[1],
          timestamp: hoursAgo(36),
          note: '',
        },
        {
          id: generateEventId(),
          type: 'received',
          facility: FACILITIES[5],
          actor: 'Receiving tech',
          timestamp: hoursAgo(10),
          note: 'Arrived after long hold',
        },
        {
          id: generateEventId(),
          type: 'rejected',
          facility: FACILITIES[5],
          actor: 'QA Lead',
          timestamp: hoursAgo(9),
          note: 'Hemolyzed — request redraw',
          rejectionReason: 'Hemolyzed sample',
        },
      ],
    },
    {
      id: c,
      trackingId: c,
      patientRef: 'PT-55102',
      sampleType: SAMPLE_TYPES[1],
      testRequested: 'Liver panel',
      referringFacility: FACILITIES[2],
      destinationLab: FACILITIES[5],
      courier: COURIERS[2],
      status: 'result_returned',
      rejectionReason: null,
      notes: '',
      createdAt: hoursAgo(72),
      custodyChain: [
        {
          id: generateEventId(),
          type: 'collected',
          facility: FACILITIES[2],
          actor: 'Nurse B. Sarpong',
          timestamp: hoursAgo(72),
          note: '',
        },
        {
          id: generateEventId(),
          type: 'dispatched',
          facility: FACILITIES[2],
          actor: 'Courier desk',
          courier: COURIERS[2],
          timestamp: hoursAgo(70),
          note: '',
        },
        {
          id: generateEventId(),
          type: 'received',
          facility: FACILITIES[5],
          actor: 'Receiving tech',
          timestamp: hoursAgo(58),
          note: '',
        },
        {
          id: generateEventId(),
          type: 'processing',
          facility: FACILITIES[5],
          actor: 'Biochem bench',
          timestamp: hoursAgo(56),
          note: '',
        },
        {
          id: generateEventId(),
          type: 'result_ready',
          facility: FACILITIES[5],
          actor: 'Pathologist',
          timestamp: hoursAgo(30),
          note: '',
        },
        {
          id: generateEventId(),
          type: 'result_returned',
          facility: FACILITIES[2],
          actor: 'Clinic inbox',
          timestamp: hoursAgo(28),
          note: 'Results acknowledged by referring facility',
        },
      ],
    },
  ]
}

export function loadSpecimens() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      const seeded = seedSpecimens()
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded))
      return seeded.map(enrich)
    }
    return JSON.parse(raw).map(enrich)
  } catch {
    return seedSpecimens().map(enrich)
  }
}

export function saveSpecimens(specimens) {
  const plain = specimens.map(({ isDelayed, openDelay, delayCount, ...rest }) => rest)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(plain))
}

function enrich(specimen) {
  const delayInfo = evaluateDelays(specimen)
  return {
    ...specimen,
    custodyChain: delayInfo.custodyChain,
    isDelayed: delayInfo.isDelayed,
    openDelay: delayInfo.openDelay,
    delayCount: delayInfo.delayCount,
  }
}

export function createSpecimen(input) {
  const trackingId = generateTrackingId()
  const now = new Date().toISOString()

  const specimen = {
    id: trackingId,
    trackingId,
    patientRef: input.patientRef.trim(),
    sampleType: input.sampleType,
    testRequested: input.testRequested.trim(),
    referringFacility: input.referringFacility,
    destinationLab: input.destinationLab,
    courier: input.courier || null,
    status: 'collected',
    rejectionReason: null,
    notes: input.notes?.trim() || '',
    createdAt: now,
    custodyChain: [
      {
        id: generateEventId(),
        type: 'collected',
        facility: input.referringFacility,
        actor: input.collectorName?.trim() || 'Collector',
        timestamp: input.collectedAt || now,
        note: input.notes?.trim() || 'Registered and collected',
      },
    ],
  }

  return enrich(specimen)
}

export function addHandoff(specimen, handoff) {
  const typeMeta = handoff.type
  const event = {
    id: generateEventId(),
    type: typeMeta,
    facility: handoff.facility,
    actor: handoff.actor.trim(),
    courier: handoff.courier || specimen.courier || null,
    timestamp: handoff.timestamp || new Date().toISOString(),
    note: handoff.note?.trim() || '',
    rejectionReason: handoff.rejectionReason || null,
  }

  const statusMap = {
    collected: 'collected',
    dispatched: 'in_transit',
    courier_pickup: 'in_transit',
    in_transit: 'in_transit',
    received: 'received',
    processing: 'processing',
    result_ready: 'result_ready',
    result_returned: 'result_returned',
    rejected: 'rejected',
  }

  const updated = {
    ...specimen,
    status: statusMap[typeMeta] || specimen.status,
    courier: handoff.courier || specimen.courier,
    rejectionReason: typeMeta === 'rejected' ? handoff.rejectionReason : specimen.rejectionReason,
    custodyChain: [...specimen.custodyChain, event],
  }

  return enrich(updated)
}

export function findByTrackingId(specimens, query) {
  const q = query.trim().toUpperCase()
  if (!q) return specimens
  return specimens.filter(
    (s) =>
      s.trackingId.toUpperCase().includes(q) ||
      s.patientRef.toUpperCase().includes(q) ||
      s.referringFacility.toUpperCase().includes(q)
  )
}

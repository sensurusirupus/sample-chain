import { kvs } from '@forge/kvs'

const INDEX_KEY = 'specimen-index'
const DELAY_DEFAULT_HOURS = 12

const STATUS_MAP = {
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

function segment() {
  return Math.random().toString(36).substring(2, 6).toUpperCase().padEnd(4, 'X')
}

export function generateTrackingId() {
  return `SC-${segment()}-${segment()}`
}

function hoursBetween(laterIso, earlierIso) {
  return Math.floor((new Date(laterIso) - new Date(earlierIso)) / (1000 * 60 * 60))
}

export function evaluateDelays(specimen) {
  const chain = [...(specimen.custodyChain || [])].sort(
    (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
  )

  const annotated = chain.map((event, index) => {
    if (index === 0) {
      return { ...event, delayed: false, hoursSincePrevious: 0 }
    }
    const prev = chain[index - 1]
    const hours = hoursBetween(event.timestamp, prev.timestamp)
    const delayed = hours > DELAY_DEFAULT_HOURS
    return {
      ...event,
      delayed,
      hoursSincePrevious: hours,
      delayThresholdHours: DELAY_DEFAULT_HOURS,
    }
  })

  const terminal = ['result_returned', 'rejected', 'lost'].includes(specimen.status)
  let openDelay = null
  if (!terminal && annotated.length) {
    const last = annotated[annotated.length - 1]
    const hoursOpen = hoursBetween(new Date().toISOString(), last.timestamp)
    if (hoursOpen > DELAY_DEFAULT_HOURS) {
      openDelay = { hoursOpen, limit: DELAY_DEFAULT_HOURS, lastEvent: last.type }
    }
  }

  const delayCount = annotated.filter((e) => e.delayed).length + (openDelay ? 1 : 0)
  return {
    custodyChain: annotated,
    isDelayed: delayCount > 0,
    openDelay,
    delayCount,
  }
}

function enrich(specimen) {
  return { ...specimen, ...evaluateDelays(specimen) }
}

async function readIndex() {
  return (await kvs.get(INDEX_KEY)) || []
}

async function writeIndex(ids) {
  await kvs.set(INDEX_KEY, ids)
}

function specimenKey(trackingId) {
  return `specimen:${String(trackingId).toUpperCase()}`
}

export async function saveSpecimen(specimen) {
  const enriched = enrich(specimen)
  await kvs.set(specimenKey(enriched.trackingId), enriched)
  const index = await readIndex()
  if (!index.includes(enriched.trackingId)) {
    await writeIndex([enriched.trackingId, ...index])
  }
  return enriched
}

export async function getSpecimenById(trackingId) {
  if (!trackingId) return null
  const specimen = await kvs.get(specimenKey(trackingId))
  return specimen ? enrich(specimen) : null
}

export async function listSpecimens() {
  const index = await readIndex()
  const specimens = []
  for (const id of index) {
    const specimen = await kvs.get(specimenKey(id))
    if (specimen) specimens.push(enrich(specimen))
  }
  return specimens.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

export async function ensureSeedData() {
  const index = await readIndex()
  if (index.length) return

  const now = Date.now()
  const hoursAgo = (h) => new Date(now - h * 60 * 60 * 1000).toISOString()
  const seeds = [
    {
      trackingId: generateTrackingId(),
      patientRef: 'PT-10482',
      sampleType: 'Sputum',
      testRequested: 'GeneXpert MTB/RIF',
      referringFacility: 'Korle Bu Polyclinic',
      destinationLab: 'Noguchi Memorial Institute',
      courier: 'Kwame Asante',
      status: 'in_transit',
      rejectionReason: null,
      notes: 'Priority TB referral',
      createdAt: hoursAgo(18),
      issueKey: null,
      custodyChain: [
        {
          id: `evt_${now}_1`,
          type: 'collected',
          facility: 'Korle Bu Polyclinic',
          actor: 'Nurse A. Addo',
          timestamp: hoursAgo(18),
          note: 'Collected at 06:40',
        },
        {
          id: `evt_${now}_2`,
          type: 'dispatched',
          facility: 'Korle Bu Polyclinic',
          actor: 'Dispatch desk',
          courier: 'Kwame Asante',
          timestamp: hoursAgo(14),
          note: 'Handed to courier',
        },
      ],
    },
    {
      trackingId: generateTrackingId(),
      patientRef: 'PT-20911',
      sampleType: 'Whole blood',
      testRequested: 'Full blood count + malaria',
      referringFacility: 'Ridge Hospital OP Clinic',
      destinationLab: 'Central Reference Lab — Accra',
      courier: 'Ama Mensah',
      status: 'rejected',
      rejectionReason: 'Hemolyzed sample',
      notes: '',
      createdAt: hoursAgo(40),
      issueKey: null,
      custodyChain: [
        {
          id: `evt_${now}_3`,
          type: 'collected',
          facility: 'Ridge Hospital OP Clinic',
          actor: 'Phlebotomist J. Tetteh',
          timestamp: hoursAgo(40),
          note: '',
        },
        {
          id: `evt_${now}_4`,
          type: 'received',
          facility: 'Central Reference Lab — Accra',
          actor: 'Receiving tech',
          timestamp: hoursAgo(10),
          note: 'Arrived after long hold',
        },
        {
          id: `evt_${now}_5`,
          type: 'rejected',
          facility: 'Central Reference Lab — Accra',
          actor: 'QA Lead',
          timestamp: hoursAgo(9),
          note: 'Request redraw',
          rejectionReason: 'Hemolyzed sample',
        },
      ],
    },
  ]

  for (const seed of seeds) {
    await saveSpecimen(seed)
  }
}

export async function createSpecimen(input) {
  const trackingId = generateTrackingId()
  const now = new Date().toISOString()
  const specimen = {
    trackingId,
    patientRef: String(input.patientRef || '').trim(),
    sampleType: String(input.sampleType || '').trim(),
    testRequested: String(input.testRequested || '').trim(),
    referringFacility: String(input.referringFacility || '').trim(),
    destinationLab: String(input.destinationLab || '').trim(),
    courier: input.courier ? String(input.courier).trim() : null,
    status: 'collected',
    rejectionReason: null,
    notes: input.notes ? String(input.notes).trim() : '',
    createdAt: now,
    issueKey: input.issueKey || null,
    custodyChain: [
      {
        id: `evt_${Date.now()}`,
        type: 'collected',
        facility: String(input.referringFacility || '').trim(),
        actor: input.collectorName ? String(input.collectorName).trim() : 'Collector',
        timestamp: now,
        note: input.notes ? String(input.notes).trim() : 'Registered and collected',
      },
    ],
  }
  return saveSpecimen(specimen)
}

export async function addHandoff(trackingId, handoff) {
  const specimen = await getSpecimenById(trackingId)
  if (!specimen) {
    throw new Error(`Specimen ${trackingId} was not found`)
  }

  const type = String(handoff.type || '').trim()
  if (!STATUS_MAP[type]) {
    throw new Error(`Unsupported handoff type: ${type}`)
  }
  if (type === 'rejected' && !handoff.rejectionReason) {
    throw new Error('rejectionReason is required when type is rejected')
  }

  const event = {
    id: `evt_${Date.now()}`,
    type,
    facility: String(handoff.facility || '').trim(),
    actor: String(handoff.actor || '').trim(),
    courier: handoff.courier || specimen.courier || null,
    timestamp: handoff.timestamp || new Date().toISOString(),
    note: handoff.note ? String(handoff.note).trim() : '',
    rejectionReason: type === 'rejected' ? String(handoff.rejectionReason).trim() : null,
  }

  const updated = {
    ...specimen,
    status: STATUS_MAP[type],
    courier: event.courier,
    rejectionReason: type === 'rejected' ? event.rejectionReason : specimen.rejectionReason,
    custodyChain: [...specimen.custodyChain, event],
  }

  return saveSpecimen(updated)
}

export async function linkIssue(trackingId, issueKey) {
  const specimen = await getSpecimenById(trackingId)
  if (!specimen) throw new Error(`Specimen ${trackingId} was not found`)
  specimen.issueKey = issueKey
  return saveSpecimen(specimen)
}

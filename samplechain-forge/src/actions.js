import {
  addHandoff,
  createSpecimen,
  ensureSeedData,
  getSpecimenById,
  listSpecimens,
} from './lib/specimens'

export async function registerSpecimen(payload) {
  await ensureSeedData()
  const specimen = await createSpecimen(payload || {})
  return {
    ok: true,
    message: `Registered specimen ${specimen.trackingId}`,
    specimen,
  }
}

export async function getSpecimen(payload) {
  await ensureSeedData()
  const trackingId = payload?.trackingId
  const specimen = await getSpecimenById(trackingId)
  if (!specimen) {
    return {
      ok: false,
      message: `No specimen found for ${trackingId}`,
    }
  }
  return { ok: true, specimen }
}

export async function listDelayedSpecimens() {
  await ensureSeedData()
  const delayed = (await listSpecimens()).filter((s) => s.isDelayed)
  return {
    ok: true,
    count: delayed.length,
    specimens: delayed.map((s) => ({
      trackingId: s.trackingId,
      status: s.status,
      patientRef: s.patientRef,
      referringFacility: s.referringFacility,
      destinationLab: s.destinationLab,
      delayCount: s.delayCount,
      openDelay: s.openDelay,
      lastEvent: s.custodyChain[s.custodyChain.length - 1],
    })),
  }
}

export async function recordHandoff(payload) {
  await ensureSeedData()
  try {
    const specimen = await addHandoff(payload?.trackingId, payload || {})
    return {
      ok: true,
      message: `Recorded ${payload?.type} for ${specimen.trackingId}`,
      specimen,
    }
  } catch (error) {
    return {
      ok: false,
      message: error.message,
    }
  }
}

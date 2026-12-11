import Resolver from '@forge/resolver'
import {
  addHandoff,
  createSpecimen,
  ensureSeedData,
  getSpecimenById,
  listSpecimens,
  linkIssue,
} from './lib/specimens'

const resolver = new Resolver()

resolver.define('listSpecimens', async () => {
  await ensureSeedData()
  return listSpecimens()
})

resolver.define('listDelayed', async () => {
  await ensureSeedData()
  return (await listSpecimens()).filter((s) => s.isDelayed)
})

resolver.define('getSpecimen', async ({ payload }) => {
  await ensureSeedData()
  return getSpecimenById(payload?.trackingId)
})

resolver.define('registerSpecimen', async ({ payload }) => {
  await ensureSeedData()
  return createSpecimen(payload || {})
})

resolver.define('recordHandoff', async ({ payload }) => {
  await ensureSeedData()
  return addHandoff(payload?.trackingId, payload || {})
})

resolver.define('linkIssue', async ({ payload }) => {
  await ensureSeedData()
  return linkIssue(payload?.trackingId, payload?.issueKey)
})

export const handler = resolver.getDefinitions()

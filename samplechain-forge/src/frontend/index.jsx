import React, { useEffect, useState } from 'react'
import ForgeReconciler, {
  Text,
  Heading,
  Stack,
  Inline,
  Lozenge,
  DynamicTable,
  SectionMessage,
  Spinner,
  Strong,
} from '@forge/react'
import { invoke, view } from '@forge/bridge'

const statusAppearance = (status, delayed) => {
  if (status === 'rejected') return 'removed'
  if (delayed) return 'moved'
  if (status === 'result_returned' || status === 'result_ready') return 'success'
  return 'inprogress'
}

const CustodyView = () => {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [specimens, setSpecimens] = useState([])
  const [context, setContext] = useState(null)

  useEffect(() => {
    const load = async () => {
      try {
        const ctx = await view.getContext()
        setContext(ctx)
        const moduleKey = ctx?.moduleKey || ctx?.extension?.type || ''
        const isQueue = String(moduleKey).includes('queue') || String(moduleKey).includes('delay')
        const data = isQueue
          ? await invoke('listDelayed')
          : await invoke('listSpecimens')
        setSpecimens(Array.isArray(data) ? data : [])
      } catch (err) {
        setError(err?.message || 'Failed to load SampleChain data')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) {
    return (
      <Stack space="space.200">
        <Spinner size="medium" />
        <Text>Loading SampleChain custody data…</Text>
      </Stack>
    )
  }

  if (error) {
    return <SectionMessage appearance="error" title="SampleChain error"><Text>{error}</Text></SectionMessage>
  }

  const issueKey = context?.extension?.issue?.key
  const headline = issueKey
    ? `Specimen referrals linked to operations on ${issueKey}`
    : 'Specimen delay board'

  const rows = specimens.map((s) => ({
    key: s.trackingId,
    cells: [
      { content: s.trackingId },
      {
        content: (
          <Lozenge appearance={statusAppearance(s.status, s.isDelayed)}>
            {s.isDelayed ? `${s.status} · delayed` : s.status}
          </Lozenge>
        ),
      },
      { content: s.testRequested },
      { content: `${s.referringFacility} → ${s.destinationLab}` },
      { content: String(s.delayCount || 0) },
      {
        content: s.custodyChain?.[s.custodyChain.length - 1]?.type || '—',
      },
    ],
  }))

  return (
    <Stack space="space.200">
      <Heading size="medium">SampleChain</Heading>
      <Text>{headline}</Text>
      <Text>
        Track medical specimens from <Strong>collection</Strong> through courier handoff to{' '}
        <Strong>laboratory result</Strong> so referring facilities know what happened.
      </Text>

      {!specimens.length ? (
        <SectionMessage appearance="information" title="No specimens yet">
          <Text>
            Ask the SampleChain Rovo agent to register a specimen, or use conversation starters
            like “Which specimens are delayed?”
          </Text>
        </SectionMessage>
      ) : (
        <DynamicTable
          head={{
            cells: [
              { key: 'id', content: 'Tracking ID', isSortable: true },
              { key: 'status', content: 'Status' },
              { key: 'test', content: 'Test' },
              { key: 'route', content: 'Route' },
              { key: 'delays', content: 'Delays' },
              { key: 'last', content: 'Last handoff' },
            ],
          }}
          rows={rows}
        />
      )}

      <Inline space="space.100">
        <Text>Tip: open Rovo Chat and select the SampleChain agent to register or update handoffs.</Text>
      </Inline>
    </Stack>
  )
}

ForgeReconciler.render(
  <React.StrictMode>
    <CustodyView />
  </React.StrictMode>
)

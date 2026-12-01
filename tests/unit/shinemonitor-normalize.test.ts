import { describe, expect, it } from 'vitest'
import { extractLatestRealtimeRow } from '../../server/providers/shinemonitor/normalize'

describe('ShineMonitor normalize', () => {
  it('anchors a stale realtime row date to the queried plant day', () => {
    const dat = {
      title: [{ title: 'Time' }, { title: 'Charger Power' }, { title: 'PLoad' }],
      row: [
        {
          realtime: true,
          field: ['2024-12-29 23:58:50', '0', '337']
        }
      ]
    }

    const row = extractLatestRealtimeRow(dat, '2026-12-01')

    expect(row?.solarGenerationW).toBe(0)
    expect(row?.homeConsumptionW).toBe(337)
    expect(row?.inverterUpdatedAt).not.toBeNull()
    expect(row?.inverterUpdatedAt?.startsWith('2026-12-01T')).toBe(true)
  })
})

import { describe, expect, it } from 'vitest'
import { extractHistoryPoints, extractLatestRealtimeRow } from '../../server/providers/shinemonitor/normalize'

describe('ShineMonitor normalize timestamps', () => {
  const titles = [{ title: 'Time' }, { title: 'Charger Power' }, { title: 'PLoad' }]

  it('anchors a stale realtime row date to the queried plant day', () => {
    const dat = {
      title: titles,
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

  it('anchors historical row timestamps to each requested plant day', () => {
    const dat = {
      title: titles,
      row: [
        { field: ['2024-12-29 10:05:00', '500', '200'] },
        { field: ['2024-12-29 11:45:00', '0', '350'] }
      ]
    }

    const points = extractHistoryPoints(dat, 'homeConsumptionW', '2025-11-30')

    expect(points).toHaveLength(2)
    expect(points[0]?.timestamp.startsWith('2025-11-30T')).toBe(true)
    expect(points[1]?.timestamp.startsWith('2025-11-30T')).toBe(true)
  })
})

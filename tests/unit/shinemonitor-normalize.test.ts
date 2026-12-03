import { describe, expect, it } from 'vitest'
import {
  computeBatteryPowerW,
  extractHistoryPoints,
  extractLatestRealtimeRow,
  parseWorkStateBatteryStatus
} from '../../server/providers/shinemonitor/normalize'

describe('battery power', () => {
  it('multiplies signed current by voltage', () => {
    expect(computeBatteryPowerW(-12.5, 52)).toBe(-650)
    expect(computeBatteryPowerW(8, 51.2)).toBeCloseTo(409.6)
    expect(computeBatteryPowerW(null, 52)).toBeNull()
  })

  it('parses work state as battery status fallback', () => {
    expect(parseWorkStateBatteryStatus('Battery charging')).toBe('charging')
    expect(parseWorkStateBatteryStatus('Battery Discharging')).toBe('discharging')
    expect(parseWorkStateBatteryStatus('Standby')).toBe('idle')
    expect(parseWorkStateBatteryStatus(null)).toBe('unknown')
  })

  it('reads Batt Current and Battery Voltage from realtime row', () => {
    const dat = {
      title: [
        { title: 'Time' },
        { title: 'Batt Current' },
        { title: 'Battery Voltage' }
      ],
      row: [
        {
          realtime: true,
          field: ['2026-12-03 14:00:00', '-10.2', '52.4']
        }
      ]
    }

    const row = extractLatestRealtimeRow(dat, '2026-12-03')

    expect(row?.battCurrentA).toBe(-10.2)
    expect(row?.batteryVoltageV).toBe(52.4)
    expect(row?.batteryPowerW).toBeCloseTo(-534.48)
  })
})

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

  it('builds signed battery power history from current and voltage', () => {
    const dat = {
      title: [
        { title: 'Time' },
        { title: 'Batt Current' },
        { title: 'Battery Voltage' }
      ],
      row: [
        { field: ['2026-12-03 10:00:00', '-10', '52'] },
        { field: ['2026-12-03 11:00:00', '8', '51'] }
      ]
    }

    const points = extractHistoryPoints(dat, 'batteryPowerW', '2026-12-03')

    expect(points).toHaveLength(2)
    expect(points[0]?.value).toBe(-520)
    expect(points[1]?.value).toBe(408)
  })
})

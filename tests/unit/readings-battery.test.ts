import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getLatestReadings } from '../../server/services/readings'

const mocks = vi.hoisted(() => ({
  fetchShineMonitorLatest: vi.fn(),
  getShineMonitorStatus: vi.fn(),
  fetchBataliLatest: vi.fn(),
  getBataliStatus: vi.fn()
}))

vi.mock('../../server/providers/shinemonitor/session', () => ({
  fetchShineMonitorLatest: mocks.fetchShineMonitorLatest,
  getShineMonitorStatus: mocks.getShineMonitorStatus,
  fetchShineMonitorHistory: vi.fn()
}))

vi.mock('../../server/providers/batali', () => ({
  fetchBataliLatest: mocks.fetchBataliLatest,
  getBataliStatus: mocks.getBataliStatus
}))

const {
  fetchShineMonitorLatest,
  getShineMonitorStatus,
  fetchBataliLatest,
  getBataliStatus
} = mocks

describe('getLatestReadings battery fields', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getShineMonitorStatus.mockResolvedValue({
      connected: true,
      needsReconnect: false,
      username: 'shine-user'
    })
    getBataliStatus.mockResolvedValue({
      connected: false,
      needsReconnect: false,
      available: false,
      message: 'Batali unavailable',
      username: null
    })
    fetchBataliLatest.mockResolvedValue({
      available: false,
      error: null,
      readings: null
    })
  })

  it('exposes signed battery power from the inverter', async () => {
    fetchShineMonitorLatest.mockResolvedValue({
      available: true,
      error: null,
      readings: {
        inverterUpdatedAt: '2026-12-03T12:00:00.000Z',
        solarGenerationW: 100,
        solarGeneratedTodayKwh: 1,
        gridPowerW: 0,
        homeConsumptionW: 50,
        batteryPowerW: -480,
        workState: 'Discharging'
      }
    })

    const latest = await getLatestReadings('00000000-0000-4000-8000-000000000001')

    expect(latest.batteryPowerW).toBe(-480)
    expect(latest.batteryPercent).toBeNull()
    expect(latest.batteryUpdatedAt).toBeNull()
    expect(latest).not.toHaveProperty('batteryStatus')
  })

  it('uses Batali only for percent and battery timestamp', async () => {
    fetchShineMonitorLatest.mockResolvedValue({
      available: true,
      error: null,
      readings: {
        inverterUpdatedAt: '2026-12-03T12:00:00.000Z',
        solarGenerationW: null,
        solarGeneratedTodayKwh: null,
        gridPowerW: null,
        homeConsumptionW: null,
        batteryPowerW: 200,
        workState: null
      }
    })
    getBataliStatus.mockResolvedValue({
      connected: true,
      needsReconnect: false,
      available: true,
      message: null,
      username: 'batali'
    })
    fetchBataliLatest.mockResolvedValue({
      available: true,
      error: null,
      readings: {
        batteryPercent: 82,
        batteryStatus: 'discharging',
        batteryUpdatedAt: '2026-12-03T11:00:00.000Z'
      }
    })

    const latest = await getLatestReadings('00000000-0000-4000-8000-000000000001')

    expect(latest.batteryPercent).toBe(82)
    expect(latest.batteryUpdatedAt).toBe('2026-12-03T11:00:00.000Z')
    expect(latest.batteryPowerW).toBe(200)
  })
})

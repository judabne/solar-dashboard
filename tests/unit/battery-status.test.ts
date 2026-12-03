import { describe, expect, it } from 'vitest'
import { parseBatteryPowerStatus } from '#shared/batteryStatus'

describe('parseBatteryPowerStatus', () => {
  it('maps signed power to charge direction', () => {
    expect(parseBatteryPowerStatus(-120)).toBe('charging')
    expect(parseBatteryPowerStatus(200)).toBe('discharging')
    expect(parseBatteryPowerStatus(2)).toBe('idle')
    expect(parseBatteryPowerStatus(-5)).toBe('idle')
    expect(parseBatteryPowerStatus(-5.01)).toBe('charging')
    expect(parseBatteryPowerStatus(null)).toBe('unknown')
  })
})

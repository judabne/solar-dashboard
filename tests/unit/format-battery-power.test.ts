import { describe, expect, it } from 'vitest'
import { formatBatteryPowerLine } from '~/utils/format'

describe('formatBatteryPowerLine', () => {
  it('formats charging and discharging with absolute watts', () => {
    expect(formatBatteryPowerLine(-534)).toEqual({
      watts: '534 W',
      status: 'charging'
    })
    expect(formatBatteryPowerLine(200)).toEqual({
      watts: '200 W',
      status: 'discharging'
    })
  })

  it('returns null when power is missing', () => {
    expect(formatBatteryPowerLine(null)).toBeNull()
    expect(formatBatteryPowerLine(undefined)).toBeNull()
  })
})

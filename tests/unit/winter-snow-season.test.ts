import { describe, expect, it } from 'vitest'
import { isWinterSnowSceneSeason } from '~/utils/winterSnowSeason'

function localDate(year: number, month: number, day: number) {
  return new Date(year, month - 1, day, 12, 0, 0)
}

describe('isWinterSnowSceneSeason', () => {
  it('is active from 3 Dec through 7 Jan', () => {
    expect(isWinterSnowSceneSeason(localDate(2026, 12, 2))).toBe(false)
    expect(isWinterSnowSceneSeason(localDate(2026, 12, 3))).toBe(true)
    expect(isWinterSnowSceneSeason(localDate(2026, 12, 31))).toBe(true)
    expect(isWinterSnowSceneSeason(localDate(2027, 1, 6))).toBe(true)
    expect(isWinterSnowSceneSeason(localDate(2027, 1, 7))).toBe(true)
    expect(isWinterSnowSceneSeason(localDate(2027, 1, 8))).toBe(false)
  })

  it('is inactive outside winter window', () => {
    expect(isWinterSnowSceneSeason(localDate(2026, 11, 30))).toBe(false)
    expect(isWinterSnowSceneSeason(localDate(2026, 6, 15))).toBe(false)
  })
})

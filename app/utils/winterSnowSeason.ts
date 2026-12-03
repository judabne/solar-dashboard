/** Overview snow decoration: local calendar Dec 3 – Jan 6 (inclusive). */
export function isWinterSnowSceneSeason(date: Date = new Date()): boolean {
  const month = date.getMonth()
  const day = date.getDate()

  if (month === 11) {
    return day >= 3
  }

  if (month === 0) {
    return day <= 6
  }

  return false
}

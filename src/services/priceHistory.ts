import type { GamePriceHistoryPoint } from '../types/steam'

const withMonthOffset = (date: Date, offset: number): Date => {
  const d = new Date(date)
  d.setMonth(d.getMonth() - offset)
  return d
}

export const buildMockPriceHistory = (currentMinor = 0): GamePriceHistoryPoint[] => {
  const safeCurrent = Math.max(currentMinor / 100, 0)
  const base = safeCurrent === 0 ? 68 : safeCurrent
  const now = new Date()
  const wave = [1.12, 1.05, 0.93, 0.86, 0.79, 1]

  return wave
    .map((multiplier, index) => {
      const pointDate = withMonthOffset(now, 5 - index)
      const price = Math.max(0, Number((base * multiplier).toFixed(2)))
      return {
        date: pointDate.toISOString(),
        price,
      }
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
}

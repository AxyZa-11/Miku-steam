import type { SteamPrice } from '../types/steam'

export const toMoney = (amountInMinor = 0, currency = 'CNY'): string => {
  const amount = amountInMinor / 100
  try {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(amount)
  } catch {
    return `${amount.toFixed(2)} ${currency}`
  }
}

export const getDisplayPrice = (price?: SteamPrice, isFree = false): string => {
  if (isFree) return '免费'
  if (!price) return '暂无价格'
  return toMoney(price.final, 'CNY')
}

export const mapRegionCurrency = (region: string): string => {
  if (region === 'CN') return 'CNY'
  if (region === 'RU') return 'RUB'
  return 'USD'
}

export const formatDateLabel = (iso: string): string => {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
}

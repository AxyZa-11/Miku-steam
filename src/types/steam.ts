export type RegionCode = 'US' | 'CN' | 'RU'

export interface SteamPrice {
  final: number
  initial: number
  discount_percent: number
  currency: string
}

export interface SteamSearchItem {
  id: number
  name: string
  tiny_image: string
  large_capsule_image?: string
  price?: SteamPrice
}

export interface SteamSearchResponse {
  total: number
  items: SteamSearchItem[]
}

export interface SteamAppData {
  steam_appid: number
  name: string
  type: string
  short_description: string
  developers: string[]
  publishers: string[]
  release_date?: {
    coming_soon: boolean
    date: string
  }
  is_free: boolean
  header_image?: string
  background?: string
  detailed_description?: string
  recommendations?: {
    total: number
  }
  price_overview?: SteamPrice
}

export interface SteamAppDetailsEntry {
  success: boolean
  data?: SteamAppData
}

export type SteamAppDetailsResponse = Record<string, SteamAppDetailsEntry>

export interface GamePriceHistoryPoint {
  date: string
  price: number
}

export interface WishlistItem {
  appid: number
  name: string
  image: string
}

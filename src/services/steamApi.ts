import type {
  RegionCode,
  SteamAppData,
  SteamAppDetailsResponse,
  SteamSearchItem,
  SteamSearchResponse,
} from '../types/steam'
import { getMockApp, toSearchResults } from './mockSteamData'

const SEARCH_BASE = '/steam-store/api/storesearch/'
const DETAILS_BASE = '/steam-store/api/appdetails'
const FEATURED_BASE = '/steam-store/api/featuredcategories'

interface FeaturedCategoryItem {
  id: number
  name: string
  small_capsule_image: string
  header_image?: string
  final_price?: number
  original_price?: number
  discount_percent?: number
}

interface FeaturedCategory {
  items?: FeaturedCategoryItem[]
}

interface FeaturedCategoriesResponse {
  specials?: FeaturedCategory
  top_sellers?: FeaturedCategory
  new_releases?: FeaturedCategory
}

export interface HomeCollections {
  mixed: SteamSearchItem[]
  top: SteamSearchItem[]
  specials: SteamSearchItem[]
  newReleases: SteamSearchItem[]
}

const normalizeFeaturedItems = (items: FeaturedCategoryItem[]): SteamSearchItem[] => {
  const result: SteamSearchItem[] = []
  const seen = new Set<number>()

  for (const item of items) {
    if (!item.id || seen.has(item.id)) continue
    seen.add(item.id)

    result.push({
      id: item.id,
      name: item.name,
      tiny_image: item.small_capsule_image,
      large_capsule_image: item.header_image,
      price: {
        final: item.final_price ?? 0,
        initial: item.original_price ?? item.final_price ?? 0,
        discount_percent: item.discount_percent ?? 0,
        currency: 'CNY',
      },
    })
  }

  return result
}

const mergeUnique = (...groups: SteamSearchItem[][]): SteamSearchItem[] => {
  const merged = new Map<number, SteamSearchItem>()
  for (const group of groups) {
    for (const game of group) {
      if (!game?.id || merged.has(game.id)) continue
      merged.set(game.id, game)
    }
  }
  return Array.from(merged.values())
}

export async function searchGames(
  term: string,
  language = 'schinese',
  cc: RegionCode = 'CN',
): Promise<SteamSearchResponse> {
  const url = `${SEARCH_BASE}?term=${encodeURIComponent(term)}&l=${language}&cc=${cc}`
  try {
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error('搜索请求失败，请稍后再试。')
    }

    const data = (await response.json()) as SteamSearchResponse
    if (!data.items || data.items.length === 0) {
      return {
        total: 0,
        items: toSearchResults(term),
      }
    }
    return data
  } catch {
    return {
      total: 0,
      items: toSearchResults(term),
    }
  }
}

export async function getGameDetails(
  appid: number,
  language = 'schinese',
  cc: RegionCode = 'CN',
): Promise<SteamAppData> {
  const url = `${DETAILS_BASE}?appids=${appid}&l=${language}&cc=${cc}`
  try {
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error('详情请求失败，请稍后重试。')
    }

    const data = (await response.json()) as SteamAppDetailsResponse
    const entry = data[String(appid)]
    if (!entry?.success || !entry.data) {
      throw new Error('未找到该游戏详情。')
    }

    return entry.data
  } catch {
    const fallback = getMockApp(appid)
    if (!fallback) {
      throw new Error('未找到该游戏详情。')
    }

    return fallback
  }
}

export async function getFeaturedGamesFromSteam(
  language = 'schinese',
  cc: RegionCode = 'CN',
): Promise<SteamSearchItem[]> {
  const url = `${FEATURED_BASE}?l=${language}&cc=${cc}`
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error('精选列表请求失败。')
  }

  const data = (await response.json()) as FeaturedCategoriesResponse
  const allItems = normalizeFeaturedItems([
    ...(data.specials?.items ?? []),
    ...(data.top_sellers?.items ?? []),
    ...(data.new_releases?.items ?? []),
  ])

  return allItems.slice(0, 30)
}

export async function getHomeCollectionsFromSteam(
  language = 'schinese',
  cc: RegionCode = 'CN',
): Promise<HomeCollections> {
  const url = `${FEATURED_BASE}?l=${language}&cc=${cc}`
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error('首页分类请求失败。')
  }

  const data = (await response.json()) as FeaturedCategoriesResponse
  const specials = normalizeFeaturedItems(data.specials?.items ?? [])
  const topBase = normalizeFeaturedItems(data.top_sellers?.items ?? [])
  const newReleases = normalizeFeaturedItems(data.new_releases?.items ?? [])

  const topExtraTerms = [
    'popular',
    'hot',
    'action',
    'multiplayer',
    'rpg',
    'survival',
    'strategy',
    'indie',
    'simulation',
    '开放世界',
    '生存',
    '角色扮演',
  ]
  const topExtraResults = await Promise.allSettled(
    topExtraTerms.map((term) => searchGames(term, language, cc).then((r) => r.items ?? [])),
  )
  const topExtras = topExtraResults
    .filter((x): x is PromiseFulfilledResult<SteamSearchItem[]> => x.status === 'fulfilled')
    .flatMap((x) => x.value)

  const top = mergeUnique(topBase, topExtras).slice(0, 240)
  const mixed = mergeUnique(top, specials, newReleases).slice(0, 320)

  return {
    mixed,
    top,
    specials,
    newReleases,
  }
}

export async function getExpandedHomeGames(
  language = 'schinese',
  cc: RegionCode = 'CN',
): Promise<SteamSearchItem[]> {
  const defaultTerms = [
    'action',
    'survival',
    'rpg',
    'strategy',
    'multiplayer',
    'indie',
    'simulation',
    'fps',
    '开放世界',
    '生存',
    '角色扮演',
    '策略',
    '射击',
    '动作',
  ]

  const tasks: Promise<SteamSearchItem[]>[] = [
    getFeaturedGamesFromSteam(language, cc),
    ...defaultTerms.map((term) =>
      searchGames(term, language, cc).then((r) => r.items ?? []),
    ),
  ]

  const settled = await Promise.allSettled(tasks)
  const merged = new Map<number, SteamSearchItem>()

  for (const entry of settled) {
    if (entry.status !== 'fulfilled') continue
    for (const game of entry.value) {
      if (!game?.id || merged.has(game.id)) continue
      merged.set(game.id, game)
      if (merged.size >= 240) {
        break
      }
    }
    if (merged.size >= 240) {
      break
    }
  }

  return Array.from(merged.values())
}

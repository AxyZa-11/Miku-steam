import type { SteamSearchItem } from '../types/steam'

interface SteamAppListItem {
  appid: number
  name: string
}

interface SteamAppListResponse {
  applist?: {
    apps?: SteamAppListItem[]
  }
}

let appListCache: SteamAppListItem[] | null = null

const APP_LIST_URL = '/steam-webapi/ISteamApps/GetAppList/v2/'

async function loadAllApps(): Promise<SteamAppListItem[]> {
  if (appListCache) return appListCache

  const response = await fetch(APP_LIST_URL)
  if (!response.ok) {
    throw new Error('获取全部游戏目录失败。')
  }

  const data = (await response.json()) as SteamAppListResponse
  const apps = (data.applist?.apps ?? [])
    .filter((x) => x.name && x.name.trim().length > 0)

  appListCache = apps
  return apps
}

export interface AllGamesPageResult {
  items: SteamSearchItem[]
  total: number
  totalPages: number
}

export async function getAllGamesPage(
  page: number,
  pageSize: number,
  query = '',
): Promise<AllGamesPageResult> {
  const apps = await loadAllApps()

  const q = query.trim().toLowerCase()
  const filtered = q
    ? apps.filter((app) => app.name.toLowerCase().includes(q))
    : apps

  const total = filtered.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(Math.max(page, 1), totalPages)
  const start = (safePage - 1) * pageSize
  const pageApps = filtered.slice(start, start + pageSize)

  return {
    items: pageApps.map((app) => ({
      id: app.appid,
      name: app.name,
      tiny_image: `https://cdn.cloudflare.steamstatic.com/steam/apps/${app.appid}/capsule_sm_120.jpg`,
    })),
    total,
    totalPages,
  }
}

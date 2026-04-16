import type { SteamAppData, SteamSearchItem } from '../types/steam'

const image = (appid: number) => `https://cdn.cloudflare.steamstatic.com/steam/apps/${appid}/capsule_sm_120.jpg`

const mockApps: SteamAppData[] = [
  {
    steam_appid: 252490,
    name: 'Rust',
    type: 'game',
    short_description: '在这个残酷的多人游戏里，唯一的目标就是活下去。',
    developers: ['Facepunch Studios'],
    publishers: ['Facepunch Studios'],
    release_date: { coming_soon: false, date: '2018-02-08' },
    is_free: false,
    header_image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/252490/header.jpg',
    detailed_description: 'Rust 是一款强调生存、建造和 PvP 对抗的多人游戏。',
    recommendations: { total: 123456 },
    price_overview: { final: 9850, initial: 19800, discount_percent: 50, currency: 'CNY' },
  },
  {
    steam_appid: 730,
    name: 'Counter-Strike 2',
    type: 'game',
    short_description: '经典战术射击游戏的全新篇章。',
    developers: ['Valve'],
    publishers: ['Valve'],
    release_date: { coming_soon: false, date: '2023-09-27' },
    is_free: true,
    header_image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/730/header.jpg',
    detailed_description: 'Counter-Strike 2 是经典 CS 系列的最新迭代。',
    recommendations: { total: 999999 },
    price_overview: { final: 0, initial: 0, discount_percent: 0, currency: 'CNY' },
  },
  {
    steam_appid: 570,
    name: 'Dota 2',
    type: 'game',
    short_description: '全球最受欢迎的 MOBA 之一。',
    developers: ['Valve'],
    publishers: ['Valve'],
    release_date: { coming_soon: false, date: '2013-07-09' },
    is_free: true,
    header_image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/570/header.jpg',
    detailed_description: 'Dota 2 是一款高深度的 5v5 团队竞技游戏。',
    recommendations: { total: 888888 },
    price_overview: { final: 0, initial: 0, discount_percent: 0, currency: 'CNY' },
  },
  {
    steam_appid: 108600,
    name: 'Project Zomboid',
    type: 'game',
    short_description: '僵尸末日生存模拟，内容极其丰富。',
    developers: ['The Indie Stone'],
    publishers: ['The Indie Stone'],
    release_date: { coming_soon: false, date: '2013-11-08' },
    is_free: false,
    header_image: 'https://cdn.cloudflare.steamstatic.com/steam/apps/108600/header.jpg',
    detailed_description: 'Project Zomboid 强调深度生存机制与长期经营。',
    recommendations: { total: 45678 },
    price_overview: { final: 15900, initial: 19900, discount_percent: 20, currency: 'CNY' },
  },
]

export function toSearchResults(term: string): SteamSearchItem[] {
  const needle = term.trim().toLowerCase()
  return mockApps
    .filter((app) => app.name.toLowerCase().includes(needle) || app.short_description.toLowerCase().includes(needle) || !needle)
    .map((app) => ({
      id: app.steam_appid,
      name: app.name,
      tiny_image: image(app.steam_appid),
      large_capsule_image: app.header_image,
      price: app.price_overview,
    }))
}

export function getFeaturedGames(): SteamSearchItem[] {
  return toSearchResults('')
}

export function getMockApp(appid: number): SteamAppData | undefined {
  return mockApps.find((app) => app.steam_appid === appid)
}

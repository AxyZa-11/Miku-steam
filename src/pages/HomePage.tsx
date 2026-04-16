import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DiscountFilters } from '../components/DiscountFilters'
import { ErrorCard } from '../components/ErrorCard'
import { GameCard } from '../components/GameCard'
import { LoadingMiku } from '../components/LoadingMiku'
import { TagSearch } from '../components/TagSearch'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { getAllGamesPage } from '../services/catalogApi'
import { getHomeCollectionsFromSteam, searchGames } from '../services/steamApi'
import type { SteamSearchItem } from '../types/steam'
import { useRegion } from '../context/RegionContext'
import { getFeaturedGames } from '../services/mockSteamData'

type HomeTab = 'mixed' | 'top' | 'specials' | 'newReleases' | 'all'

const TAB_LABELS: Record<HomeTab, string> = {
  mixed: '综合推荐',
  top: 'Top 热销',
  specials: '特惠促销',
  newReleases: '新品上架',
  all: '全部游戏',
}

const PAGE_SIZE = 24

const parsePage = (raw: string | null): number => {
  const n = Number(raw)
  if (!Number.isFinite(n) || n < 1) return 1
  return Math.floor(n)
}

const parseTab = (raw: string | null): HomeTab => {
  const tabs: HomeTab[] = ['mixed', 'top', 'specials', 'newReleases', 'all']
  if (raw && tabs.includes(raw as HomeTab)) return raw as HomeTab
  return 'mixed'
}

export function HomePage() {
  const { region } = useRegion()
  const [searchParams, setSearchParams] = useSearchParams()

  const [keyword, setKeyword] = useState(searchParams.get('q') ?? '')
  const [games, setGames] = useState<SteamSearchItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [discountedOnly, setDiscountedOnly] = useState(false)
  const [sortByDiscount, setSortByDiscount] = useState(false)
  const [activeTag, setActiveTag] = useState(searchParams.get('tag') ?? '')
  const [activeTab, setActiveTab] = useState<HomeTab>(parseTab(searchParams.get('tab')))
  const [currentPage, setCurrentPage] = useState(parsePage(searchParams.get('page')))
  const [collections, setCollections] = useState<Record<HomeTab, SteamSearchItem[]>>({
    mixed: getFeaturedGames(),
    top: getFeaturedGames(),
    specials: getFeaturedGames(),
    newReleases: getFeaturedGames(),
    all: [],
  })
  const [allTotal, setAllTotal] = useState(0)
  const [allTotalPages, setAllTotalPages] = useState(1)

  const firstRenderRef = useRef(true)

  useEffect(() => {
    setKeyword(searchParams.get('q') ?? '')
    setActiveTag(searchParams.get('tag') ?? '')
    setActiveTab(parseTab(searchParams.get('tab')))
    setCurrentPage(parsePage(searchParams.get('page')))
  }, [searchParams])

  const debouncedKeyword = useDebouncedValue(keyword, 500)
  const combinedQuery = `${debouncedKeyword.trim()} ${activeTag}`.trim()

  useEffect(() => {
    const params = new URLSearchParams()
    if (keyword.trim()) params.set('q', keyword.trim())
    if (activeTag.trim()) params.set('tag', activeTag.trim())
    if (!combinedQuery && activeTab !== 'mixed') params.set('tab', activeTab)
    if (currentPage > 1) params.set('page', String(currentPage))
    setSearchParams(params, { replace: true })
  }, [keyword, activeTag, activeTab, currentPage, combinedQuery, setSearchParams])

  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false
      return
    }
    setCurrentPage(1)
  }, [combinedQuery, region, activeTab, discountedOnly, sortByDiscount])

  useEffect(() => {
    if (combinedQuery) {
      let cancelled = false
      setLoading(true)
      setError('')

      searchGames(combinedQuery, 'schinese', region)
        .then((result) => {
          if (cancelled) return
          setGames(result.items ?? [])
        })
        .catch((err: Error) => {
          if (cancelled) return
          setError(err.message || '搜索失败，请稍后重试。')
        })
        .finally(() => {
          if (!cancelled) setLoading(false)
        })

      return () => {
        cancelled = true
      }
    }

    if (activeTab === 'all') return

    const fallback = getFeaturedGames()
    const fallbackMap: Record<HomeTab, SteamSearchItem[]> = {
      mixed: fallback,
      top: fallback,
      specials: fallback,
      newReleases: fallback,
      all: [],
    }

    let cancelled = false
    setCollections(fallbackMap)
    setGames(fallback)
    setError('')
    setLoading(true)

    getHomeCollectionsFromSteam('schinese', region)
      .then((home) => {
        if (cancelled) return

        const next: Record<HomeTab, SteamSearchItem[]> = {
          mixed: home.mixed.length ? home.mixed : fallback,
          top: home.top.length ? home.top : fallback,
          specials: home.specials.length ? home.specials : fallback,
          newReleases: home.newReleases.length ? home.newReleases : fallback,
          all: [],
        }

        setCollections(next)
        setGames(next[activeTab] ?? fallback)
      })
      .catch(() => {
        if (!cancelled) {
          setCollections(fallbackMap)
          setGames(fallback)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [combinedQuery, region, activeTab])

  useEffect(() => {
    if (combinedQuery || activeTab !== 'all') return

    let cancelled = false
    setLoading(true)
    setError('')

    getAllGamesPage(currentPage, PAGE_SIZE)
      .then((pageData) => {
        if (cancelled) return
        setGames(pageData.items)
        setAllTotal(pageData.total)
        setAllTotalPages(pageData.totalPages)
      })
      .catch((err: Error) => {
        if (cancelled) return
        setError(err.message || '加载全部游戏失败。')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [combinedQuery, activeTab, currentPage])

  useEffect(() => {
    if (combinedQuery || activeTab === 'all') return
    setGames(collections[activeTab] ?? [])
  }, [activeTab, collections, combinedQuery])

  const filteredGames = useMemo(() => {
    let list = [...games]
    if (discountedOnly) {
      list = list.filter((g) => (g.price?.discount_percent ?? 0) > 0)
    }
    if (sortByDiscount) {
      list.sort((a, b) => (b.price?.discount_percent ?? 0) - (a.price?.discount_percent ?? 0))
    }
    return list
  }, [games, discountedOnly, sortByDiscount])

  const isServerPagedAll = !combinedQuery && activeTab === 'all'
  const totalPages = isServerPagedAll ? allTotalPages : Math.max(1, Math.ceil(filteredGames.length / PAGE_SIZE))
  const safePage = Math.min(Math.max(currentPage, 1), totalPages)

  const pagedGames = useMemo(() => {
    if (isServerPagedAll) return filteredGames
    const start = (safePage - 1) * PAGE_SIZE
    return filteredGames.slice(start, start + PAGE_SIZE)
  }, [filteredGames, safePage, isServerPagedAll])

  const pageNumbers = useMemo(() => {
    const pages: number[] = []
    const windowSize = 7
    const half = Math.floor(windowSize / 2)
    let start = Math.max(1, safePage - half)
    let end = Math.min(totalPages, start + windowSize - 1)
    start = Math.max(1, end - windowSize + 1)

    for (let i = start; i <= end; i += 1) {
      pages.push(i)
    }

    return pages
  }, [safePage, totalPages])

  return (
    <section className="space-y-5">
      <div className="miku-panel">
        <h1 className="text-3xl font-black text-miku-ink sm:text-4xl">Steam 游戏价格查询</h1>
        <p className="mt-2 text-slate-700">搜索游戏，查看价格、折扣和详情。</p>
      </div>

      {!keyword.trim() && (
        <div className="miku-panel text-center text-slate-700">
          主页支持分类浏览与翻页；切到“全部游戏”后可持续浏览全量目录。
        </div>
      )}

      {!combinedQuery && (
        <div className="miku-panel flex flex-wrap items-center gap-2 p-3">
          {(Object.keys(TAB_LABELS) as HomeTab[]).map((tab) => (
            <button
              key={tab}
              className={`miku-chip ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {TAB_LABELS[tab]}
            </button>
          ))}
        </div>
      )}

      {!combinedQuery && !loading && (
        <div className="text-sm text-slate-600">
          {isServerPagedAll
            ? `全部游戏共 ${allTotal} 个，第 ${safePage}/${totalPages} 页`
            : `当前分类共 ${filteredGames.length} 个游戏，第 ${safePage}/${totalPages} 页`}
        </div>
      )}

      <TagSearch activeTag={activeTag} onTagChange={setActiveTag} />

      <DiscountFilters
        discountedOnly={discountedOnly}
        onDiscountedOnlyChange={setDiscountedOnly}
        sortByDiscount={sortByDiscount}
        onSortByDiscountChange={setSortByDiscount}
      />

      {loading && <LoadingMiku />}
      {!!error && <ErrorCard message={error} />}

      {!loading && !error && filteredGames.length === 0 && (keyword || activeTag) && (
        <div className="miku-panel text-center text-slate-700">没有找到相关游戏，试试别的关键词。</div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {pagedGames.map((game) => (
          <GameCard key={game.id} game={game} />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="miku-panel flex flex-wrap items-center justify-center gap-2 p-3">
          <button
            className="miku-chip"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          >
            上一页
          </button>

          {pageNumbers[0] > 1 && <span className="px-1 text-slate-500">...</span>}
          {pageNumbers.map((page) => (
            <button
              key={page}
              className={`miku-chip ${page === safePage ? 'active' : ''}`}
              onClick={() => setCurrentPage(page)}
            >
              {page}
            </button>
          ))}
          {pageNumbers[pageNumbers.length - 1] < totalPages && <span className="px-1 text-slate-500">...</span>}

          <button
            className="miku-chip"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          >
            下一页
          </button>
        </div>
      )}
    </section>
  )
}

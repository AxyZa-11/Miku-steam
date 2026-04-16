import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ErrorCard } from '../components/ErrorCard'
import { LoadingMiku } from '../components/LoadingMiku'
import { useRegion } from '../context/RegionContext'
import { useWishlist } from '../hooks/useWishlist'
import { getGameDetails } from '../services/steamApi'
import { getDisplayPrice, toMoney } from '../utils/format'
import type { SteamAppData } from '../types/steam'

export function GameDetailPage() {
  const { appid } = useParams()
  const appIdNumber = Number(appid)
  const { region } = useRegion()
  const { toggle, isInWishlist } = useWishlist()

  const [game, setGame] = useState<SteamAppData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')

  useEffect(() => {
    if (!appIdNumber) return

    let cancelled = false
    setLoading(true)
    setError('')

    getGameDetails(appIdNumber, 'schinese', region)
      .then((data) => {
        if (!cancelled) setGame(data)
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message || '详情加载失败。')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [appIdNumber, region])

  if (!appIdNumber) {
    return <ErrorCard message="无效 appid。" />
  }

  if (loading) return <LoadingMiku />
  if (error) return <ErrorCard message={error} />
  if (!game) return null

  const currentPrice = getDisplayPrice(game.price_overview, game.is_free)
  const discountPercent = game.price_overview?.discount_percent ?? 0
  const hasDiscount = discountPercent > 0
  const originalPriceText = game.price_overview?.initial
    ? toMoney(game.price_overview.initial, 'CNY')
    : '暂无'

  const inWishlist = isInWishlist(game.steam_appid)

  const onToggleWishlist = () => {
    const added = toggle({
      appid: game.steam_appid,
      name: game.name,
      image: game.header_image ?? '',
    })
    setToast(added ? '已加入心愿单' : '已从心愿单移除')
    window.setTimeout(() => setToast(''), 1600)
  }

  return (
    <section className="space-y-5">
      {!!toast && <div className="miku-toast">{toast}</div>}
      <div className="miku-panel">
        <div className="flex flex-col gap-4 md:flex-row">
          <img
            src={game.header_image}
            alt={game.name}
            className="h-40 w-full rounded-2xl object-cover md:w-72"
          />
          <div className="flex-1">
            <h1 className="text-3xl font-black text-miku-ink">{game.name}</h1>
            <p className="mt-2 text-slate-700">{game.short_description || '暂无简介'}</p>
            <div className="mt-4 flex flex-wrap gap-2 text-sm">
              <span className="miku-tag">开发商：{game.developers?.join(' / ') || '未知'}</span>
              <span className="miku-tag">发行日期：{game.release_date?.date || '未知'}</span>
              <span className="miku-tag">用户推荐：{game.recommendations?.total ?? '暂无'}</span>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <p className="ticket-price text-lg">当前价格：{currentPrice}</p>
              <button className="miku-btn" onClick={onToggleWishlist}>
                {inWishlist ? '已收藏，点击移除' : '加入心愿单'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="miku-panel">
        <h2 className="text-2xl font-black text-miku-ink">价格信息</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="miku-tag">当前价格：{currentPrice}</div>
          <div className="miku-tag">折扣：{discountPercent}%</div>
          <div className="miku-tag">原价：{hasDiscount ? originalPriceText : '未打折（与当前价格一致）'}</div>
          <div className="miku-tag">货币：人民币</div>
          <div className="miku-tag">数据来源：Steam Store API（实时）</div>
        </div>
        <p className="mt-3 text-sm text-slate-600">
          说明：Steam 官方未提供公开的历史价格接口，当前页面仅展示可直接获取的实时价格数据。
        </p>
      </div>
    </section>
  )
}

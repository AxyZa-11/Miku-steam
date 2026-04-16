import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ErrorCard } from '../components/ErrorCard'
import { LoadingMiku } from '../components/LoadingMiku'
import { useRegion } from '../context/RegionContext'
import { useWishlist } from '../hooks/useWishlist'
import { getGameDetails } from '../services/steamApi'
import { getDisplayPrice } from '../utils/format'

interface WishlistPrice {
  appid: number
  name: string
  image: string
  priceText: string
}

export function WishlistPage() {
  const { region } = useRegion()
  const { items } = useWishlist()
  const [rows, setRows] = useState<WishlistPrice[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const refresh = async () => {
    if (items.length === 0) {
      setRows([])
      return
    }

    setLoading(true)
    setError('')

    try {
      const details = await Promise.all(
        items.map((item) => getGameDetails(item.appid, 'schinese', region)),
      )
      const mapped = details.map((d) => ({
        appid: d.steam_appid,
        name: d.name,
        image: d.header_image ?? '',
        priceText: getDisplayPrice(d.price_overview, d.is_free),
      }))
      setRows(mapped)
    } catch (err) {
      setError((err as Error).message || '刷新价格失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refresh()
  }, [region, items.length])

  return (
    <section className="space-y-5">
      <div className="miku-panel flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-black text-miku-ink">心愿单价格提醒</h1>
        <button className="miku-btn" onClick={() => void refresh()}>
          手动刷新价格
        </button>
      </div>

      {loading && <LoadingMiku />}
      {!!error && <ErrorCard message={error} />}

      {!loading && items.length === 0 && (
        <div className="miku-panel">心愿单为空，请先添加游戏。</div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {rows.map((row) => (
          <Link key={row.appid} to={`/game/${row.appid}`} className="miku-card flex gap-3 p-4">
            <img src={row.image} alt={row.name} className="h-20 w-32 rounded-xl object-cover" />
            <div>
              <p className="font-bold text-miku-ink">{row.name}</p>
              <p className="mt-2 text-sm text-slate-600">当前价格：{row.priceText}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

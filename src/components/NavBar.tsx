import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { RegionSelector } from './RegionSelector'
import { useRegion } from '../context/RegionContext'

export function NavBar() {
  const { region, setRegion } = useRegion()
  const [search, setSearch] = useState('')
  const navigate = useNavigate()
  const location = useLocation()

  const submit = (event: FormEvent) => {
    event.preventDefault()
    navigate(`/?q=${encodeURIComponent(search)}`)
  }

  return (
    <header className="sticky top-0 z-30 border-b border-white/30 bg-white/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link to="/" className="miku-logo">
          🎤 Miku Price Beat
        </Link>

        <form onSubmit={submit} className="flex min-w-[220px] flex-1 items-center gap-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索游戏名，如 Rust"
            className="miku-input"
          />
          <button className="miku-btn" type="submit">
            搜索
          </button>
        </form>

        <div className="flex items-center gap-2">
          <RegionSelector value={region} onChange={setRegion} />
          <Link to="/forum" className={`miku-chip ${location.pathname.startsWith('/forum') ? 'active' : ''}`}>
            论坛
          </Link>
          <Link to="/wishlist" className={`miku-chip ${location.pathname === '/wishlist' ? 'active' : ''}`}>
            ❤♪ 心愿单
          </Link>
        </div>
      </div>
    </header>
  )
}

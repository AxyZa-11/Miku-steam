import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { NavBar } from './NavBar'

export function Layout({ children }: { children: ReactNode }) {
  const location = useLocation()
  const isForumRoute = location.pathname.startsWith('/forum')

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="miku-bg-shape miku-bg-left" />
      <div className="miku-bg-shape miku-bg-right" />
      <div className="miku-twintail" />

      <NavBar />

      <main className={`relative z-10 mx-auto w-full px-4 py-6 sm:px-6 ${isForumRoute ? 'max-w-7xl' : 'max-w-6xl'}`}>
        {children}
      </main>

      <footer className="relative z-10 mt-8 border-t border-white/40 bg-white/65 px-6 py-5 text-sm text-miku-ink backdrop-blur">
        免责声明：本网站数据来自 Steam 公开接口，仅供学习与查询用途。
      </footer>
    </div>
  )
}

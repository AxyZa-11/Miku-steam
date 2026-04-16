import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <section className="miku-panel text-center">
      <h1 className="text-4xl font-black text-miku-ink">404</h1>
      <p className="mt-2 text-slate-700">这条舞台通道还没有搭建好。</p>
      <Link to="/" className="miku-btn mt-4 inline-flex">
        返回首页
      </Link>
    </section>
  )
}

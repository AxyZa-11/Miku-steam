import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { createThread, getThreads } from '../services/forumStorage'
import { getHomeCollectionsFromSteam } from '../services/steamApi'
import type { ForumThread } from '../types/forum'
import type { SteamSearchItem } from '../types/steam'
import { useRegion } from '../context/RegionContext'

const formatTime = (iso: string) =>
  new Date(iso).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })

export function ForumPage() {
  const { region } = useRegion()
  const [threads, setThreads] = useState<ForumThread[]>(() => getThreads())
  const [title, setTitle] = useState('')
  const [gameName, setGameName] = useState('')
  const [gameAppid, setGameAppid] = useState<number | undefined>(undefined)
  const [author, setAuthor] = useState('')
  const [content, setContent] = useState('')
  const [keyword, setKeyword] = useState('')
  const [topGames, setTopGames] = useState<SteamSearchItem[]>([])

  useEffect(() => {
    let cancelled = false
    getHomeCollectionsFromSteam('schinese', region)
      .then((home) => {
        if (cancelled) return
        setTopGames(home.top.slice(0, 60))
      })
      .catch(() => {
        if (!cancelled) setTopGames([])
      })

    return () => {
      cancelled = true
    }
  }, [region])

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase()
    if (!q) return threads
    return threads.filter((thread) => {
      const hitTitle = thread.title.toLowerCase().includes(q)
      const hitGame = (thread.gameName ?? '').toLowerCase().includes(q)
      const hitBody = thread.content.toLowerCase().includes(q)
      return hitTitle || hitGame || hitBody
    })
  }, [threads, keyword])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return

    createThread({
      title,
      content,
      author,
      gameName,
      gameAppid,
    })

    setThreads(getThreads())
    setTitle('')
    setGameName('')
    setGameAppid(undefined)
    setAuthor('')
    setContent('')
  }

  return (
    <section className="space-y-6">
      <div className="miku-panel p-6 sm:p-7">
        <h1 className="text-4xl font-black text-miku-ink">游戏论坛</h1>
        <p className="mt-2 text-slate-700">可以发帖交流价格信息、购买建议和游戏体验。</p>
      </div>

      <form className="miku-panel space-y-4 p-6 sm:p-7" onSubmit={submit}>
        <h2 className="text-2xl font-bold text-miku-ink">发布新帖子</h2>
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <input
            className="miku-input"
            placeholder="帖子标题（必填）"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            className="miku-input"
            placeholder="游戏名称（选填）"
            value={gameName}
            onChange={(e) => setGameName(e.target.value)}
          />
          <select
            className="miku-input"
            value={gameAppid ?? ''}
            onChange={(e) => {
              const value = e.target.value
              if (!value) {
                setGameAppid(undefined)
                return
              }
              const appid = Number(value)
              const match = topGames.find((g) => g.id === appid)
              setGameAppid(appid)
              if (match?.name) {
                setGameName(match.name)
              }
            }}
          >
            <option value="">绑定 Top 热销游戏（选填）</option>
            {topGames.map((game) => (
              <option key={game.id} value={game.id}>
                {game.name}
              </option>
            ))}
          </select>
          <input
            className="miku-input"
            placeholder="昵称（选填）"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
          />
          <input
            className="miku-input"
            placeholder="搜索帖子标题/内容"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>
        <textarea
          className="miku-input min-h-36 rounded-2xl"
          placeholder="帖子正文（必填）"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <button className="miku-btn text-base" type="submit">
          发布帖子
        </button>
      </form>

      <div className="space-y-4">
        {filtered.map((thread) => (
          <Link key={thread.id} to={`/forum/${thread.id}`} className="miku-card block p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xl font-bold text-miku-ink">{thread.title}</h3>
              <span className="text-sm text-slate-500">{formatTime(thread.createdAt)}</span>
            </div>
            <p className="mt-3 line-clamp-2 text-[15px] text-slate-700">{thread.content}</p>
            <div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-500">
              <span>作者：{thread.author}</span>
              <span>游戏：{thread.gameName || '未指定'}</span>
              <span>绑定：{thread.gameAppid ? `appid ${thread.gameAppid}` : '未绑定'}</span>
              <span>回复：{thread.replies.length}</span>
            </div>
          </Link>
        ))}

        {filtered.length === 0 && (
          <div className="miku-panel text-center text-slate-600">暂无匹配帖子。</div>
        )}
      </div>
    </section>
  )
}

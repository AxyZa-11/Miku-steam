import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { addReply, getThreadById } from '../services/forumStorage'

const formatTime = (iso: string) =>
  new Date(iso).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })

export function ForumThreadPage() {
  const { threadId = '' } = useParams()
  const [version, setVersion] = useState(0)
  const thread = useMemo(() => getThreadById(threadId), [threadId, version])

  const [author, setAuthor] = useState('')
  const [content, setContent] = useState('')

  if (!thread) {
    return (
      <section className="miku-panel space-y-3">
        <p className="text-lg font-bold text-rose-700">帖子不存在</p>
        <Link to="/forum" className="miku-btn inline-flex">
          返回论坛
        </Link>
      </section>
    )
  }

  const submitReply = (e: FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return

    addReply(thread.id, { author, content })
    setAuthor('')
    setContent('')
    setVersion((v) => v + 1)
  }

  return (
    <section className="space-y-6">
      <div className="miku-panel p-6 sm:p-7">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-3xl font-black text-miku-ink">{thread.title}</h1>
          <span className="text-sm text-slate-500">{formatTime(thread.createdAt)}</span>
        </div>
        <div className="mb-4 flex flex-wrap gap-3 text-sm text-slate-600">
          <span>作者：{thread.author}</span>
          <span>游戏：{thread.gameName || '未指定'}</span>
          {thread.gameAppid ? (
            <Link to={`/game/${thread.gameAppid}`} className="miku-chip active">
              查看绑定游戏
            </Link>
          ) : (
            <span>绑定：未绑定</span>
          )}
        </div>
        <p className="whitespace-pre-wrap text-[15px] leading-7 text-slate-800">{thread.content}</p>
      </div>

      <form className="miku-panel space-y-4 p-6 sm:p-7" onSubmit={submitReply}>
        <h2 className="text-2xl font-bold text-miku-ink">回复帖子</h2>
        <input
          className="miku-input"
          placeholder="昵称（选填）"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
        />
        <textarea
          className="miku-input min-h-36 rounded-2xl"
          placeholder="回复内容（必填）"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <button className="miku-btn text-base" type="submit">
          提交回复
        </button>
      </form>

      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-miku-ink">全部回复（{thread.replies.length}）</h2>
        {thread.replies.map((reply) => (
          <article key={reply.id} className="miku-card p-6">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500">
              <span>{reply.author}</span>
              <span>{formatTime(reply.createdAt)}</span>
            </div>
            <p className="whitespace-pre-wrap text-[15px] leading-7 text-slate-800">{reply.content}</p>
          </article>
        ))}
        {thread.replies.length === 0 && (
          <div className="miku-panel text-center text-slate-600">还没有回复，来抢沙发。</div>
        )}
      </div>

      <Link to="/forum" className="miku-btn inline-flex">
        返回论坛列表
      </Link>
    </section>
  )
}

import type {
  CreateReplyInput,
  CreateThreadInput,
  ForumReply,
  ForumThread,
} from '../types/forum'

const STORAGE_KEY = 'steam-forum-threads'

const nowIso = () => new Date().toISOString()
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`

const seedThreads = (): ForumThread[] => [
  {
    id: uid(),
    title: '你最近在玩的折扣神作是什么？',
    content: '想收集一些近期高性价比的游戏，欢迎分享你的购买理由。',
    author: '站长',
    gameName: '通用',
    createdAt: nowIso(),
    replies: [],
  },
]

export function getThreads(): ForumThread[] {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) {
    const seed = seedThreads()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed))
    return seed
  }

  try {
    const parsed = JSON.parse(raw) as ForumThread[]
    return parsed.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
  } catch {
    return []
  }
}

function saveThreads(threads: ForumThread[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(threads))
}

export function createThread(input: CreateThreadInput): ForumThread {
  const threads = getThreads()
  const thread: ForumThread = {
    id: uid(),
    title: input.title.trim(),
    content: input.content.trim(),
    author: input.author.trim() || '匿名用户',
    gameName: input.gameName?.trim(),
    gameAppid: input.gameAppid,
    createdAt: nowIso(),
    replies: [],
  }

  saveThreads([thread, ...threads])
  return thread
}

export function getThreadById(threadId: string): ForumThread | undefined {
  return getThreads().find((thread) => thread.id === threadId)
}

export function addReply(threadId: string, input: CreateReplyInput): ForumReply {
  const threads = getThreads()
  const idx = threads.findIndex((x) => x.id === threadId)
  if (idx < 0) {
    throw new Error('帖子不存在。')
  }

  const reply: ForumReply = {
    id: uid(),
    author: input.author.trim() || '匿名用户',
    content: input.content.trim(),
    createdAt: nowIso(),
  }

  threads[idx] = {
    ...threads[idx],
    replies: [...threads[idx].replies, reply],
  }

  saveThreads(threads)
  return reply
}

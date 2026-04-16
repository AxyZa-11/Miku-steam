export interface ForumReply {
  id: string
  author: string
  content: string
  createdAt: string
}

export interface ForumThread {
  id: string
  title: string
  content: string
  author: string
  gameName?: string
  gameAppid?: number
  createdAt: string
  replies: ForumReply[]
}

export interface CreateThreadInput {
  title: string
  content: string
  author: string
  gameName?: string
  gameAppid?: number
}

export interface CreateReplyInput {
  author: string
  content: string
}

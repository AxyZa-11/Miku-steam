import { useCallback, useEffect, useMemo, useState } from 'react'
import type { WishlistItem } from '../types/steam'

const STORAGE_KEY = 'miku-wishlist'

const readStorage = (): WishlistItem[] => {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return []
  try {
    return JSON.parse(raw) as WishlistItem[]
  } catch {
    return []
  }
}

export function useWishlist() {
  const [items, setItems] = useState<WishlistItem[]>([])

  useEffect(() => {
    setItems(readStorage())
  }, [])

  const persist = useCallback((next: WishlistItem[]) => {
    setItems(next)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  }, [])

  const isInWishlist = useCallback(
    (appid: number) => items.some((item) => item.appid === appid),
    [items],
  )

  const toggle = useCallback(
    (item: WishlistItem) => {
      if (isInWishlist(item.appid)) {
        persist(items.filter((w) => w.appid !== item.appid))
        return false
      }
      persist([...items, item])
      return true
    },
    [isInWishlist, items, persist],
  )

  const ids = useMemo(() => items.map((item) => item.appid), [items])

  return { items, ids, toggle, isInWishlist, setItems: persist }
}

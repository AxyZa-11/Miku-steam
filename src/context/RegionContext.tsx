import { createContext, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { RegionCode } from '../types/steam'

interface RegionContextValue {
  region: RegionCode
  setRegion: (region: RegionCode) => void
}

const RegionContext = createContext<RegionContextValue | undefined>(undefined)

export function RegionProvider({ children }: { children: ReactNode }) {
  const [region, setRegion] = useState<RegionCode>(() => {
    const saved = localStorage.getItem('miku-region') as RegionCode | null
    return saved ?? 'CN'
  })

  const updateRegion = (next: RegionCode) => {
    localStorage.setItem('miku-region', next)
    setRegion(next)
  }

  const value = useMemo(
    () => ({ region, setRegion: updateRegion }),
    [region],
  )

  return <RegionContext.Provider value={value}>{children}</RegionContext.Provider>
}

export function useRegion() {
  const ctx = useContext(RegionContext)
  if (!ctx) {
    throw new Error('useRegion 必须在 RegionProvider 内使用。')
  }
  return ctx
}

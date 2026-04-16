import type { RegionCode } from '../types/steam'

const regions: Array<{ code: RegionCode; label: string }> = [
  { code: 'US', label: '美国区 US' },
  { code: 'CN', label: '中国区 CN' },
  { code: 'RU', label: '俄罗斯区 RU' },
]

interface RegionSelectorProps {
  value: RegionCode
  onChange: (value: RegionCode) => void
}

export function RegionSelector({ value, onChange }: RegionSelectorProps) {
  return (
    <label className="miku-ribbon inline-flex items-center gap-2 text-sm font-semibold text-miku-ink">
      🎵 区域
      <select
        className="rounded-xl border border-miku-main/40 bg-white/85 px-3 py-1.5 outline-none"
        value={value}
        onChange={(e) => onChange(e.target.value as RegionCode)}
      >
        {regions.map((region) => (
          <option key={region.code} value={region.code}>
            {region.label}
          </option>
        ))}
      </select>
    </label>
  )
}

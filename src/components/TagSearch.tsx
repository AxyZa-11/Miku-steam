const TAG_OPTIONS = ['生存', '开放世界', '动作', '角色扮演', '多人', '独立', '策略', '射击']

interface TagSearchProps {
  activeTag: string
  onTagChange: (tag: string) => void
}

export function TagSearch({ activeTag, onTagChange }: TagSearchProps) {
  return (
    <div className="miku-panel flex flex-wrap items-center gap-2 p-4">
      <span className="text-sm font-semibold text-miku-ink">标签查找：</span>
      {TAG_OPTIONS.map((tag) => {
        const active = activeTag === tag
        return (
          <button
            key={tag}
            className={`miku-chip ${active ? 'active' : ''}`}
            onClick={() => onTagChange(active ? '' : tag)}
          >
            {tag}
          </button>
        )
      })}
      {activeTag && (
        <button className="miku-chip" onClick={() => onTagChange('')}>
          清除标签
        </button>
      )}
    </div>
  )
}

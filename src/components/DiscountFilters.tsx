interface DiscountFiltersProps {
  discountedOnly: boolean
  onDiscountedOnlyChange: (value: boolean) => void
  sortByDiscount: boolean
  onSortByDiscountChange: (value: boolean) => void
}

export function DiscountFilters({
  discountedOnly,
  onDiscountedOnlyChange,
  sortByDiscount,
  onSortByDiscountChange,
}: DiscountFiltersProps) {
  return (
    <div className="miku-panel flex flex-wrap items-center gap-3 p-4">
      <button
        className={`miku-chip ${discountedOnly ? 'active' : ''}`}
        onClick={() => onDiscountedOnlyChange(!discountedOnly)}
      >
        🎤 仅看打折
      </button>
      <button
        className={`miku-chip ${sortByDiscount ? 'active' : ''}`}
        onClick={() => onSortByDiscountChange(!sortByDiscount)}
      >
        🟢 按折扣排序
      </button>
    </div>
  )
}

import { Search, X } from 'lucide-react'

interface FoodSearchBarProps {
  value: string
  onChange: (value: string) => void
  onClear: () => void
}

export function FoodSearchBar({ value, onChange, onClear }: FoodSearchBarProps) {
  return (
    <div className="relative w-full">
      <Search
        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-brand-charcoal/45"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search by dish name, restaurant, or cuisine..."
        aria-label="Search restaurants and dishes"
        className="h-11 w-full rounded-xl border border-brand-charcoal/15 bg-brand-white pr-10 pl-10 text-sm text-brand-charcoal shadow-xs placeholder:text-brand-charcoal/45 focus:border-brand-orange focus:outline-none"
      />
      {value.trim().length > 0 ? (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search"
          className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-brand-charcoal/60 transition-colors hover:bg-brand-bg hover:text-brand-charcoal"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  )
}

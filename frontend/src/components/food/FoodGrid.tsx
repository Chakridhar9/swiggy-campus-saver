import { UtensilsCrossed } from 'lucide-react'
import type { FoodDiscoveryItem } from '../../types/food'
import { FoodCard } from './FoodCard'

interface FoodGridProps {
  items: FoodDiscoveryItem[]
  dailyMealLimit: number
  comparedIds: string[]
  onToggleCompare: (item: FoodDiscoveryItem) => void
  onViewDetails: (item: FoodDiscoveryItem) => void
  onResetFilters: () => void
}

export function FoodGrid({
  items,
  dailyMealLimit,
  comparedIds,
  onToggleCompare,
  onViewDetails,
  onResetFilters,
}: FoodGridProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-10 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-orange/12 text-brand-orange">
          <UtensilsCrossed className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-base font-bold text-brand-charcoal">
          No matching dishes found
        </h3>
        <p className="mt-1 text-sm text-brand-charcoal/65">
          Try widening your budget range or clearing active cuisine and
          dietary filters.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-4 rounded-xl bg-brand-orange px-4 py-2 text-xs font-semibold text-brand-white hover:opacity-95"
        >
          Reset all filters
        </button>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => (
        <FoodCard
          key={item.id}
          item={item}
          dailyMealLimit={dailyMealLimit}
          isCompared={comparedIds.includes(item.id)}
          onToggleCompare={onToggleCompare}
          onViewDetails={onViewDetails}
        />
      ))}
    </div>
  )
}

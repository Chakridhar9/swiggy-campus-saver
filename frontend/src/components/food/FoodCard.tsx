import { Check, Clock, Eye, Plus, Star, Utensils } from 'lucide-react'
import { useState } from 'react'
import type { AffordabilityStatus, FoodDiscoveryItem } from '../../types/food'
import { getAffordabilityStatus } from '../../utils/foodFilters'

interface FoodCardProps {
  item: FoodDiscoveryItem
  dailyMealLimit: number
  isCompared: boolean
  onToggleCompare: (item: FoodDiscoveryItem) => void
  onViewDetails: (item: FoodDiscoveryItem) => void
}

const AFFORDABILITY_STYLES: Record<AffordabilityStatus, string> = {
  'Within Budget':
    'bg-brand-success/12 text-brand-success border-brand-success/25',
  'Near Budget Limit':
    'bg-brand-warning/15 text-brand-charcoal border-brand-warning/35',
  'Over Budget': 'bg-red-500/10 text-red-700 border-red-500/25',
}

export function FoodCard({
  item,
  dailyMealLimit,
  isCompared,
  onToggleCompare,
  onViewDetails,
}: FoodCardProps) {
  const [imageError, setImageError] = useState(false)
  const affordability = getAffordabilityStatus(item.price, dailyMealLimit)

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-brand-charcoal/10 bg-brand-white shadow-xs transition-shadow hover:shadow-md">
      <div className="relative h-44 w-full bg-brand-bg">
        {imageError ? (
          <div className="flex h-full w-full items-center justify-center bg-brand-orange/10 text-brand-orange">
            <Utensils className="h-8 w-8" aria-hidden="true" />
          </div>
        ) : (
          <img
            src={item.imageUrl}
            alt={item.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover"
          />
        )}

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {item.isBudgetFriendly ? (
            <span className="rounded-full bg-brand-success px-2.5 py-1 text-[11px] font-semibold text-brand-white shadow-xs">
              Budget-friendly
            </span>
          ) : null}
          <span className="rounded-full bg-brand-white/95 px-2.5 py-1 text-[11px] font-semibold text-brand-charcoal shadow-xs">
            {item.dietary}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-[11px] font-semibold tracking-wide text-brand-charcoal/55 uppercase">
              {item.cuisine} · {item.category}
            </p>
            <h3 className="mt-0.5 truncate text-base font-bold text-brand-charcoal">
              {item.name}
            </h3>
            <p className="truncate text-xs text-brand-charcoal/65">
              {item.restaurant}
            </p>
          </div>
          <span className="shrink-0 text-lg font-bold text-brand-orange">
            ₹{item.price}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3 text-xs font-medium text-brand-charcoal/75">
            <span className="inline-flex items-center gap-1">
              <Star
                className="h-3.5 w-3.5 fill-brand-warning text-brand-warning"
                aria-hidden="true"
              />
              {item.rating.toFixed(1)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock
                className="h-3.5 w-3.5 text-brand-charcoal/60"
                aria-hidden="true"
              />
              {item.deliveryTimeLabel}
            </span>
          </div>

          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${AFFORDABILITY_STYLES[affordability]}`}
          >
            {affordability}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-brand-charcoal/10 pt-3">
          <button
            type="button"
            onClick={() => onViewDetails(item)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 py-2 text-xs font-semibold text-brand-charcoal transition-colors hover:border-brand-charcoal/30 hover:bg-brand-charcoal/5"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            View Details
          </button>

          <button
            type="button"
            onClick={() => onToggleCompare(item)}
            aria-pressed={isCompared}
            className={[
              'inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors',
              isCompared
                ? 'bg-brand-charcoal text-brand-white'
                : 'bg-brand-orange/12 text-brand-orange hover:bg-brand-orange hover:text-brand-white',
            ].join(' ')}
          >
            {isCompared ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Added
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Compare
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  )
}

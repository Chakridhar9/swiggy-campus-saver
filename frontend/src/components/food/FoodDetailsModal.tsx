import { Clock, Star, X } from 'lucide-react'
import { useEffect } from 'react'
import type { FoodDiscoveryItem } from '../../types/food'
import { getAffordabilityStatus } from '../../utils/foodFilters'

interface FoodDetailsModalProps {
  item: FoodDiscoveryItem | null
  dailyMealLimit: number
  isCompared: boolean
  onClose: () => void
  onToggleCompare: (item: FoodDiscoveryItem) => void
}

export function FoodDetailsModal({
  item,
  dailyMealLimit,
  isCompared,
  onClose,
  onToggleCompare,
}: FoodDetailsModalProps) {
  useEffect(() => {
    if (!item) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [item, onClose])

  if (!item) return null

  const affordability = getAffordabilityStatus(item.price, dailyMealLimit)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-charcoal/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="food-details-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-brand-charcoal/10 bg-brand-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-52 w-full bg-brand-bg">
          <img
            src={item.imageUrl}
            alt={item.name}
            className="h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close food details"
            className="absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand-white/95 text-brand-charcoal shadow-sm hover:bg-brand-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-wide text-brand-charcoal/60 uppercase">
                {item.cuisine} · {item.dietary} · {item.category}
              </p>
              <h2
                id="food-details-title"
                className="mt-1 text-xl font-bold text-brand-charcoal"
              >
                {item.name}
              </h2>
              <p className="text-sm text-brand-charcoal/70">
                {item.restaurant}
              </p>
            </div>
            <span className="text-2xl font-bold text-brand-orange">
              ₹{item.price}
            </span>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-brand-charcoal/80">
            {item.description}
          </p>

          <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-brand-bg p-3 text-center text-xs">
            <div>
              <p className="text-brand-charcoal/60">Rating</p>
              <p className="mt-0.5 inline-flex items-center gap-1 font-bold text-brand-charcoal">
                <Star
                  className="h-3.5 w-3.5 fill-brand-warning text-brand-warning"
                  aria-hidden="true"
                />
                {item.rating.toFixed(1)}
              </p>
            </div>
            <div>
              <p className="text-brand-charcoal/60">Est. Time</p>
              <p className="mt-0.5 inline-flex items-center gap-1 font-bold text-brand-charcoal">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {item.deliveryTimeLabel}
              </p>
            </div>
            <div>
              <p className="text-brand-charcoal/60">Affordability</p>
              <p className="mt-0.5 font-bold text-brand-charcoal">
                {affordability}
              </p>
            </div>
          </div>

          <p className="mt-3 text-xs text-brand-charcoal/60">
            Serving info: {item.servingInfo} · Demonstration menu data only.
          </p>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-brand-charcoal/15 px-4 py-2 text-xs font-semibold text-brand-charcoal hover:bg-brand-bg"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => onToggleCompare(item)}
              className="rounded-xl bg-brand-orange px-4 py-2 text-xs font-semibold text-brand-white hover:opacity-95"
            >
              {isCompared ? 'Remove from Comparison' : 'Add to Comparison'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

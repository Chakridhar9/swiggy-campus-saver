import { Award, Clock, Star, Trash2, Utensils } from 'lucide-react'
import { useState } from 'react'
import type { AffordabilityStatus } from '../../types/food'
import type { FoodCostAnalysis } from '../../utils/foodComparison'

interface ComparisonCardsProps {
  analyses: FoodCostAnalysis[]
  recommendedItemId: string | null
  onRemoveItem: (id: string) => void
}

const AFFORDABILITY_CLASSES: Record<AffordabilityStatus, string> = {
  'Within Budget':
    'bg-brand-success/12 text-brand-success border-brand-success/25',
  'Near Budget Limit':
    'bg-brand-warning/15 text-brand-charcoal border-brand-warning/35',
  'Over Budget': 'bg-red-500/10 text-red-700 border-red-500/25',
}

function CardImage({ src, alt }: { src: string; alt: string }) {
  const [hasError, setHasError] = useState(false)

  if (hasError) {
    return (
      <div className="flex h-36 w-full items-center justify-center bg-brand-orange/10 text-brand-orange">
        <Utensils className="h-7 w-7" aria-hidden="true" />
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setHasError(true)}
      className="h-36 w-full object-cover"
    />
  )
}

export function ComparisonCards({
  analyses,
  recommendedItemId,
  onRemoveItem,
}: ComparisonCardsProps) {
  return (
    <section aria-label="Selected food comparison cards" className="space-y-3">
      <h2 className="text-base font-bold text-brand-charcoal sm:text-lg">
        Selected Meals
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {analyses.map((analysis) => {
          const { item, affordability } = analysis
          const isBest = item.id === recommendedItemId

          return (
            <article
              key={item.id}
              className={[
                'flex flex-col overflow-hidden rounded-2xl border bg-brand-white shadow-xs',
                isBest
                  ? 'border-brand-orange ring-2 ring-brand-orange/25'
                  : 'border-brand-charcoal/10',
              ].join(' ')}
            >
              <div className="relative">
                <CardImage src={item.imageUrl} alt={item.name} />
                {isBest ? (
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-brand-orange px-2.5 py-1 text-[11px] font-bold text-brand-white shadow-xs">
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    BEST VALUE FOR YOU
                  </span>
                ) : null}

                <button
                  type="button"
                  onClick={() => onRemoveItem(item.id)}
                  aria-label={`Remove ${item.name} from comparison`}
                  className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-white/95 text-brand-charcoal/75 shadow-xs transition-colors hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-semibold tracking-wide text-brand-charcoal/55 uppercase">
                      {item.cuisine} · {item.dietary}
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

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-brand-charcoal/10 pt-3 text-xs">
                  <div className="flex items-center gap-3 font-medium text-brand-charcoal/75">
                    <span className="inline-flex items-center gap-1">
                      <Star
                        className="h-3.5 w-3.5 fill-brand-warning text-brand-warning"
                        aria-hidden="true"
                      />
                      {item.rating.toFixed(1)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {item.deliveryTimeLabel}
                    </span>
                  </div>

                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${AFFORDABILITY_CLASSES[affordability]}`}
                  >
                    {affordability}
                  </span>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

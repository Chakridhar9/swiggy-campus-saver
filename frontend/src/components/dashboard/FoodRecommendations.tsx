import { Clock, Star, Utensils } from 'lucide-react'
import { useState } from 'react'
import type { FoodRecommendation } from '../../types/dashboard'

interface FoodRecommendationsProps {
  items: FoodRecommendation[]
}

function FoodImage({ src, alt }: { src: string; alt: string }) {
  const [hasError, setHasError] = useState(false)

  if (hasError) {
    return (
      <div className="flex h-40 w-full items-center justify-center bg-brand-orange/10 text-brand-orange">
        <Utensils className="h-8 w-8" aria-hidden="true" />
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setHasError(true)}
      className="h-40 w-full object-cover"
    />
  )
}

export function FoodRecommendations({ items }: FoodRecommendationsProps) {
  return (
    <section aria-label="Food recommendations" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-brand-charcoal sm:text-lg">
            Budget-Friendly Picks
          </h2>
          <p className="text-xs text-brand-charcoal/65">
            Sample meal recommendations tailored to your remaining allowance
            (not live Swiggy listings)
          </p>
        </div>
        <span className="rounded-full bg-brand-charcoal/8 px-3 py-1 text-[11px] font-semibold text-brand-charcoal/75">
          Sample Menu
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {items.map((item) => (
          <article
            key={item.id}
            className="overflow-hidden rounded-2xl border border-brand-charcoal/10 bg-brand-white shadow-xs transition-shadow hover:shadow-md"
          >
            <div className="relative">
              <FoodImage src={item.imageUrl} alt={item.name} />
              <span className="absolute top-3 left-3 rounded-full bg-brand-success px-2.5 py-1 text-[11px] font-semibold text-brand-white shadow-xs">
                {item.badge}
              </span>
            </div>

            <div className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-brand-charcoal">
                    {item.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-brand-charcoal/65">
                    {item.restaurant}
                  </p>
                </div>
                <span className="shrink-0 text-base font-bold text-brand-orange">
                  ₹{item.price}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-brand-charcoal/10 pt-3 text-xs font-medium text-brand-charcoal/75">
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
                  {item.deliveryTime}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

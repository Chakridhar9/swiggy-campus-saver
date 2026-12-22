import { Clock, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import type { FoodDiscoveryItem } from '../../types/food'

interface FoodRecommendationMessageProps {
  items: FoodDiscoveryItem[]
}

export function FoodRecommendationMessage({
  items,
}: FoodRecommendationMessageProps) {
  return (
    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <article
          key={item.id}
          className="flex flex-col justify-between rounded-xl border border-brand-charcoal/10 bg-brand-bg p-3"
        >
          <div>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-[10px] font-semibold tracking-wide text-brand-charcoal/55 uppercase">
                  {item.cuisine} · {item.dietary}
                </p>
                <h3 className="mt-0.5 truncate text-xs font-bold text-brand-charcoal sm:text-sm">
                  {item.name}
                </h3>
                <p className="truncate text-[11px] text-brand-charcoal/65">
                  {item.restaurant}
                </p>
              </div>
              <span className="shrink-0 text-sm font-bold text-brand-orange">
                ₹{item.price}
              </span>
            </div>

            <div className="mt-2.5 flex items-center gap-3 text-[11px] font-medium text-brand-charcoal/75">
              <span className="inline-flex items-center gap-1">
                <Star
                  className="h-3 w-3 fill-brand-warning text-brand-warning"
                  aria-hidden="true"
                />
                {item.rating.toFixed(1)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" aria-hidden="true" />
                {item.deliveryTimeLabel}
              </span>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-brand-charcoal/10 pt-2">
            <Link
              to={ROUTES.DISCOVER}
              className="text-[11px] font-semibold text-brand-orange hover:underline"
            >
              View in Discover
            </Link>
            <Link
              to={`${ROUTES.COMPARE}?ids=${encodeURIComponent(item.id)}`}
              className="text-[11px] font-semibold text-brand-charcoal/75 hover:text-brand-charcoal hover:underline"
            >
              Compare
            </Link>
          </div>
        </article>
      ))}
    </div>
  )
}

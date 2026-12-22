import { ArrowRight, Star, Store } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import type { CampusKitchenRank } from '../../types/insights'

interface AffordableCampusKitchensProps {
  kitchens: CampusKitchenRank[]
}

export function AffordableCampusKitchens({
  kitchens,
}: AffordableCampusKitchensProps) {
  const topKitchens = kitchens.slice(0, 6)

  return (
    <section
      aria-label="Most affordable campus kitchens"
      className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-charcoal/10 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-brand-charcoal sm:text-lg">
              Most Affordable Campus Kitchens
            </h2>
            <span className="rounded-full bg-brand-charcoal/8 px-2.5 py-0.5 text-[11px] font-semibold text-brand-charcoal/75">
              Demonstration Dataset
            </span>
          </div>
          <p className="mt-0.5 text-xs text-brand-charcoal/65">
            Ranked deterministically by rating-to-price value from demonstration
            food items (not live Swiggy data)
          </p>
        </div>

        <Link
          to={ROUTES.DISCOVER}
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand-orange px-3.5 py-2 text-xs font-bold text-brand-white hover:opacity-95"
        >
          <span>View Food</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {topKitchens.length === 0 ? (
        <p className="py-6 text-center text-xs text-brand-charcoal/65">
          Insufficient demonstration restaurant data to compute rankings.
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {topKitchens.map((kitchen) => (
            <article
              key={kitchen.restaurant}
              className="flex flex-col justify-between rounded-xl border border-brand-charcoal/10 bg-brand-bg p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-orange uppercase">
                    Rank #{kitchen.rank}
                  </span>
                  <h3 className="mt-0.5 truncate text-sm font-bold text-brand-charcoal">
                    {kitchen.restaurant}
                  </h3>
                </div>
                <Store
                  className="h-4 w-4 shrink-0 text-brand-charcoal/45"
                  aria-hidden="true"
                />
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-brand-charcoal/10 pt-2.5 text-xs">
                <span className="font-bold text-brand-charcoal">
                  Avg. ₹{kitchen.averagePrice}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-brand-charcoal/80">
                  <Star
                    className="h-3.5 w-3.5 fill-brand-warning text-brand-warning"
                    aria-hidden="true"
                  />
                  {kitchen.rating.toFixed(1)}
                </span>
                <span className="rounded-md bg-brand-white px-2 py-0.5 text-[11px] font-semibold text-brand-success">
                  Score {kitchen.valueScore}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

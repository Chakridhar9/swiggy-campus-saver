import { Award, Star } from 'lucide-react'
import type { FoodCostAnalysis } from '../../utils/foodComparison'

interface ComparisonTableProps {
  analyses: FoodCostAnalysis[]
  recommendedItemId: string | null
}

export function ComparisonTable({
  analyses,
  recommendedItemId,
}: ComparisonTableProps) {
  return (
    <section
      aria-label="Detailed comparison table"
      className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-brand-charcoal sm:text-lg">
            Side-by-Side Comparison
          </h2>
          <p className="text-xs text-brand-charcoal/65">
            Compare menu prices, delivery times, ratings, and demonstration
            discounts
          </p>
        </div>
        <span className="rounded-full bg-brand-charcoal/8 px-3 py-1 text-[11px] font-semibold text-brand-charcoal/75">
          Demo Estimates
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-brand-charcoal/12 bg-brand-bg text-xs font-semibold text-brand-charcoal/70 uppercase">
              <th scope="col" className="px-4 py-3">
                Metric
              </th>
              {analyses.map((analysis) => {
                const isBest = analysis.item.id === recommendedItemId
                return (
                  <th
                    key={analysis.item.id}
                    scope="col"
                    className="px-4 py-3 text-brand-charcoal"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span>{analysis.item.name}</span>
                      {isBest ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-orange px-2 py-0.5 text-[10px] font-bold text-brand-white">
                          <Award className="h-3 w-3" aria-hidden="true" />
                          Best Value
                        </span>
                      ) : null}
                    </div>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-charcoal/10 text-xs sm:text-sm">
            <tr>
              <th
                scope="row"
                className="px-4 py-3 font-semibold text-brand-charcoal/75"
              >
                Menu Price
              </th>
              {analyses.map((a) => (
                <td
                  key={a.item.id}
                  className="px-4 py-3 font-bold text-brand-charcoal"
                >
                  ₹{a.menuPrice}
                </td>
              ))}
            </tr>

            <tr>
              <th
                scope="row"
                className="px-4 py-3 font-semibold text-brand-charcoal/75"
              >
                Restaurant Rating
              </th>
              {analyses.map((a) => (
                <td key={a.item.id} className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 font-semibold text-brand-charcoal">
                    <Star
                      className="h-3.5 w-3.5 fill-brand-warning text-brand-warning"
                      aria-hidden="true"
                    />
                    {a.item.rating.toFixed(1)}
                  </span>
                </td>
              ))}
            </tr>

            <tr>
              <th
                scope="row"
                className="px-4 py-3 font-semibold text-brand-charcoal/75"
              >
                Est. Delivery Time
              </th>
              {analyses.map((a) => (
                <td key={a.item.id} className="px-4 py-3 text-brand-charcoal">
                  {a.item.deliveryTimeLabel}
                </td>
              ))}
            </tr>

            <tr>
              <th
                scope="row"
                className="px-4 py-3 font-semibold text-brand-charcoal/75"
              >
                Cuisine &amp; Preference
              </th>
              {analyses.map((a) => (
                <td key={a.item.id} className="px-4 py-3 text-brand-charcoal">
                  {a.item.cuisine} · {a.item.dietary}
                </td>
              ))}
            </tr>

            <tr>
              <th
                scope="row"
                className="px-4 py-3 font-semibold text-brand-charcoal/75"
              >
                Demo Discount
              </th>
              {analyses.map((a) => (
                <td
                  key={a.item.id}
                  className="px-4 py-3 font-medium text-brand-success"
                >
                  {a.discountLabel}
                </td>
              ))}
            </tr>

            <tr>
              <th
                scope="row"
                className="px-4 py-3 font-semibold text-brand-charcoal/75"
              >
                Budget Compatibility
              </th>
              {analyses.map((a) => (
                <td
                  key={a.item.id}
                  className="px-4 py-3 font-semibold text-brand-charcoal"
                >
                  {a.affordability}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  )
}

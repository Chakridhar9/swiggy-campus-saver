import { Calculator, Wallet } from 'lucide-react'
import type { FoodCostAnalysis } from '../../utils/foodComparison'

interface TotalCostAnalysisProps {
  analyses: FoodCostAnalysis[]
  remainingMonthlyBudget: number
  recommendedItemId: string | null
}

export function TotalCostAnalysis({
  analyses,
  remainingMonthlyBudget,
  recommendedItemId,
}: TotalCostAnalysisProps) {
  return (
    <section
      aria-label="Total cost and budget impact analysis"
      className="space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Calculator
            className="h-5 w-5 text-brand-orange"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-base font-bold text-brand-charcoal sm:text-lg">
              Total Cost &amp; Budget Impact
            </h2>
            <p className="text-xs text-brand-charcoal/65">
              Estimated demonstration breakdown (not live Swiggy cart totals)
            </p>
          </div>
        </div>
        <span className="rounded-full bg-brand-warning/15 px-3 py-1 text-[11px] font-semibold text-brand-charcoal">
          Demonstration Estimates
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {analyses.map((analysis) => {
          const isBest = analysis.item.id === recommendedItemId
          return (
            <article
              key={analysis.item.id}
              className={[
                'rounded-2xl border bg-brand-white p-5 shadow-xs',
                isBest
                  ? 'border-brand-orange/40'
                  : 'border-brand-charcoal/10',
              ].join(' ')}
            >
              <div className="border-b border-brand-charcoal/10 pb-3">
                <h3 className="text-sm font-bold text-brand-charcoal">
                  {analysis.item.name}
                </h3>
                <p className="text-xs text-brand-charcoal/60">
                  {analysis.item.restaurant}
                </p>
              </div>

              <dl className="mt-3 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <dt className="text-brand-charcoal/70">Menu Price</dt>
                  <dd className="font-semibold text-brand-charcoal">
                    ₹{analysis.menuPrice}
                  </dd>
                </div>

                <div className="flex items-center justify-between">
                  <dt className="text-brand-charcoal/70">
                    Est. Delivery Charge (Demo)
                  </dt>
                  <dd className="font-semibold text-brand-charcoal">
                    +₹{analysis.estimatedDeliveryCharge}
                  </dd>
                </div>

                <div className="flex items-center justify-between">
                  <dt className="text-brand-charcoal/70">
                    Applicable Demo Discount
                  </dt>
                  <dd className="font-semibold text-brand-success">
                    -₹{analysis.applicableDiscount}
                  </dd>
                </div>

                <div className="flex items-center justify-between border-t border-brand-charcoal/10 pt-2 text-sm">
                  <dt className="font-bold text-brand-charcoal">
                    Est. Payable Amount
                  </dt>
                  <dd className="font-bold text-brand-orange">
                    ₹{analysis.estimatedPayable}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 rounded-xl bg-brand-bg p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-brand-charcoal/80">
                    <Wallet
                      className="h-3.5 w-3.5 text-brand-success"
                      aria-hidden="true"
                    />
                    Budget Impact
                  </span>
                  <span className="font-bold text-brand-charcoal">
                    {analysis.budgetImpactPercent}% of remaining
                  </span>
                </div>
                <p className="mt-1 text-xs text-brand-charcoal/65">
                  Remaining after order: ₹
                  {analysis.remainingBudgetAfter.toLocaleString('en-IN')} of ₹
                  {remainingMonthlyBudget.toLocaleString('en-IN')}
                </p>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

import { ArrowRight, Lightbulb } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import type {
  SavingsOverviewMetrics,
  SpendingBehaviourSummary,
} from '../../types/insights'

interface AISavingsOpportunityProps {
  behaviour: SpendingBehaviourSummary
  overview: SavingsOverviewMetrics
}

export function AISavingsOpportunity({
  behaviour,
  overview,
}: AISavingsOpportunityProps) {
  const headline = 'Savings Opportunity'
  const explanation =
    behaviour.highestCategory !== 'None'
      ? `Your highest recorded spending is in ${behaviour.highestCategory} (₹${behaviour.highestCategoryAmount.toLocaleString('en-IN')}). You could potentially reduce your food expenditure by choosing lower-priced alternatives and applying eligible demonstration coupons (est. up to ₹${overview.estimatedPotentialSavings.toLocaleString('en-IN')} potential).`
      : 'Start recording your meal expenses to unlock deterministic savings opportunities tailored to your spending habits.'

  return (
    <section
      aria-label="Savings opportunity"
      className="rounded-2xl border border-brand-orange/25 bg-brand-charcoal p-5 text-brand-white shadow-sm sm:p-6"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-orange text-brand-white">
            <Lightbulb className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-bold tracking-wide text-brand-orange uppercase">
                {headline}
              </p>
              <span className="rounded-full bg-brand-white/10 px-2 py-0.5 text-[10px] font-semibold text-brand-white/80">
                Deterministic Analysis
              </span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed font-medium text-brand-white/95 sm:text-base">
              {explanation}
            </p>
          </div>
        </div>

        <Link
          to={ROUTES.DISCOVER}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-orange px-4 py-2.5 text-sm font-semibold text-brand-white hover:opacity-95"
        >
          <span>View Alternatives</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}

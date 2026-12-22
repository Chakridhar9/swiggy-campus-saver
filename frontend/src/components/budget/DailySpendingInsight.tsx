import { ArrowRight, Calculator } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import type { BudgetMetrics } from '../../types/budget'

interface DailySpendingInsightProps {
  metrics: BudgetMetrics
}

export function DailySpendingInsight({ metrics }: DailySpendingInsightProps) {
  const insightMessage =
    metrics.remainingBudget > 0
      ? `Your remaining budget is ₹${metrics.remainingBudget.toLocaleString('en-IN')}. Based on the ${metrics.remainingDaysInMonth} remaining days this month, you can safely spend approximately ₹${metrics.dailySafeSpend.toLocaleString('en-IN')} per day.`
      : `Your monthly budget of ₹${metrics.monthlyBudget.toLocaleString('en-IN')} has been exceeded by ₹${Math.abs(metrics.remainingBudget).toLocaleString('en-IN')}. Consider adjusting your monthly budget or choosing lower-cost meals.`

  return (
    <section
      aria-label="Daily spending calculation insight"
      className="rounded-2xl border border-brand-orange/25 bg-brand-charcoal p-5 text-brand-white shadow-sm sm:p-6"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-orange text-brand-white">
            <Calculator className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold tracking-wide text-brand-orange uppercase">
              Daily Budget Calculation
            </p>
            <p className="mt-1 text-sm leading-relaxed font-medium text-brand-white/95 sm:text-base">
              {insightMessage}
            </p>
          </div>
        </div>

        <Link
          to={ROUTES.DISCOVER}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-orange px-4 py-2.5 text-sm font-semibold text-brand-white hover:opacity-95"
        >
          <span>Discover Food</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}

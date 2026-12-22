import { Activity } from 'lucide-react'
import type { SpendingBehaviourSummary } from '../../types/insights'

interface SpendingBehaviourProps {
  behaviour: SpendingBehaviourSummary
}

export function SpendingBehaviour({ behaviour }: SpendingBehaviourProps) {
  const metrics = [
    {
      label: 'Highest Spending Category',
      value:
        behaviour.highestCategory === 'None'
          ? 'No data'
          : `${behaviour.highestCategory} (₹${behaviour.highestCategoryAmount.toLocaleString('en-IN')})`,
    },
    {
      label: 'Avg. Daily Spending (Active Days)',
      value: `₹${behaviour.averageDailySpending.toLocaleString('en-IN')}/day`,
    },
    {
      label: 'Avg. Transaction Value',
      value: `₹${behaviour.averageTransactionValue.toLocaleString('en-IN')}`,
    },
    {
      label: 'Budget Utilisation',
      value: `${behaviour.budgetUtilisationPercent}%`,
    },
  ]

  return (
    <section
      aria-label="Spending behaviour analysis"
      className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex items-center gap-2 border-b border-brand-charcoal/10 pb-3">
        <Activity className="h-4 w-4 text-brand-orange" aria-hidden="true" />
        <h2 className="text-base font-bold text-brand-charcoal sm:text-lg">
          Spending Behaviour Analysis
        </h2>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => (
          <div key={metric.label} className="rounded-xl bg-brand-bg p-3.5">
            <p className="text-[11px] font-medium text-brand-charcoal/65">
              {metric.label}
            </p>
            <p className="mt-1 text-base font-bold text-brand-charcoal">
              {metric.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 space-y-1.5 rounded-xl border border-brand-charcoal/10 bg-brand-bg/60 p-4 text-xs sm:text-sm">
        <p className="font-semibold text-brand-charcoal">
          {behaviour.patternSummary}
        </p>
        {behaviour.monthlyComparisonNote ? (
          <p className="text-brand-charcoal/75">
            {behaviour.monthlyComparisonNote}
          </p>
        ) : null}
      </div>
    </section>
  )
}

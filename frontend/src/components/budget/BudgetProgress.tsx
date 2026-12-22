import type { BudgetHealthStatus, BudgetMetrics } from '../../types/budget'

interface BudgetProgressProps {
  metrics: BudgetMetrics
}

const STATUS_CONFIG: Record<
  BudgetHealthStatus,
  { label: string; barClass: string; badgeClass: string }
> = {
  healthy: {
    label: 'Healthy Budget Usage',
    barClass: 'bg-brand-success',
    badgeClass: 'bg-brand-success/12 text-brand-success',
  },
  warning: {
    label: 'Approaching Budget Limit',
    barClass: 'bg-brand-orange',
    badgeClass: 'bg-brand-orange/15 text-brand-orange',
  },
  exceeded: {
    label: 'Budget Exceeded',
    barClass: 'bg-red-600',
    badgeClass: 'bg-red-500/12 text-red-700',
  },
}

export function BudgetProgress({ metrics }: BudgetProgressProps) {
  const config = STATUS_CONFIG[metrics.status]
  const barWidth = Math.min(100, Math.max(0, metrics.utilisationPercent))

  return (
    <section
      aria-label="Budget utilisation progress"
      className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-brand-charcoal sm:text-lg">
            Budget Utilisation
          </h2>
          <p className="mt-0.5 text-xs text-brand-charcoal/65">
            Calculated dynamically from your recorded expenses
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${config.badgeClass}`}
        >
          {config.label} · {metrics.utilisationPercent}%
        </span>
      </div>

      <div className="mt-4">
        <div
          role="progressbar"
          aria-valuenow={metrics.utilisationPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Monthly budget utilisation percentage"
          className="h-3.5 w-full overflow-hidden rounded-full bg-brand-bg"
        >
          <div
            className={`h-full rounded-full transition-all duration-500 ${config.barClass}`}
            style={{ width: `${barWidth}%` }}
          />
        </div>

        <div className="mt-2 flex items-center justify-between text-xs font-medium text-brand-charcoal/70">
          <span>
            Spent: ₹{metrics.totalSpent.toLocaleString('en-IN')}
          </span>
          <span>
            Monthly Cap: ₹{metrics.monthlyBudget.toLocaleString('en-IN')}
          </span>
        </div>
      </div>
    </section>
  )
}

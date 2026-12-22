import { CalendarCheck, PiggyBank, Receipt, Wallet } from 'lucide-react'
import type { BudgetMetrics } from '../../types/budget'

interface BudgetOverviewCardsProps {
  metrics: BudgetMetrics
}

export function BudgetOverviewCards({ metrics }: BudgetOverviewCardsProps) {
  const remainingDisplay =
    metrics.remainingBudget >= 0
      ? `₹${metrics.remainingBudget.toLocaleString('en-IN')}`
      : `-₹${Math.abs(metrics.remainingBudget).toLocaleString('en-IN')}`

  const cards = [
    {
      id: 'monthly-budget',
      title: 'Monthly Budget',
      value: `₹${metrics.monthlyBudget.toLocaleString('en-IN')}`,
      subtext: 'Configured monthly food limit',
      icon: Wallet,
      iconClass: 'bg-brand-charcoal/10 text-brand-charcoal',
      valueClass: 'text-brand-charcoal',
    },
    {
      id: 'total-spent',
      title: 'Total Spent',
      value: `₹${metrics.totalSpent.toLocaleString('en-IN')}`,
      subtext: `${metrics.utilisationPercent}% of monthly budget`,
      icon: Receipt,
      iconClass: 'bg-brand-orange/12 text-brand-orange',
      valueClass: 'text-brand-charcoal',
    },
    {
      id: 'remaining-budget',
      title: 'Remaining Budget',
      value: remainingDisplay,
      subtext:
        metrics.remainingBudget >= 0
          ? 'Available for remaining days'
          : 'Monthly budget exceeded',
      icon: PiggyBank,
      iconClass:
        metrics.status === 'exceeded'
          ? 'bg-red-500/12 text-red-600'
          : 'bg-brand-success/12 text-brand-success',
      valueClass:
        metrics.status === 'exceeded' ? 'text-red-600' : 'text-brand-success',
    },
    {
      id: 'daily-safe-spend',
      title: 'Daily Safe Spend',
      value: `₹${metrics.dailySafeSpend.toLocaleString('en-IN')}/day`,
      subtext: `Across ${metrics.remainingDaysInMonth} remaining days`,
      icon: CalendarCheck,
      iconClass: 'bg-brand-warning/15 text-brand-warning',
      valueClass: 'text-brand-charcoal',
    },
  ]

  return (
    <section aria-label="Budget overview metrics">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <article
              key={card.id}
              className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-brand-charcoal/65 uppercase">
                    {card.title}
                  </p>
                  <p
                    className={`mt-2 text-2xl font-bold tracking-tight ${card.valueClass}`}
                  >
                    {card.value}
                  </p>
                </div>
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.iconClass}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-xs font-medium text-brand-charcoal/65">
                {card.subtext}
              </p>
            </article>
          )
        })}
      </div>
    </section>
  )
}

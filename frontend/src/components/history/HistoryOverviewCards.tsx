import { ArrowUpRight, Calculator, ListOrdered, Receipt } from 'lucide-react'
import type { HistorySummaryStats } from '../../types/history'

interface HistoryOverviewCardsProps {
  stats: HistorySummaryStats
}

export function HistoryOverviewCards({ stats }: HistoryOverviewCardsProps) {
  const cards = [
    {
      id: 'total-transactions',
      label: 'Total Transactions',
      value: String(stats.totalTransactions),
      subtext: 'Recorded meal expenses',
      icon: ListOrdered,
      iconClass: 'bg-brand-charcoal/10 text-brand-charcoal',
    },
    {
      id: 'total-spent',
      label: 'Total Amount Spent',
      value: `₹${stats.totalAmountSpent.toLocaleString('en-IN')}`,
      subtext: 'Across all recorded entries',
      icon: Receipt,
      iconClass: 'bg-brand-orange/12 text-brand-orange',
    },
    {
      id: 'avg-transaction',
      label: 'Average Transaction',
      value: `₹${stats.averageTransactionValue.toLocaleString('en-IN')}`,
      subtext: 'Mean spend per entry',
      icon: Calculator,
      iconClass: 'bg-brand-success/12 text-brand-success',
    },
    {
      id: 'highest-transaction',
      label: 'Highest Transaction',
      value: `₹${stats.highestTransaction.toLocaleString('en-IN')}`,
      subtext: 'Largest single recorded meal',
      icon: ArrowUpRight,
      iconClass: 'bg-brand-warning/15 text-brand-warning',
    },
  ]

  return (
    <section aria-label="Spending history summary">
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
                    {card.label}
                  </p>
                  <p className="mt-2 text-2xl font-bold tracking-tight text-brand-charcoal">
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

import { CheckCircle2, Target } from 'lucide-react'
import type { BudgetProgressData } from '../../types/dashboard'

interface BudgetProgressCardProps {
  data: BudgetProgressData
}

export function BudgetProgressCard({ data }: BudgetProgressCardProps) {
  const spentPercent = Math.min(
    100,
    Math.round((data.amountSpent / data.monthlyBudget) * 100),
  )

  return (
    <section
      aria-label="Monthly budget progress"
      className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-brand-charcoal sm:text-lg">
            Monthly Budget Progress
          </h2>
          <p className="mt-0.5 text-xs text-brand-charcoal/65">
            Track your campus meal allowance against your monthly cap (Demo
            Data)
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-success/12 px-3 py-1 text-xs font-semibold text-brand-success">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          {data.statusLabel}
        </span>
      </div>

      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between text-xs font-semibold">
          <span className="text-brand-charcoal">
            ₹{data.amountSpent.toLocaleString('en-IN')} spent
          </span>
          <span className="text-brand-charcoal/70">
            {spentPercent}% of ₹{data.monthlyBudget.toLocaleString('en-IN')}
          </span>
        </div>

        <div
          role="progressbar"
          aria-valuenow={spentPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Monthly budget spent percentage"
          className="h-3 w-full overflow-hidden rounded-full bg-brand-bg"
        >
          <div
            className="h-full rounded-full bg-brand-orange transition-all duration-500"
            style={{ width: `${spentPercent}%` }}
          />
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 border-t border-brand-charcoal/10 pt-4 sm:grid-cols-3">
        <div className="rounded-xl bg-brand-bg px-4 py-3">
          <p className="text-xs font-medium text-brand-charcoal/65">
            Amount Spent
          </p>
          <p className="mt-1 text-lg font-bold text-brand-charcoal">
            ₹{data.amountSpent.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="rounded-xl bg-brand-bg px-4 py-3">
          <p className="text-xs font-medium text-brand-charcoal/65">
            Remaining Balance
          </p>
          <p className="mt-1 text-lg font-bold text-brand-success">
            ₹{data.remainingBalance.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="rounded-xl bg-brand-bg px-4 py-3">
          <p className="flex items-center gap-1.5 text-xs font-medium text-brand-charcoal/65">
            <Target
              className="h-3.5 w-3.5 text-brand-orange"
              aria-hidden="true"
            />
            Daily Spending Target
          </p>
          <p className="mt-1 text-lg font-bold text-brand-charcoal">
            ₹{data.dailyTarget}/day
            <span className="ml-1.5 text-xs font-normal text-brand-charcoal/60">
              ({data.daysRemaining}d left)
            </span>
          </p>
        </div>
      </div>
    </section>
  )
}

import { Wallet } from 'lucide-react'

interface BudgetIndicatorProps {
  remainingMonthlyBudget: number
  dailyMealLimit: number
}

export function BudgetIndicator({
  remainingMonthlyBudget,
  dailyMealLimit,
}: BudgetIndicatorProps) {
  return (
    <div className="inline-flex items-center gap-3 rounded-xl border border-brand-success/25 bg-brand-success/8 px-3.5 py-2">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-success/15 text-brand-success">
        <Wallet className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="leading-tight">
        <p className="text-[11px] font-medium text-brand-charcoal/70">
          Remaining Budget (Demo)
        </p>
        <p className="text-sm font-bold text-brand-charcoal">
          ₹{remainingMonthlyBudget.toLocaleString('en-IN')}
          <span className="ml-1.5 text-xs font-medium text-brand-success">
            · ₹{dailyMealLimit}/meal target
          </span>
        </p>
      </div>
    </div>
  )
}

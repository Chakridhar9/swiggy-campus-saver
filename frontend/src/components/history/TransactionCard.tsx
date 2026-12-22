import { Eye } from 'lucide-react'
import type { ExpenseRecord } from '../../types/budget'

interface TransactionCardProps {
  transaction: ExpenseRecord
  onSelect: (transaction: ExpenseRecord) => void
}

export function TransactionCard({
  transaction,
  onSelect,
}: TransactionCardProps) {
  return (
    <article className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-4 shadow-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-brand-orange/12 px-2.5 py-0.5 text-[11px] font-semibold text-brand-orange">
              {transaction.category}
            </span>
            <span className="rounded-full bg-brand-charcoal/8 px-2.5 py-0.5 text-[11px] font-semibold text-brand-charcoal/75">
              Recorded Expense
            </span>
          </div>
          <h3 className="mt-2 truncate text-sm font-bold text-brand-charcoal">
            {transaction.title}
          </h3>
          <p className="truncate text-xs text-brand-charcoal/65">
            {transaction.merchant}
          </p>
        </div>

        <span className="shrink-0 text-base font-bold text-brand-charcoal">
          ₹{transaction.amount.toLocaleString('en-IN')}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-brand-charcoal/10 pt-3 text-xs text-brand-charcoal/70">
        <span>
          {transaction.date} · {transaction.paymentMethod}
        </span>
        <button
          type="button"
          onClick={() => onSelect(transaction)}
          className="inline-flex items-center gap-1 font-semibold text-brand-orange hover:underline"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          Details
        </button>
      </div>
    </article>
  )
}

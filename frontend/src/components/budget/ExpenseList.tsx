import { Pencil, Receipt, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { ExpenseRecord } from '../../types/budget'

interface ExpenseListProps {
  expenses: ExpenseRecord[]
  onEdit: (expense: ExpenseRecord) => void
  onDelete: (id: string) => void
  onOpenAddModal: () => void
}

export function ExpenseList({
  expenses,
  onEdit,
  onDelete,
  onOpenAddModal,
}: ExpenseListProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  if (expenses.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-brand-charcoal/20 bg-brand-bg p-8 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-brand-orange/12 text-brand-orange">
          <Receipt className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="mt-3 text-sm font-bold text-brand-charcoal">
          No matching expenses found
        </h3>
        <p className="mt-1 text-xs text-brand-charcoal/65">
          Add a new meal expense or adjust your search and category filters.
        </p>
        <button
          type="button"
          onClick={onOpenAddModal}
          className="mt-4 rounded-xl bg-brand-orange px-4 py-2 text-xs font-semibold text-brand-white hover:opacity-95"
        >
          Add Expense
        </button>
      </div>
    )
  }

  return (
    <div className="divide-y divide-brand-charcoal/10 overflow-hidden rounded-xl border border-brand-charcoal/10 bg-brand-white">
      {expenses.map((expense) => {
        const isConfirming = confirmDeleteId === expense.id
        return (
          <article
            key={expense.id}
            className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="truncate text-sm font-bold text-brand-charcoal">
                  {expense.title}
                </h3>
                <span className="rounded-full bg-brand-orange/12 px-2.5 py-0.5 text-[11px] font-semibold text-brand-orange">
                  {expense.category}
                </span>
              </div>
              <p className="text-xs text-brand-charcoal/70">
                {expense.merchant} · {expense.date} · {expense.paymentMethod}
              </p>
              {expense.description ? (
                <p className="text-xs text-brand-charcoal/55">
                  {expense.description}
                </p>
              ) : null}
            </div>

            <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
              <span className="text-base font-bold text-brand-charcoal">
                ₹{expense.amount.toLocaleString('en-IN')}
              </span>

              {isConfirming ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(expense.id)
                      setConfirmDeleteId(null)
                    }}
                    className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-brand-white hover:bg-red-700"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(null)}
                    className="rounded-lg border border-brand-charcoal/15 px-2.5 py-1.5 text-xs font-semibold text-brand-charcoal hover:bg-brand-bg"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onEdit(expense)}
                    aria-label={`Edit ${expense.title}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-brand-charcoal/12 text-brand-charcoal/75 hover:border-brand-orange hover:text-brand-orange"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(expense.id)}
                    aria-label={`Delete ${expense.title}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-brand-charcoal/12 text-brand-charcoal/75 hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </article>
        )
      })}
    </div>
  )
}

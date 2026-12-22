import { X } from 'lucide-react'
import { useEffect } from 'react'
import type { ExpenseRecord } from '../../types/budget'

interface TransactionDetailsModalProps {
  transaction: ExpenseRecord | null
  onClose: () => void
}

export function TransactionDetailsModal({
  transaction,
  onClose,
}: TransactionDetailsModalProps) {
  useEffect(() => {
    if (!transaction) return
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [transaction, onClose])

  if (!transaction) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-charcoal/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="transaction-details-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-brand-charcoal/10 bg-brand-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-brand-charcoal/10 pb-3">
          <div>
            <span className="inline-flex rounded-full bg-brand-charcoal/8 px-2.5 py-0.5 text-[11px] font-semibold text-brand-charcoal/80">
              Recorded Expense
            </span>
            <h2
              id="transaction-details-title"
              className="mt-1.5 text-lg font-bold text-brand-charcoal"
            >
              {transaction.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close transaction details"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-bg text-brand-charcoal/75 hover:bg-brand-charcoal/10"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <dl className="mt-4 space-y-2.5 text-xs sm:text-sm">
          <div className="flex justify-between gap-2">
            <dt className="text-brand-charcoal/65">Transaction ID</dt>
            <dd className="font-mono text-xs font-semibold text-brand-charcoal">
              {transaction.id}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-brand-charcoal/65">Amount</dt>
            <dd className="font-bold text-brand-orange">
              ₹{transaction.amount.toLocaleString('en-IN')}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-brand-charcoal/65">Restaurant / Merchant</dt>
            <dd className="font-semibold text-brand-charcoal">
              {transaction.merchant}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-brand-charcoal/65">Date</dt>
            <dd className="font-semibold text-brand-charcoal">
              {transaction.date}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-brand-charcoal/65">Category</dt>
            <dd className="font-semibold text-brand-charcoal">
              {transaction.category}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-brand-charcoal/65">Payment Method</dt>
            <dd className="font-semibold text-brand-charcoal">
              {transaction.paymentMethod}
            </dd>
          </div>
          <div className="border-t border-brand-charcoal/10 pt-2.5">
            <dt className="text-brand-charcoal/65">Description</dt>
            <dd className="mt-1 text-brand-charcoal/85">
              {transaction.description ?? 'No description provided.'}
            </dd>
          </div>
        </dl>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-brand-charcoal px-4 py-2 text-xs font-semibold text-brand-white hover:opacity-95"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

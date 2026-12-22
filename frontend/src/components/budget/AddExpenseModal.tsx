import { Loader2, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import {
  EXPENSE_CATEGORIES,
  PAYMENT_METHODS,
} from '../../constants/budgetDemoData'
import type { ApiError } from '../../types/api'
import type { ExpenseRecord, PaymentMethod } from '../../types/budget'
import type { BackendExpenseCreatePayload } from '../../types/financeApi'

interface AddExpenseModalProps {
  isOpen: boolean
  editingExpense: ExpenseRecord | null
  onClose: () => void
  onSave: (
    payload: BackendExpenseCreatePayload,
    existingId?: string,
  ) => Promise<void>
}

const MODAL_CATEGORIES = [
  ...EXPENSE_CATEGORIES.filter((c) => c !== 'Other'),
  'Groceries',
  'Other',
]

export function AddExpenseModal({
  isOpen,
  editingExpense,
  onClose,
  onSave,
}: AddExpenseModalProps) {
  const [amount, setAmount] = useState(
    editingExpense ? String(editingExpense.amount) : '',
  )
  const [category, setCategory] = useState<string>(
    editingExpense?.category ?? 'Lunch',
  )
  const [date, setDate] = useState(
    () => editingExpense?.date ?? new Date().toISOString().slice(0, 10),
  )
  const [merchant, setMerchant] = useState(
    editingExpense?.merchant === 'Manual Entry'
      ? ''
      : (editingExpense?.merchant ?? ''),
  )
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    editingExpense?.paymentMethod ?? 'UPI',
  )
  const [description, setDescription] = useState(
    editingExpense?.description ?? editingExpense?.title ?? '',
  )
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isOpen) return
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isSaving) onClose()
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, isSaving, onClose])

  if (!isOpen) return null

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()

    const parsedAmount = Number(amount)
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Please enter a valid positive amount in INR.')
      return
    }
    if (!date) {
      setError('Please select a valid expense date.')
      return
    }

    setError(null)
    setIsSaving(true)

    try {
      await onSave(
        {
          amount: Number(parsedAmount.toFixed(2)),
          category,
          description: description.trim() || null,
          merchant_name: merchant.trim() || null,
          expense_date: date,
          payment_method: paymentMethod,
        },
        editingExpense?.id,
      )
      onClose()
    } catch (err) {
      const apiErr = err as ApiError
      setError(apiErr.message || 'Unable to save expense.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-charcoal/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="expense-modal-title"
      onClick={() => {
        if (!isSaving) onClose()
      }}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-brand-charcoal/10 bg-brand-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-brand-charcoal/10 pb-3">
          <h2
            id="expense-modal-title"
            className="text-lg font-bold text-brand-charcoal"
          >
            {editingExpense ? 'Edit Expense' : 'Add Manual Expense'}
          </h2>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Close expense modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-bg text-brand-charcoal/75 hover:bg-brand-charcoal/10"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="expense-amount"
                className="block text-xs font-semibold text-brand-charcoal/75"
              >
                Amount (INR) *
              </label>
              <input
                id="expense-amount"
                type="number"
                min={0.01}
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 120"
                className="mt-1 h-10 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-sm font-semibold text-brand-charcoal focus:border-brand-orange focus:bg-brand-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="expense-category"
                className="block text-xs font-semibold text-brand-charcoal/75"
              >
                Category *
              </label>
              <select
                id="expense-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-sm font-semibold text-brand-charcoal focus:border-brand-orange focus:outline-none"
              >
                {MODAL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="expense-date"
                className="block text-xs font-semibold text-brand-charcoal/75"
              >
                Expense Date *
              </label>
              <input
                id="expense-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-sm text-brand-charcoal focus:border-brand-orange focus:bg-brand-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="expense-payment"
                className="block text-xs font-semibold text-brand-charcoal/75"
              >
                Payment Method
              </label>
              <select
                id="expense-payment"
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(e.target.value as PaymentMethod)
                }
                className="mt-1 h-10 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-sm font-semibold text-brand-charcoal focus:border-brand-orange focus:outline-none"
              >
                {PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="expense-merchant"
              className="block text-xs font-semibold text-brand-charcoal/75"
            >
              Restaurant / Merchant Name (Optional)
            </label>
            <input
              id="expense-merchant"
              type="text"
              value={merchant}
              onChange={(e) => setMerchant(e.target.value)}
              placeholder="e.g. Campus Bowl Kitchen"
              className="mt-1 h-10 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-sm text-brand-charcoal focus:border-brand-orange focus:bg-brand-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="expense-description"
              className="block text-xs font-semibold text-brand-charcoal/75"
            >
              Description / Meal Note (Optional)
            </label>
            <textarea
              id="expense-description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Masala Dosa & Coffee"
              className="mt-1 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg p-3 text-sm text-brand-charcoal focus:border-brand-orange focus:bg-brand-white focus:outline-none"
            />
          </div>

          <p className="text-[11px] text-brand-charcoal/60">
            Recorded with source <code>MANUAL</code> (not a verified Swiggy
            order).
          </p>

          {error ? (
            <p role="alert" className="text-xs font-semibold text-red-600">
              {error}
            </p>
          ) : null}

          <div className="flex justify-end gap-2 border-t border-brand-charcoal/10 pt-4">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="rounded-xl border border-brand-charcoal/15 px-4 py-2 text-xs font-semibold text-brand-charcoal hover:bg-brand-bg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-orange px-4 py-2 text-xs font-bold text-brand-white hover:opacity-95 disabled:opacity-60"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  Saving...
                </>
              ) : editingExpense ? (
                'Save Changes'
              ) : (
                'Add Expense'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

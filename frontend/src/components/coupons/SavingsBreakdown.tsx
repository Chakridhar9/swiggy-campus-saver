import { CheckCircle2, Loader2, Receipt, Wallet, X } from 'lucide-react'
import type { CouponEvaluation } from '../../types/coupon'

interface SavingsBreakdownProps {
  cartSubtotal: number
  appliedDiscount: number
  finalSubtotal: number
  selectedEvaluation: CouponEvaluation | null
  remainingBudget: number | null
  feeDisclaimer: string
  isRedeeming?: boolean
  redemptionFeedback?: string | null
  onRemoveSelected: () => void
  onRecordPrototypeRedemption: () => void
}

export function SavingsBreakdown({
  cartSubtotal,
  appliedDiscount,
  finalSubtotal,
  selectedEvaluation,
  remainingBudget,
  feeDisclaimer,
  isRedeeming = false,
  redemptionFeedback,
  onRemoveSelected,
  onRecordPrototypeRedemption,
}: SavingsBreakdownProps) {
  const budgetAfterSubtotal =
    remainingBudget !== null ? remainingBudget - finalSubtotal : null

  return (
    <section
      aria-label="Savings comparison breakdown"
      className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-charcoal/10 pb-3">
        <div className="flex items-center gap-2">
          <Receipt className="h-4 w-4 text-brand-orange" aria-hidden="true" />
          <h2 className="text-sm font-bold text-brand-charcoal sm:text-base">
            Subtotal Savings Breakdown
          </h2>
        </div>

        {selectedEvaluation ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand-success/12 px-2.5 py-1 text-xs font-semibold text-brand-success">
              Applied (Simulation): {selectedEvaluation.coupon.code}
            </span>
            <button
              type="button"
              onClick={onRemoveSelected}
              aria-label="Remove selected coupon"
              className="inline-flex items-center gap-1 rounded-lg border border-brand-charcoal/15 px-2.5 py-1 text-xs font-semibold text-brand-charcoal/75 hover:bg-red-50 hover:text-red-700"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Remove
            </button>
          </div>
        ) : (
          <span className="text-xs font-medium text-brand-charcoal/55">
            No coupon applied
          </span>
        )}
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl bg-brand-bg p-3">
          <dt className="text-[11px] font-medium text-brand-charcoal/65">
            Cart Subtotal
          </dt>
          <dd className="mt-1 text-base font-bold text-brand-charcoal">
            ₹{cartSubtotal.toFixed(2)}
          </dd>
        </div>

        <div className="rounded-xl bg-brand-bg p-3">
          <dt className="text-[11px] font-medium text-brand-charcoal/65">
            Applied Discount
          </dt>
          <dd className="mt-1 text-base font-bold text-brand-success">
            -₹{appliedDiscount.toFixed(2)}
          </dd>
        </div>

        <div className="rounded-xl border border-brand-orange/25 bg-brand-orange/8 p-3">
          <dt className="text-[11px] font-semibold text-brand-orange uppercase">
            Est. Subtotal After Discount
          </dt>
          <dd className="mt-1 text-lg font-bold text-brand-charcoal">
            ₹{finalSubtotal.toFixed(2)}
          </dd>
        </div>

        <div className="rounded-xl bg-brand-bg p-3">
          <dt className="flex items-center gap-1 text-[11px] font-medium text-brand-charcoal/65">
            <Wallet className="h-3 w-3 text-brand-orange" aria-hidden="true" />
            Remaining Budget
          </dt>
          <dd className="mt-1 text-base font-bold text-brand-charcoal">
            {remainingBudget !== null ? `₹${remainingBudget.toFixed(2)}` : 'Not set'}
          </dd>
          {budgetAfterSubtotal !== null ? (
            <p
              className={`mt-0.5 text-[11px] font-medium ${
                budgetAfterSubtotal >= 0 ? 'text-brand-success' : 'text-red-600'
              }`}
            >
              {budgetAfterSubtotal >= 0
                ? `₹${budgetAfterSubtotal.toFixed(2)} left after subtotal`
                : `Exceeds remaining by ₹${Math.abs(budgetAfterSubtotal).toFixed(2)}`}
            </p>
          ) : null}
        </div>
      </dl>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-brand-charcoal/10 pt-3">
        <p className="text-xs text-brand-charcoal/65">{feeDisclaimer}</p>

        {selectedEvaluation ? (
          <button
            type="button"
            disabled={isRedeeming}
            onClick={onRecordPrototypeRedemption}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-charcoal px-4 py-2 text-xs font-semibold text-brand-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isRedeeming ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                Recording...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
                Record Prototype Redemption
              </>
            )}
          </button>
        ) : null}
      </div>

      {redemptionFeedback ? (
        <p
          role="status"
          className="mt-3 rounded-xl border border-brand-success/30 bg-brand-success/10 px-3.5 py-2 text-xs font-semibold text-brand-success"
        >
          {redemptionFeedback}
        </p>
      ) : null}
    </section>
  )
}

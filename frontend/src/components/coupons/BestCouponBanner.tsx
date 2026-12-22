import { Check, Loader2, Sparkles } from 'lucide-react'
import type { BestCouponRecommendation } from '../../types/coupon'

interface BestCouponBannerProps {
  recommendation: BestCouponRecommendation | null
  appliedCouponId: string | null
  isLoading?: boolean
  isApplying?: boolean
  onApplyBest: (couponId: string) => void
}

export function BestCouponBanner({
  recommendation,
  appliedCouponId,
  isLoading = false,
  isApplying = false,
  onApplyBest,
}: BestCouponBannerProps) {
  if (isLoading) {
    return (
      <section
        aria-label="Best offer recommendation loading"
        className="rounded-2xl border border-brand-charcoal/15 bg-brand-white p-5 shadow-xs"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-brand-charcoal/70">
          <Loader2 className="h-4 w-4 animate-spin text-brand-orange" aria-hidden="true" />
          Evaluating eligible coupons with backend optimiser...
        </div>
      </section>
    )
  }

  if (!recommendation) {
    return (
      <section
        aria-label="Best offer recommendation"
        className="rounded-2xl border border-brand-charcoal/15 bg-brand-white p-5 shadow-xs"
      >
        <p className="text-sm font-bold text-brand-charcoal">
          No eligible offers for this cart yet
        </p>
        <p className="mt-1 text-xs text-brand-charcoal/65">
          Increase your cart subtotal or adjust the selected restaurant to unlock
          eligible backend coupons.
        </p>
      </section>
    )
  }

  const { evaluation, explanation } = recommendation
  const isAlreadyApplied = appliedCouponId === evaluation.coupon.id

  return (
    <section
      aria-label="Best offer recommendation"
      className="rounded-2xl border border-brand-orange/30 bg-brand-charcoal p-5 text-brand-white shadow-sm sm:p-6"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-orange px-3 py-1 text-xs font-bold tracking-wide text-brand-white uppercase">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              BEST OFFER FOR YOUR ORDER
            </span>
            <code className="rounded-lg bg-brand-white/15 px-2.5 py-1 text-xs font-bold text-brand-white">
              {evaluation.coupon.code}
            </code>
          </div>

          <p className="text-base font-bold text-brand-white sm:text-lg">
            Save ₹{evaluation.actualSavings.toFixed(2)} with {evaluation.coupon.name}
          </p>
          <p className="text-xs leading-relaxed text-brand-white/80 sm:text-sm">
            {explanation}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onApplyBest(evaluation.coupon.id)}
          disabled={isAlreadyApplied || isApplying}
          className={[
            'inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors sm:text-sm',
            isAlreadyApplied
              ? 'bg-brand-success text-brand-white'
              : 'bg-brand-orange text-brand-white hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60',
          ].join(' ')}
        >
          {isAlreadyApplied ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              Applied
            </>
          ) : isApplying ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Validating...
            </>
          ) : (
            <span>Apply Best Offer</span>
          )}
        </button>
      </div>
    </section>
  )
}

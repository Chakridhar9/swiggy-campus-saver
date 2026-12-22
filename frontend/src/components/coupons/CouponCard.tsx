import { Check, Copy, Eye, Tag } from 'lucide-react'
import { useState } from 'react'
import type {
  CouponEligibilityStatus,
  CouponEvaluation,
} from '../../types/coupon'
import { formatCouponDiscountLabel } from '../../utils/couponOptimizer'

interface CouponCardProps {
  evaluation: CouponEvaluation
  source?: string
  isApplied: boolean
  isBestOffer: boolean
  isApplying?: boolean
  onApply: (couponId: string) => void
  onRemove: () => void
  onViewDetails: (evaluation: CouponEvaluation) => void
}

const STATUS_BADGE_STYLES: Record<CouponEligibilityStatus, string> = {
  Eligible: 'bg-brand-success/12 text-brand-success border-brand-success/25',
  'Minimum order not reached':
    'bg-brand-warning/15 text-brand-charcoal border-brand-warning/35',
  Expired: 'bg-red-500/10 text-red-700 border-red-500/25',
  'Restaurant not applicable':
    'bg-brand-charcoal/10 text-brand-charcoal/75 border-brand-charcoal/20',
}

export function CouponCard({
  evaluation,
  source,
  isApplied,
  isBestOffer,
  isApplying = false,
  onApply,
  onRemove,
  onViewDetails,
}: CouponCardProps) {
  const { coupon, status, isEligible, actualSavings, reason } = evaluation
  const [copied, setCopied] = useState(false)

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(coupon.code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard unavailable in restricted context
    }
  }

  return (
    <article
      className={[
        'flex flex-col justify-between rounded-2xl border bg-brand-white p-5 shadow-xs transition-shadow hover:shadow-sm',
        isApplied
          ? 'border-brand-success ring-2 ring-brand-success/20'
          : isBestOffer && isEligible
            ? 'border-brand-orange/60'
            : 'border-brand-charcoal/10',
      ].join(' ')}
    >
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-lg bg-brand-orange/12 px-2.5 py-1 text-xs font-bold text-brand-orange">
              <Tag className="h-3.5 w-3.5" aria-hidden="true" />
              {formatCouponDiscountLabel(coupon)}
            </span>
            {isBestOffer && isEligible ? (
              <span className="rounded-full bg-brand-charcoal px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-brand-white uppercase">
                Best Offer
              </span>
            ) : null}
          </div>

          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
              STATUS_BADGE_STYLES[status] ??
              'bg-brand-charcoal/10 text-brand-charcoal/75 border-brand-charcoal/20'
            }`}
          >
            {status}
          </span>
        </div>
        {source ? (
          <p className="mt-2 text-[10px] font-semibold uppercase tracking-wide text-brand-charcoal/55">
            Source: {source === 'demo' ? 'Demo Offer' : 'Database'}
          </p>
        ) : null}

        <h3 className="mt-3 text-base font-bold text-brand-charcoal">
          {coupon.name}
        </h3>
        <p className="mt-1 text-xs text-brand-charcoal/70">
          {coupon.description}
        </p>

        <div className="mt-3 flex items-center justify-between rounded-xl bg-brand-bg px-3 py-2">
          <code className="text-xs font-bold tracking-wider text-brand-charcoal">
            {coupon.code}
          </code>
          <button
            type="button"
            onClick={handleCopyCode}
            aria-label={`Copy coupon code ${coupon.code}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-orange hover:underline"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy Code
              </>
            )}
          </button>
        </div>

        <dl className="mt-3 space-y-1 text-xs text-brand-charcoal/70">
          <div className="flex justify-between gap-2">
            <dt>Min. Order</dt>
            <dd className="font-semibold text-brand-charcoal">
              ₹{coupon.minOrderValue}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt>Max Discount</dt>
            <dd className="font-semibold text-brand-charcoal">
              {coupon.maxDiscount !== null ? `₹${coupon.maxDiscount}` : 'None'}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt>Applicable To</dt>
            <dd className="truncate text-right font-semibold text-brand-charcoal">
              {coupon.applicableRestaurant}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt>Expiry Date</dt>
            <dd className="font-semibold text-brand-charcoal">
              {coupon.expiryDate}
            </dd>
          </div>
        </dl>

        <p
          className={[
            'mt-3 text-xs font-medium',
            isEligible ? 'text-brand-success' : 'text-brand-charcoal/70',
          ].join(' ')}
        >
          {reason}
        </p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-brand-charcoal/10 pt-3">
        <button
          type="button"
          onClick={() => onViewDetails(evaluation)}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 py-2 text-xs font-semibold text-brand-charcoal hover:border-brand-charcoal/30"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          Details
        </button>

        {isApplied ? (
          <button
            type="button"
            onClick={onRemove}
            className="inline-flex items-center justify-center rounded-xl bg-brand-success px-3 py-2 text-xs font-semibold text-brand-white hover:opacity-95"
          >
            Applied (Remove)
          </button>
        ) : (
          <button
            type="button"
            disabled={!isEligible || isApplying}
            onClick={() => onApply(coupon.id)}
            className={[
              'inline-flex items-center justify-center rounded-xl px-3 py-2 text-xs font-semibold transition-colors',
              isEligible && !isApplying
                ? 'bg-brand-orange text-brand-white hover:opacity-95'
                : 'cursor-not-allowed bg-brand-charcoal/10 text-brand-charcoal/45',
            ].join(' ')}
          >
            {isApplying
              ? 'Validating...'
              : isEligible
                ? `Apply (-₹${actualSavings.toFixed(2)})`
                : 'Unavailable'}
          </button>
        )}
      </div>
    </article>
  )
}

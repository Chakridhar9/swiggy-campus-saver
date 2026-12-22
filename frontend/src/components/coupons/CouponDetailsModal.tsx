import { Check, Copy, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { CouponEvaluation } from '../../types/coupon'
import { formatCouponDiscountLabel } from '../../utils/couponOptimizer'

interface CouponDetailsModalProps {
  evaluation: CouponEvaluation | null
  isApplied: boolean
  onClose: () => void
  onApply: (couponId: string) => void
  onRemove: () => void
}

export function CouponDetailsModal({
  evaluation,
  isApplied,
  onClose,
  onApply,
  onRemove,
}: CouponDetailsModalProps) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!evaluation) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [evaluation, onClose])

  if (!evaluation) return null

  const { coupon, status, isEligible, reason } = evaluation

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(coupon.code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Ignore clipboard errors
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-charcoal/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="coupon-details-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-brand-charcoal/10 bg-brand-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-wide text-brand-orange uppercase">
              {coupon.category} · {formatCouponDiscountLabel(coupon)}
            </p>
            <h2
              id="coupon-details-title"
              className="mt-1 text-xl font-bold text-brand-charcoal"
            >
              {coupon.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close coupon details"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-bg text-brand-charcoal/75 hover:bg-brand-charcoal/10"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-3 text-sm text-brand-charcoal/80">
          {coupon.description}
        </p>

        <div className="mt-4 flex items-center justify-between rounded-xl bg-brand-bg p-3">
          <div>
            <p className="text-[11px] font-medium text-brand-charcoal/60">
              Demonstration Coupon Code
            </p>
            <code className="text-sm font-bold text-brand-charcoal">
              {coupon.code}
            </code>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-white px-3 py-1.5 text-xs font-semibold text-brand-orange shadow-xs"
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

        <div className="mt-4 rounded-xl border border-brand-charcoal/10 p-3.5 text-xs">
          <p className="font-semibold text-brand-charcoal">
            Eligibility Status: {status}
          </p>
          <p className="mt-1 text-brand-charcoal/70">{reason}</p>
        </div>

        <div className="mt-4">
          <p className="text-xs font-semibold tracking-wide text-brand-charcoal/65 uppercase">
            Terms &amp; Restrictions
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-brand-charcoal/75">
            {coupon.restrictions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-brand-charcoal/15 px-4 py-2 text-xs font-semibold text-brand-charcoal hover:bg-brand-bg"
          >
            Close
          </button>
          {isApplied ? (
            <button
              type="button"
              onClick={() => {
                onRemove()
                onClose()
              }}
              className="rounded-xl bg-brand-charcoal px-4 py-2 text-xs font-semibold text-brand-white"
            >
              Remove Coupon
            </button>
          ) : (
            <button
              type="button"
              disabled={!isEligible}
              onClick={() => {
                onApply(coupon.id)
                onClose()
              }}
              className={[
                'rounded-xl px-4 py-2 text-xs font-semibold',
                isEligible
                  ? 'bg-brand-orange text-brand-white hover:opacity-95'
                  : 'cursor-not-allowed bg-brand-charcoal/10 text-brand-charcoal/45',
              ].join(' ')}
            >
              Apply Coupon
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

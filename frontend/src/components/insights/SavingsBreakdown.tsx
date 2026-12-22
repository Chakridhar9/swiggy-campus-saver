import { Info, ShieldCheck } from 'lucide-react'
import type { SavingsOverviewMetrics } from '../../types/insights'

interface SavingsBreakdownProps {
  overview: SavingsOverviewMetrics
}

export function SavingsBreakdown({ overview }: SavingsBreakdownProps) {
  return (
    <section
      aria-label="Savings breakdown"
      className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex items-center gap-2 border-b border-brand-charcoal/10 pb-3">
        <ShieldCheck
          className="h-4 w-4 text-brand-success"
          aria-hidden="true"
        />
        <h2 className="text-base font-bold text-brand-charcoal sm:text-lg">
          Verified vs. Estimated Savings Breakdown
        </h2>
      </div>

      <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-brand-bg p-4">
          <dt className="text-xs font-semibold text-brand-charcoal/70">
            Verified Coupon Savings
          </dt>
          <dd className="mt-1 text-xl font-bold text-brand-charcoal">
            ₹{overview.verifiedCouponSavings.toLocaleString('en-IN')}
          </dd>
          <p className="mt-1 text-[11px] text-brand-charcoal/60">
            Requires persisted coupon redemption records
          </p>
        </div>

        <div className="rounded-xl bg-brand-bg p-4">
          <dt className="text-xs font-semibold text-brand-charcoal/70">
            Verified Comparison Savings
          </dt>
          <dd className="mt-1 text-xl font-bold text-brand-charcoal">
            ₹{overview.verifiedComparisonSavings.toLocaleString('en-IN')}
          </dd>
          <p className="mt-1 text-[11px] text-brand-charcoal/60">
            Requires verified cheaper-alternative purchase proof
          </p>
        </div>

        <div className="rounded-xl bg-brand-bg p-4">
          <dt className="text-xs font-semibold text-brand-charcoal/70">
            Other Verified Savings
          </dt>
          <dd className="mt-1 text-xl font-bold text-brand-charcoal">
            ₹{overview.otherVerifiedSavings.toLocaleString('en-IN')}
          </dd>
          <p className="mt-1 text-[11px] text-brand-charcoal/60">
            Other audited savings records
          </p>
        </div>

        <div className="rounded-xl border border-dashed border-brand-orange/50 bg-brand-orange/8 p-4">
          <dt className="text-xs font-bold text-brand-orange">
            Estimated Potential Savings
          </dt>
          <dd className="mt-1 text-xl font-bold text-brand-charcoal">
            ₹{overview.estimatedPotentialSavings.toLocaleString('en-IN')}
          </dd>
          <p className="mt-1 text-[11px] text-brand-charcoal/70">
            Projected from eligible offers (not counted as realised)
          </p>
        </div>
      </dl>

      {!overview.hasVerifiedSavingsData ? (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-brand-bg px-4 py-3 text-xs text-brand-charcoal/75">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange"
            aria-hidden="true"
          />
          <p>
            <strong>Transparency Notice:</strong> The current local frontend
            does not persist verified coupon redemptions or completed comparison
            purchases, so verified savings are honestly reported as{' '}
            <strong>₹0</strong>. Future FastAPI backend integration will record
            and verify realised savings without double-counting.
          </p>
        </div>
      ) : null}
    </section>
  )
}

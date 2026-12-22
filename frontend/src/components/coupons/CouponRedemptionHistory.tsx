import { History, RefreshCw } from 'lucide-react'
import type { CouponRedemptionApi } from '../../types/couponApi'

interface CouponRedemptionHistoryProps {
  redemptions: CouponRedemptionApi[]
  isLoading: boolean
  error: string | null
  onRetry: () => void
}

export function CouponRedemptionHistory({
  redemptions,
  isLoading,
  error,
  onRetry,
}: CouponRedemptionHistoryProps) {
  return (
    <section
      aria-label="Coupon redemption history"
      className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-charcoal/10 pb-3">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-brand-orange" aria-hidden="true" />
          <h2 className="text-sm font-bold text-brand-charcoal sm:text-base">
            Prototype Redemption History
          </h2>
        </div>
        <span className="rounded-full bg-brand-charcoal/8 px-3 py-1 text-[11px] font-semibold text-brand-charcoal/75">
          Prototype records only · Not verified Swiggy orders
        </span>
      </div>

      {isLoading ? (
        <p className="py-6 text-center text-xs text-brand-charcoal/65">
          Loading redemption history...
        </p>
      ) : error ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1 font-bold text-brand-orange hover:underline"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      ) : redemptions.length === 0 ? (
        <p className="py-6 text-center text-xs text-brand-charcoal/65">
          No prototype coupon redemptions recorded yet. Apply a coupon and click
          &quot;Record Prototype Redemption&quot; to log one.
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-brand-charcoal/10 text-[11px] uppercase text-brand-charcoal/60">
              <tr>
                <th className="py-2.5 pr-4 font-semibold">Coupon Code</th>
                <th className="py-2.5 pr-4 font-semibold">Subtotal</th>
                <th className="py-2.5 pr-4 font-semibold">Discount</th>
                <th className="py-2.5 pr-4 font-semibold">Final Subtotal</th>
                <th className="py-2.5 pr-4 font-semibold">Status &amp; Source</th>
                <th className="py-2.5 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-charcoal/10">
              {redemptions.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 pr-4 font-bold text-brand-charcoal">
                    <code>{item.coupon_code}</code>
                  </td>
                  <td className="py-3 pr-4 text-brand-charcoal">
                    ₹{Number(item.cart_subtotal).toFixed(2)}
                  </td>
                  <td className="py-3 pr-4 font-semibold text-brand-success">
                    -₹{Number(item.actual_discount).toFixed(2)}
                  </td>
                  <td className="py-3 pr-4 font-bold text-brand-charcoal">
                    ₹{Number(item.final_payable_amount).toFixed(2)}
                  </td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full bg-brand-success/12 px-2 py-0.5 text-[11px] font-semibold text-brand-success">
                      {item.status}
                    </span>{' '}
                    <span className="text-[11px] text-brand-charcoal/60">
                      ({item.source === 'demo' ? 'Demo' : 'Database'})
                    </span>
                  </td>
                  <td className="py-3 text-brand-charcoal/70">
                    {new Date(item.redeemed_at).toLocaleString('en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

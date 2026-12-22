import { Loader2, Sliders, Store } from 'lucide-react'

interface CouponOptimizerProps {
  cartSubtotal: number
  restaurantId: string
  restaurantOptions: string[]
  isOptimising?: boolean
  onOrderAmountChange: (amount: number) => void
  onRestaurantChange: (restaurantId: string) => void
}

const PRESET_AMOUNTS = [99, 149, 199, 300, 500]

export function CouponOptimizer({
  cartSubtotal,
  restaurantId,
  restaurantOptions,
  isOptimising = false,
  onOrderAmountChange,
  onRestaurantChange,
}: CouponOptimizerProps) {
  return (
    <section
      aria-label="Cart coupon optimizer controls"
      className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-charcoal/10 pb-3">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-brand-orange" aria-hidden="true" />
          <h2 className="text-sm font-bold text-brand-charcoal sm:text-base">
            Cart Subtotal &amp; Optimiser
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {isOptimising ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-orange/12 px-3 py-1 text-[11px] font-semibold text-brand-orange">
              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
              Optimising...
            </span>
          ) : null}
          <span className="rounded-full bg-brand-charcoal/8 px-3 py-1 text-[11px] font-semibold text-brand-charcoal/75">
            Subtotal only (excludes fees &amp; taxes)
          </span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="demo-cart-amount"
              className="text-xs font-semibold tracking-wide text-brand-charcoal/70 uppercase"
            >
              Cart Subtotal
            </label>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-brand-charcoal/65">
                ₹
              </span>
              <input
                id="demo-cart-amount-input"
                type="number"
                min={0}
                max={10000}
                step="0.01"
                value={cartSubtotal}
                onChange={(e) => {
                  const parsed = Number(e.target.value)
                  onOrderAmountChange(
                    Number.isFinite(parsed)
                      ? Math.max(0, Math.min(10000, parsed))
                      : 0,
                  )
                }}
                aria-label="Cart subtotal in rupees"
                className="h-8 w-24 rounded-lg border border-brand-charcoal/15 bg-brand-bg px-2 text-right text-sm font-bold text-brand-charcoal focus:border-brand-orange focus:outline-none"
              />
            </div>
          </div>

          <input
            id="demo-cart-amount"
            type="range"
            min={50}
            max={1000}
            step={10}
            value={Math.min(1000, Math.max(50, cartSubtotal))}
            onChange={(e) => onOrderAmountChange(Number(e.target.value))}
            className="mt-3 h-2 w-full cursor-pointer accent-brand-orange"
          />

          <div className="mt-3 flex flex-wrap gap-2">
            {PRESET_AMOUNTS.map((amount) => (
              <button
                key={amount}
                type="button"
                onClick={() => onOrderAmountChange(amount)}
                className={[
                  'rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors',
                  cartSubtotal === amount
                    ? 'bg-brand-orange text-brand-white'
                    : 'bg-brand-bg text-brand-charcoal/75 hover:bg-brand-charcoal/10',
                ].join(' ')}
              >
                ₹{amount}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="demo-cart-restaurant"
            className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-brand-charcoal/70 uppercase"
          >
            <Store className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
            Restaurant Context (Optional)
          </label>
          <select
            id="demo-cart-restaurant"
            value={restaurantId}
            onChange={(e) => onRestaurantChange(e.target.value)}
            className="h-10 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-sm font-semibold text-brand-charcoal focus:border-brand-orange focus:outline-none"
          >
            <option value="">All Restaurants (No specific restaurant)</option>
            {restaurantOptions.map((rest) => (
              <option key={rest} value={rest}>
                {rest}
              </option>
            ))}
          </select>
          <p className="mt-2 text-xs text-brand-charcoal/60">
            Changing the subtotal or restaurant queries the backend optimiser for
            real-time eligibility and best discount ranking.
          </p>
        </div>
      </div>
    </section>
  )
}

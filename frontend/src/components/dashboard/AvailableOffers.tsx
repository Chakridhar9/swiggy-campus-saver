import { Tag } from 'lucide-react'
import type { CouponOffer } from '../../types/dashboard'

interface AvailableOffersProps {
  offers: CouponOffer[]
}

const HIGHLIGHT_STYLES: Record<CouponOffer['highlight'], string> = {
  orange: 'bg-brand-orange/12 text-brand-orange border-brand-orange/25',
  warning: 'bg-brand-warning/15 text-brand-charcoal border-brand-warning/30',
  success: 'bg-brand-success/12 text-brand-success border-brand-success/25',
}

export function AvailableOffers({ offers }: AvailableOffersProps) {
  return (
    <section aria-label="Available demonstration offers" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-brand-charcoal sm:text-lg">
            Available Offers
          </h2>
          <p className="text-xs text-brand-charcoal/65">
            Sample coupon perks to help stretch your monthly food budget
          </p>
        </div>
        <span className="rounded-full bg-brand-warning/15 px-3 py-1 text-[11px] font-semibold text-brand-charcoal">
          Demonstration Offers
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {offers.map((offer) => (
          <article
            key={offer.id}
            className="flex flex-col justify-between rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold ${HIGHLIGHT_STYLES[offer.highlight]}`}
                >
                  <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                  {offer.title}
                </span>
                <code className="rounded-md bg-brand-bg px-2 py-0.5 text-xs font-semibold text-brand-charcoal">
                  {offer.code}
                </code>
              </div>

              <p className="mt-3 text-sm font-medium text-brand-charcoal/85">
                {offer.eligibility}
              </p>
            </div>

            <p className="mt-4 border-t border-brand-charcoal/10 pt-3 text-xs text-brand-charcoal/60">
              {offer.expiry}
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}

import { CheckCircle2, Scale, Sparkles, TicketPercent } from 'lucide-react'
import type { SavingsOverviewMetrics } from '../../types/insights'

interface SavingsOverviewCardsProps {
  overview: SavingsOverviewMetrics
}

export function SavingsOverviewCards({ overview }: SavingsOverviewCardsProps) {
  const verifiedCards = [
    {
      id: 'realised-savings',
      title: 'Actual Realised Savings',
      value: `₹${overview.actualRealisedSavings.toLocaleString('en-IN')}`,
      description: overview.hasVerifiedSavingsData
        ? 'Verified coupon & comparison savings'
        : 'No verified redemptions persisted yet',
      icon: CheckCircle2,
      iconClass: 'bg-brand-success/12 text-brand-success',
    },
    {
      id: 'coupon-savings',
      title: 'Coupon Savings',
      value: `₹${overview.verifiedCouponSavings.toLocaleString('en-IN')}`,
      description: 'Verified redeemed coupon discounts',
      icon: TicketPercent,
      iconClass: 'bg-brand-charcoal/10 text-brand-charcoal',
    },
    {
      id: 'comparison-savings',
      title: 'Comparison Savings',
      value: `₹${overview.verifiedComparisonSavings.toLocaleString('en-IN')}`,
      description: 'Verified cheaper-alternative picks',
      icon: Scale,
      iconClass: 'bg-brand-charcoal/10 text-brand-charcoal',
    },
  ]

  return (
    <section aria-label="Savings overview">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {verifiedCards.map((card) => {
          const Icon = card.icon
          return (
            <article
              key={card.id}
              className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-brand-charcoal/65 uppercase">
                    {card.title}
                  </p>
                  <p className="mt-2 text-2xl font-bold tracking-tight text-brand-charcoal">
                    {card.value}
                  </p>
                </div>
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.iconClass}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-xs font-medium text-brand-charcoal/65">
                {card.description}
              </p>
            </article>
          )
        })}

        <article className="rounded-2xl border-2 border-dashed border-brand-orange/60 bg-brand-orange/8 p-5 shadow-xs">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold tracking-wide text-brand-orange uppercase">
                Est. Potential Savings
              </p>
              <p className="mt-2 text-2xl font-bold tracking-tight text-brand-charcoal">
                ₹{overview.estimatedPotentialSavings.toLocaleString('en-IN')}
              </p>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-orange text-brand-white">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-xs font-semibold text-brand-charcoal/75">
            Estimated from eligible offers (not realised)
          </p>
        </article>
      </div>
    </section>
  )
}

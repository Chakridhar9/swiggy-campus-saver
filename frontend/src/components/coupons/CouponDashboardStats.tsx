import { BadgePercent, CheckCircle2, Sparkles, Ticket } from 'lucide-react'

interface CouponDashboardStatsProps {
  totalCoupons: number
  eligibleCount: number
  bestDiscountAmount: number
  potentialSavings: number
}

export function CouponDashboardStats({
  totalCoupons,
  eligibleCount,
  bestDiscountAmount,
  potentialSavings,
}: CouponDashboardStatsProps) {
  const stats = [
    {
      id: 'available',
      label: 'Available Coupons',
      value: String(totalCoupons),
      subtext: 'Demonstration offers loaded',
      icon: Ticket,
      tone: 'bg-brand-charcoal/10 text-brand-charcoal',
    },
    {
      id: 'eligible',
      label: 'Eligible Coupons',
      value: String(eligibleCount),
      subtext: 'Valid for current demo cart',
      icon: CheckCircle2,
      tone: 'bg-brand-success/12 text-brand-success',
    },
    {
      id: 'best-discount',
      label: 'Best Available Discount',
      value: `₹${bestDiscountAmount}`,
      subtext: 'Highest single-coupon savings',
      icon: BadgePercent,
      tone: 'bg-brand-orange/12 text-brand-orange',
    },
    {
      id: 'potential-savings',
      label: 'Potential Savings',
      value: `₹${potentialSavings}`,
      subtext: 'Estimated demo cart reduction',
      icon: Sparkles,
      tone: 'bg-brand-warning/15 text-brand-warning',
    },
  ]

  return (
    <section aria-label="Coupon overview metrics">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <article
              key={stat.id}
              className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-brand-charcoal/65 uppercase">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-2xl font-bold tracking-tight text-brand-charcoal">
                    {stat.value}
                  </p>
                </div>
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.tone}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-xs font-medium text-brand-charcoal/65">
                {stat.subtext}
              </p>
            </article>
          )
        })}
      </div>
    </section>
  )
}

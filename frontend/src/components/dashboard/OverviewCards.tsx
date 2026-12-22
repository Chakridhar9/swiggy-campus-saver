import { PiggyBank, Receipt, Sparkles, Wallet } from 'lucide-react'
import type { OverviewMetric } from '../../types/dashboard'

interface OverviewCardsProps {
  metrics: OverviewMetric[]
}

const TONE_CLASSES: Record<
  OverviewMetric['tone'],
  { iconBg: string; iconText: string; accentBorder: string }
> = {
  charcoal: {
    iconBg: 'bg-brand-charcoal/10',
    iconText: 'text-brand-charcoal',
    accentBorder: 'border-brand-charcoal/10',
  },
  orange: {
    iconBg: 'bg-brand-orange/12',
    iconText: 'text-brand-orange',
    accentBorder: 'border-brand-orange/20',
  },
  success: {
    iconBg: 'bg-brand-success/12',
    iconText: 'text-brand-success',
    accentBorder: 'border-brand-success/20',
  },
  warning: {
    iconBg: 'bg-brand-warning/15',
    iconText: 'text-brand-warning',
    accentBorder: 'border-brand-warning/25',
  },
}

function MetricIcon({
  name,
  className,
}: {
  name: OverviewMetric['iconName']
  className?: string
}) {
  switch (name) {
    case 'wallet':
      return <Wallet className={className} aria-hidden="true" />
    case 'receipt':
      return <Receipt className={className} aria-hidden="true" />
    case 'piggyBank':
      return <PiggyBank className={className} aria-hidden="true" />
    case 'sparkles':
      return <Sparkles className={className} aria-hidden="true" />
  }
}

export function OverviewCards({ metrics }: OverviewCardsProps) {
  return (
    <section aria-label="Financial overview">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const tone = TONE_CLASSES[metric.tone]
          return (
            <article
              key={metric.id}
              className={`rounded-2xl border bg-brand-white p-5 shadow-xs transition-shadow hover:shadow-sm ${tone.accentBorder}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-brand-charcoal/65 uppercase">
                    {metric.title}
                  </p>
                  <p className="mt-2 text-2xl font-bold tracking-tight text-brand-charcoal sm:text-3xl">
                    {metric.amount}
                  </p>
                </div>
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone.iconBg} ${tone.iconText}`}
                >
                  <MetricIcon name={metric.iconName} className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-3 text-xs font-medium text-brand-charcoal/65">
                {metric.description}
              </p>
            </article>
          )
        })}
      </div>
    </section>
  )
}

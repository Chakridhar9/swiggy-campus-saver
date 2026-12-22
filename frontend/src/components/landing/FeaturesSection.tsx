import {
  Search,
  Bot,
  TicketPercent,
  Wallet,
  Scale,
  BarChart3,
} from 'lucide-react'

const FEATURES = [
  {
    icon: Search,
    title: 'Smart Food Discovery',
    description:
      'Find restaurants and dishes based on your budget, food preferences and availability.',
  },
  {
    icon: Bot,
    title: 'AI Savings Assistant',
    description:
      'Ask natural-language questions about affordable meals and your spending.',
  },
  {
    icon: TicketPercent,
    title: 'Smart Coupon Optimisation',
    description:
      'Identify applicable discounts and compare actual savings.',
  },
  {
    icon: Wallet,
    title: 'Student Budget Management',
    description:
      'Set monthly and daily spending limits and monitor your expenses.',
  },
  {
    icon: Scale,
    title: 'Food Comparison',
    description:
      'Compare available restaurant and dish information to make informed decisions.',
  },
  {
    icon: BarChart3,
    title: 'Savings Insights',
    description:
      'Understand spending patterns, budget utilisation and potential savings.',
  },
]

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="border-b border-slate-200/70 bg-brand-bg py-16 sm:py-20 dark:border-slate-800"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-orange">
            Core Capabilities
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-brand-charcoal sm:text-4xl dark:text-slate-100">
            Everything You Need to Eat Smart
          </h2>
          <p className="mt-3 text-base text-brand-charcoal/70 dark:text-slate-400">
            Six focused tools working together to help you plan meals, compare prices, and keep
            your monthly food budget on track.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon
            return (
              <article
                key={feature.title}
                className="flex flex-col rounded-2xl border border-slate-200 bg-brand-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-brand-orange/50 hover:shadow-md dark:border-slate-800 dark:bg-slate-800"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-brand-orange dark:bg-orange-950/40">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-brand-charcoal dark:text-slate-100">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-charcoal/75 dark:text-slate-300">
                  {feature.description}
                </p>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

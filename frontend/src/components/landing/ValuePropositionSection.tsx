import { Compass, PiggyBank, ShieldCheck } from 'lucide-react'

const VALUE_PILLARS = [
  {
    icon: Compass,
    title: 'Discover affordable food.',
    description:
      'Filter dishes and campus kitchens by price, dietary preference, and real-time availability without endless scrolling.',
    accent: 'bg-orange-50 text-brand-orange dark:bg-orange-950/40',
  },
  {
    icon: PiggyBank,
    title: 'Make smarter savings decisions.',
    description:
      'Compare menu options side by side and evaluate which eligible coupon actually delivers the lowest payable amount.',
    accent: 'bg-emerald-50 text-brand-success dark:bg-emerald-950/40',
  },
  {
    icon: ShieldCheck,
    title: 'Stay in control of your spending.',
    description:
      'Set monthly and daily food limits, log meals quickly, and see your remaining safe daily spend before ordering.',
    accent: 'bg-slate-100 text-brand-charcoal dark:bg-slate-700/60 dark:text-slate-200',
  },
]

export function ValuePropositionSection() {
  return (
    <section className="border-b border-slate-200/70 bg-brand-white py-16 sm:py-20 dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-orange">
            Why Campus Saver
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-brand-charcoal sm:text-4xl dark:text-slate-100">
            Your Food Budget. Your Savings. Your Choice.
          </h2>
          <p className="mt-3 text-base text-brand-charcoal/70 dark:text-slate-400">
            Designed around the everyday food decisions college students make—from hostel lunches
            to late-night study snacks.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {VALUE_PILLARS.map((pillar) => {
            const Icon = pillar.icon
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-slate-200 bg-brand-bg p-7 transition hover:border-brand-orange/40 hover:shadow-sm dark:border-slate-800 dark:bg-slate-800/70"
              >
                <div
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${pillar.accent}`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-brand-charcoal dark:text-slate-100">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-brand-charcoal/75 dark:text-slate-300">
                  {pillar.description}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

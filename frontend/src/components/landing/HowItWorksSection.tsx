import { SlidersHorizontal, SearchCheck, TrendingUp } from 'lucide-react'

const STEPS = [
  {
    number: '01',
    icon: SlidersHorizontal,
    title: 'Set Your Budget',
    description: 'Create your student profile and define your food spending limits.',
  },
  {
    number: '02',
    icon: SearchCheck,
    title: 'Discover Smartly',
    description: 'Find food that matches your budget and preferences.',
  },
  {
    number: '03',
    icon: TrendingUp,
    title: 'Track and Save',
    description: 'Manage your expenses and understand your savings.',
  },
]

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-b border-slate-200/70 bg-brand-white py-16 sm:py-20 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-orange">
            How It Works
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-brand-charcoal sm:text-4xl dark:text-slate-100">
            Three Simple Steps to Smarter Food Spending
          </h2>
        </div>

        <div className="relative mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          {STEPS.map((step) => {
            const Icon = step.icon
            return (
              <div
                key={step.number}
                className="relative flex flex-col items-start rounded-2xl border border-slate-200 bg-brand-bg p-7 dark:border-slate-800 dark:bg-slate-800/70"
              >
                <div className="flex w-full items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-orange text-white shadow-xs">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-display text-3xl font-extrabold text-brand-charcoal/15 dark:text-slate-600">
                    {step.number}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-xl font-bold text-brand-charcoal dark:text-slate-100">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-charcoal/75 dark:text-slate-300">
                  {step.description}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

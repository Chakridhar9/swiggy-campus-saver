import { CheckCircle2 } from 'lucide-react'

const STUDENT_SCENARIOS = [
  {
    title: 'Finding meals within a limited budget',
    detail:
      'Filter options under ₹120 or ₹150 before you get hungry so you never overspend on impulse.',
  },
  {
    title: 'Avoiding unnecessary food expenses',
    detail:
      'Compare dish prices side by side and spot better-value alternatives when a favourite restaurant is pricey.',
  },
  {
    title: 'Finding useful coupons',
    detail:
      'Check minimum order rules and discount caps upfront instead of guessing which promo code saves more.',
  },
  {
    title: 'Understanding monthly food spending',
    detail:
      'See how breakfast, lunch, dinner, and snacks add up across the week and month.',
  },
  {
    title: 'Making better food decisions',
    detail:
      'Balance nutrition, dietary preferences, delivery time, and remaining daily safe spend in one place.',
  },
]

export function StudentCentricSection() {
  return (
    <section
      id="about"
      className="border-b border-slate-200/70 bg-brand-white py-16 sm:py-20 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-orange">
            Built For Campus Life
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-brand-charcoal sm:text-4xl dark:text-slate-100">
            Made for the Way Students Eat
          </h2>
          <p className="mt-4 text-base leading-relaxed text-brand-charcoal/75 dark:text-slate-300">
            Between classes, hostel schedules, and monthly allowances, eating well on a student
            budget takes practical tools—not complicated spreadsheets.
          </p>

          <div className="mt-7 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
            <img
              src="https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=800&q=80"
              alt="Crispy South Indian masala dosa served with chutney and sambar"
              className="aspect-[16/10] w-full object-cover"
              loading="lazy"
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="space-y-4">
            {STUDENT_SCENARIOS.map((scenario) => (
              <div
                key={scenario.title}
                className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-brand-bg p-5 dark:border-slate-800 dark:bg-slate-800/70"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-success" />
                <div>
                  <h3 className="font-display text-base font-bold text-brand-charcoal dark:text-slate-100">
                    {scenario.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-brand-charcoal/75 dark:text-slate-300">
                    {scenario.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

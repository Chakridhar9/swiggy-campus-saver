import { Star, Clock, Wallet, TrendingDown, CheckCircle2 } from 'lucide-react'

const PREVIEW_DISHES = [
  {
    name: 'Veg Rice Bowl',
    restaurant: 'Campus Bowl Kitchen (Sample)',
    price: '₹119',
    rating: '4.4',
    eta: '22–28 mins',
    image:
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80',
  },
  {
    name: 'Chicken Rice Bowl',
    restaurant: 'Hostel Hub Grill (Sample)',
    price: '₹139',
    rating: '4.6',
    eta: '25–30 mins',
    image:
      'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=500&q=80',
  },
  {
    name: 'Veg Combo',
    restaurant: 'Annapurna Mess Express (Sample)',
    price: '₹145',
    rating: '4.3',
    eta: '20–25 mins',
    image:
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=500&q=80',
  },
]

export function ProductPreviewSection() {
  return (
    <section className="border-b border-slate-200/70 bg-brand-bg py-16 sm:py-20 dark:border-slate-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-orange">
            Product Preview
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-brand-charcoal sm:text-4xl dark:text-slate-100">
            Take Control of Your Campus Food Budget
          </h2>
          <p className="mt-3 text-base text-brand-charcoal/70 dark:text-slate-400">
            See your monthly budget, spending progress, and budget-friendly meal options in one
            clean workspace.
          </p>
        </div>

        {/* Dashboard Preview Frame */}
        <div className="mt-12 rounded-3xl border border-slate-200 bg-brand-white p-5 shadow-md sm:p-8 dark:border-slate-800 dark:bg-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-700">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-brand-orange" />
              <span className="font-display text-sm font-bold text-brand-charcoal dark:text-slate-100">
                Swiggy Campus Saver · Dashboard Preview
              </span>
            </div>
            <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300">
              Sample Preview Data
            </span>
          </div>

          {/* Summary Metrics */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-brand-bg p-4 dark:border-slate-700 dark:bg-slate-900/60">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Monthly Budget (Sample)
                </span>
                <Wallet className="h-4 w-4 text-brand-orange" />
              </div>
              <p className="mt-2 font-display text-2xl font-bold text-brand-charcoal dark:text-slate-100">
                ₹4,000
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-brand-bg p-4 dark:border-slate-700 dark:bg-slate-900/60">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Amount Spent (Sample)
                </span>
                <TrendingDown className="h-4 w-4 text-brand-charcoal dark:text-slate-300" />
              </div>
              <p className="mt-2 font-display text-2xl font-bold text-brand-charcoal dark:text-slate-100">
                ₹2,450
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800/60 dark:bg-emerald-950/30">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
                  Remaining Budget (Sample)
                </span>
                <CheckCircle2 className="h-4 w-4 text-brand-success" />
              </div>
              <p className="mt-2 font-display text-2xl font-bold text-brand-success">
                ₹1,550
              </p>
            </div>
          </div>

          {/* Budget Progress */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-brand-bg p-4 sm:p-5 dark:border-slate-700 dark:bg-slate-900/60">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-semibold text-brand-charcoal dark:text-slate-100">
                Monthly Budget Utilisation (Sample)
              </span>
              <span className="font-semibold text-brand-orange">61.3% used</span>
            </div>
            <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className="h-full rounded-full bg-brand-orange"
                style={{ width: '61.3%' }}
              />
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Illustrative calculation: ₹2,450 spent out of ₹4,000 monthly limit.
            </p>
          </div>

          {/* Affordable Food Discovery Preview */}
          <div className="mt-6">
            <h3 className="font-display text-base font-bold text-brand-charcoal dark:text-slate-100">
              Affordable Food Discovery (Sample)
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
              {PREVIEW_DISHES.map((dish) => (
                <div
                  key={dish.name}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-brand-bg dark:border-slate-700 dark:bg-slate-900/60"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden">
                    <img
                      src={dish.image}
                      alt={dish.name}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-display text-sm font-bold text-brand-charcoal dark:text-slate-100">
                          {dish.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {dish.restaurant}
                        </p>
                      </div>
                      <span className="font-display text-sm font-bold text-brand-orange">
                        {dish.price}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1 font-medium">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {dish.rating}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                        <Clock className="h-3.5 w-3.5" />
                        {dish.eta}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Sparkles, Star, Wallet } from 'lucide-react'
import { ROUTES } from '../../constants/routes'

interface HeroSectionProps {
  isAuthenticated: boolean
  onExploreFeatures: () => void
}

const SAMPLE_RECOMMENDATIONS = [
  {
    name: 'Veg Rice Bowl',
    restaurant: 'Campus Bowl Kitchen',
    price: '₹119',
    rating: '4.4',
    image:
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80',
  },
  {
    name: 'Crispy Masala Dosa',
    restaurant: 'South Tiffin Express',
    price: '₹85',
    rating: '4.5',
    image:
      'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=400&q=80',
  },
]

export function HeroSection({ isAuthenticated, onExploreFeatures }: HeroSectionProps) {
  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-slate-200/70 bg-brand-bg py-14 sm:py-20 lg:py-24 dark:border-slate-800"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left Copy & CTAs */}
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1.5 text-xs font-semibold text-brand-orange dark:border-orange-900/60 dark:bg-orange-950/40">
            <Sparkles className="h-3.5 w-3.5" />
            Smart Student Food Budgeting
          </div>

          <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-brand-charcoal sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12] dark:text-slate-100">
            Eat Better. <span className="text-brand-orange">Spend Smarter.</span> Save More.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-brand-charcoal/75 sm:text-lg dark:text-slate-300">
            Your college food budget shouldn&apos;t limit your choices. Discover affordable meals,
            optimise coupons and stay in control of your food spending with Swiggy Campus Saver.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            {isAuthenticated ? (
              <Link
                to={ROUTES.DASHBOARD}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-orange px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#e57212]"
              >
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <Link
                to={ROUTES.REGISTER}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-orange px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#e57212]"
              >
                Start Saving Today
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}

            <button
              type="button"
              onClick={onExploreFeatures}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-brand-white px-6 py-3.5 text-sm font-semibold text-brand-charcoal transition hover:border-brand-orange hover:text-brand-orange dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              Explore Features
            </button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-medium text-brand-charcoal/70 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-brand-success" />
              Built for college budgets
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-brand-success" />
              Real-time expense tracking
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-brand-success" />
              Transparent coupon math
            </span>
          </div>
        </div>

        {/* Right Photography + Product UI Preview */}
        <div className="lg:col-span-6">
          <div className="relative mx-auto max-w-xl">
            {/* Main Indian Food Photography */}
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-brand-white shadow-md dark:border-slate-700 dark:bg-slate-800">
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1000&q=80"
                  alt="Fresh Indian meal spread with curry, rice, and flatbread"
                  className="h-full w-full object-cover"
                  loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
                <div className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-brand-charcoal shadow-xs">
                  Sample Preview
                </div>
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-white">
                  <div>
                    <p className="text-xs font-medium text-white/85">Illustrative Campus Meal</p>
                    <p className="font-display text-lg font-bold">North Indian Student Thali</p>
                  </div>
                  <span className="rounded-lg bg-brand-success px-2.5 py-1 text-xs font-bold text-white">
                    Within Budget
                  </span>
                </div>
              </div>

              {/* Embedded Budget & Recommendations Preview */}
              <div className="p-5 sm:p-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-700">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-brand-orange dark:bg-orange-950/50">
                      <Wallet className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Monthly Food Budget (Sample)
                      </p>
                      <p className="font-display text-base font-bold text-brand-charcoal dark:text-slate-100">
                        ₹4,000
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-5 text-right">
                    <div>
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Spent
                      </p>
                      <p className="font-display text-sm font-bold text-brand-charcoal dark:text-slate-200">
                        ₹2,450
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Remaining
                      </p>
                      <p className="font-display text-sm font-bold text-brand-success">
                        ₹1,550
                      </p>
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-3.5">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                    <div
                      className="h-full rounded-full bg-brand-orange"
                      style={{ width: '61%' }}
                    />
                  </div>
                </div>

                {/* Sample Affordable Recommendations */}
                <div className="mt-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Affordable Meal Picks (Sample)
                  </p>
                  <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {SAMPLE_RECOMMENDATIONS.map((item) => (
                      <div
                        key={item.name}
                        className="flex items-center gap-3 rounded-xl border border-slate-100 bg-brand-bg p-2.5 dark:border-slate-700 dark:bg-slate-900/60"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-12 w-12 shrink-0 rounded-lg object-cover"
                          loading="lazy"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-bold text-brand-charcoal dark:text-slate-100">
                            {item.name}
                          </p>
                          <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                            {item.restaurant}
                          </p>
                          <div className="mt-0.5 flex items-center justify-between">
                            <span className="text-xs font-bold text-brand-orange">{item.price}</span>
                            <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                              {item.rating}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { ROUTES } from '../../constants/routes'

interface FinalCtaSectionProps {
  isAuthenticated: boolean
}

export function FinalCtaSection({ isAuthenticated }: FinalCtaSectionProps) {
  return (
    <section className="bg-brand-bg py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-brand-charcoal px-6 py-12 text-center text-white shadow-lg sm:px-12 sm:py-16 dark:border dark:border-slate-700 dark:bg-slate-800">
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Your Next Meal Can Be a Smarter Choice.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-slate-300">
            Take control of your food budget and make every meal count.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            {isAuthenticated ? (
              <Link
                to={ROUTES.DASHBOARD}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-orange px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#e57212]"
              >
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to={ROUTES.REGISTER}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-orange px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#e57212]"
                >
                  Create Your Free Account
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to={ROUTES.LOGIN}
                  className="text-sm font-semibold text-slate-200 underline-offset-4 transition hover:text-brand-orange hover:underline"
                >
                  Already have an account? Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

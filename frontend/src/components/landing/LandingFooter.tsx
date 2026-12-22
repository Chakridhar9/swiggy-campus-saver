import { Link } from 'react-router-dom'
import { UtensilsCrossed } from 'lucide-react'
import { ROUTES } from '../../constants/routes'

interface LandingFooterProps {
  isAuthenticated: boolean
  onNavigateSection: (sectionId: string) => void
}

export function LandingFooter({
  isAuthenticated,
  onNavigateSection,
}: LandingFooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-brand-white py-12 dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-orange text-white">
                <UtensilsCrossed className="h-4 w-4" />
              </span>
              <span className="font-display text-base font-bold text-brand-charcoal dark:text-slate-100">
                Swiggy <span className="text-brand-orange">Campus Saver</span>
              </span>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              A student-focused food budgeting, meal discovery, and coupon comparison companion
              built to make everyday campus dining more affordable.
            </p>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Explore
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <a
                  href="#home"
                  onClick={(e) => {
                    e.preventDefault()
                    onNavigateSection('home')
                  }}
                  className="text-slate-600 transition hover:text-brand-orange dark:text-slate-300"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#features"
                  onClick={(e) => {
                    e.preventDefault()
                    onNavigateSection('features')
                  }}
                  className="text-slate-600 transition hover:text-brand-orange dark:text-slate-300"
                >
                  Features
                </a>
              </li>
              <li>
                <a
                  href="#how-it-works"
                  onClick={(e) => {
                    e.preventDefault()
                    onNavigateSection('how-it-works')
                  }}
                  className="text-slate-600 transition hover:text-brand-orange dark:text-slate-300"
                >
                  How It Works
                </a>
              </li>
              <li>
                <a
                  href="#about"
                  onClick={(e) => {
                    e.preventDefault()
                    onNavigateSection('about')
                  }}
                  className="text-slate-600 transition hover:text-brand-orange dark:text-slate-300"
                >
                  About
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Account
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm">
              {isAuthenticated ? (
                <li>
                  <Link
                    to={ROUTES.DASHBOARD}
                    className="font-medium text-brand-orange hover:underline"
                  >
                    Open Dashboard
                  </Link>
                </li>
              ) : (
                <>
                  <li>
                    <Link
                      to={ROUTES.LOGIN}
                      className="text-slate-600 transition hover:text-brand-orange dark:text-slate-300"
                    >
                      Sign In
                    </Link>
                  </li>
                  <li>
                    <Link
                      to={ROUTES.REGISTER}
                      className="text-slate-600 transition hover:text-brand-orange dark:text-slate-300"
                    >
                      Create Account
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-100 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <p>
            © {new Date().getFullYear()} Swiggy Campus Saver. Independent student budgeting and food
            discovery application.
          </p>
        </div>
      </div>
    </footer>
  )
}

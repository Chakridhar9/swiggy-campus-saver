import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, UtensilsCrossed, X, ArrowRight } from 'lucide-react'
import { ROUTES } from '../../constants/routes'

interface LandingNavbarProps {
  isAuthenticated: boolean
  onNavigateSection: (sectionId: string) => void
}

const NAV_LINKS = [
  { label: 'Home', sectionId: 'home' },
  { label: 'Features', sectionId: 'features' },
  { label: 'How It Works', sectionId: 'how-it-works' },
  { label: 'About', sectionId: 'about' },
]

export function LandingNavbar({
  isAuthenticated,
  onNavigateSection,
}: LandingNavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  function handleSectionClick(sectionId: string) {
    setMobileMenuOpen(false)
    onNavigateSection(sectionId)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-brand-white/95 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-900/95">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Logo & Branding */}
        <button
          type="button"
          onClick={() => handleSectionClick('home')}
          className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange rounded-lg"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-orange text-white shadow-xs">
            <UtensilsCrossed className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-brand-charcoal dark:text-slate-100">
            Swiggy <span className="text-brand-orange">Campus Saver</span>
          </span>
        </button>

        {/* Desktop Nav Links */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.sectionId}
              href={`#${item.sectionId}`}
              onClick={(e) => {
                e.preventDefault()
                handleSectionClick(item.sectionId)
              }}
              className="text-sm font-medium text-brand-charcoal/80 transition-colors hover:text-brand-orange dark:text-slate-300 dark:hover:text-brand-orange"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <Link
              to={ROUTES.DASHBOARD}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-orange px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[#e57212]"
            >
              Open Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link
                to={ROUTES.LOGIN}
                className="rounded-xl px-4 py-2 text-sm font-semibold text-brand-charcoal transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Sign In
              </Link>
              <Link
                to={ROUTES.REGISTER}
                className="rounded-xl bg-brand-orange px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[#e57212]"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-brand-charcoal transition hover:bg-slate-100 md:hidden dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-brand-white px-4 pb-5 pt-3 md:hidden dark:border-slate-800 dark:bg-slate-900">
          <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.sectionId}
                href={`#${item.sectionId}`}
                onClick={(e) => {
                  e.preventDefault()
                  handleSectionClick(item.sectionId)
                }}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-brand-charcoal hover:bg-slate-100 hover:text-brand-orange dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
            {isAuthenticated ? (
              <Link
                to={ROUTES.DASHBOARD}
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-orange px-4 py-2.5 text-sm font-semibold text-white shadow-xs"
              >
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to={ROUTES.LOGIN}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-brand-charcoal dark:border-slate-700 dark:text-slate-200"
                >
                  Sign In
                </Link>
                <Link
                  to={ROUTES.REGISTER}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl bg-brand-orange px-4 py-2.5 text-center text-sm font-semibold text-white shadow-xs"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

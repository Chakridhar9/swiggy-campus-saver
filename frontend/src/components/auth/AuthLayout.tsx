import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, UtensilsCrossed } from 'lucide-react'
import { ROUTES } from '../../constants/routes'

interface AuthBrandPanelProps {
  headline?: string
  description?: string
}

const AUTH_BENEFITS = [
  'Discover affordable meals',
  'Manage your food budget',
  'Make smarter savings decisions',
]

export function AuthBrandPanel({
  headline = 'Eat Better. Spend Smarter. Save More.',
  description = 'Your campus food companion for discovering budget-friendly meals, comparing prices, and tracking every rupee.',
}: AuthBrandPanelProps) {
  return (
    <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-[#282C3F] p-7 text-white shadow-lg sm:p-10 lg:min-h-[620px]">
      <div>
        <Link
          to={ROUTES.HOME}
          className="inline-flex items-center gap-2.5 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FC8019]"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FC8019] text-white shadow-xs">
            <UtensilsCrossed className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-white">
            Swiggy <span className="text-[#FC8019]">Campus Saver</span>
          </span>
        </Link>

        <h2 className="mt-8 font-display text-2xl font-bold leading-tight text-white sm:text-3xl">
          {headline}
        </h2>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
          {description}
        </p>

        <ul className="mt-7 space-y-3">
          {AUTH_BENEFITS.map((benefit) => (
            <li key={benefit} className="flex items-center gap-3 text-sm font-medium text-slate-100">
              <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[#16A34A]" />
              <span>{benefit}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Curated Indian Food Visual */}
      <div className="mt-8 overflow-hidden rounded-2xl border border-white/10 bg-white/5">
        <div className="relative aspect-[16/9] w-full overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80"
            alt="Fresh Indian meal spread"
            className="h-full w-full object-cover"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#282C3F]/85 via-[#282C3F]/20 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs">
            <span className="font-medium text-slate-200">Campus Meal Planning</span>
            <span className="rounded-full bg-[#16A34A] px-2.5 py-0.5 font-semibold text-white">
              Student Budget Ready
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

interface AuthFormCardProps {
  title: string
  subtitle: string
  children: ReactNode
}

export function AuthFormCard({ title, subtitle, children }: AuthFormCardProps) {
  return (
    <div className="w-full rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-6">
        <Link
          to={ROUTES.HOME}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-[#FC8019] dark:text-slate-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to homepage
        </Link>
        <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-[#282C3F] sm:text-[1.75rem] dark:text-slate-100">
          {title}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>
      </div>
      {children}
    </div>
  )
}

interface AuthLayoutProps {
  brandHeadline?: string
  brandDescription?: string
  children: ReactNode
}

export function AuthLayout({
  brandHeadline,
  brandDescription,
  children,
}: AuthLayoutProps) {
  return (
    <main className="min-h-screen bg-[#FAFAF8] px-4 py-8 text-[#282C3F] sm:px-6 sm:py-12 lg:flex lg:items-center lg:justify-center dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-10">
        <div className="order-2 lg:order-1 lg:col-span-6">
          <AuthBrandPanel headline={brandHeadline} description={brandDescription} />
        </div>
        <div className="order-1 lg:order-2 lg:col-span-6">{children}</div>
      </div>
    </main>
  )
}

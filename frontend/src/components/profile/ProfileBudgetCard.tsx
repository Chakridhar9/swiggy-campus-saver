import { ArrowRight, Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import type { BudgetMetrics } from '../../types/budget'

interface ProfileBudgetCardProps {
  metrics: BudgetMetrics
}

export function ProfileBudgetCard({ metrics }: ProfileBudgetCardProps) {
  return (
    <section
      aria-label="Student budget overview"
      className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-charcoal/10 pb-3">
        <div className="flex items-center gap-2">
          <Wallet className="h-4 w-4 text-brand-orange" aria-hidden="true" />
          <div>
            <h2 className="text-base font-bold text-brand-charcoal sm:text-lg">
              Monthly Food Budget
            </h2>
            <p className="text-xs text-brand-charcoal/65">
              Live summary from My Budget settings &amp; recorded expenses
            </p>
          </div>
        </div>

        <Link
          to={ROUTES.BUDGET}
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand-orange px-3.5 py-2 text-xs font-bold text-brand-white hover:opacity-95"
        >
          <span>Manage in My Budget</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-brand-bg p-3.5">
          <dt className="text-xs font-medium text-brand-charcoal/65">
            Monthly Budget
          </dt>
          <dd className="mt-1 text-lg font-bold text-brand-charcoal">
            ₹{metrics.monthlyBudget.toLocaleString('en-IN')}
          </dd>
        </div>

        <div className="rounded-xl bg-brand-bg p-3.5">
          <dt className="text-xs font-medium text-brand-charcoal/65">
            Total Spent
          </dt>
          <dd className="mt-1 text-lg font-bold text-brand-charcoal">
            ₹{metrics.totalSpent.toLocaleString('en-IN')}
          </dd>
        </div>

        <div className="rounded-xl bg-brand-bg p-3.5">
          <dt className="text-xs font-medium text-brand-charcoal/65">
            Daily Safe Spend
          </dt>
          <dd className="mt-1 text-lg font-bold text-brand-success">
            ₹{metrics.dailySafeSpend.toLocaleString('en-IN')}/day
          </dd>
        </div>
      </dl>
    </section>
  )
}

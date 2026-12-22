import { ArrowRight, UserCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import type { AuthUser } from '../../types/auth'

interface AccountSettingsProps {
  user: AuthUser
}

export function AccountSettings({ user }: AccountSettingsProps) {
  return (
    <section
      aria-label="Account settings"
      className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-charcoal/10 pb-3">
        <div className="flex items-center gap-2">
          <UserCheck
            className="h-4 w-4 text-brand-orange"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-base font-bold text-brand-charcoal sm:text-lg">
              Account Settings
            </h2>
            <p className="text-xs text-brand-charcoal/65">
              Authenticated student account details
            </p>
          </div>
        </div>

        <Link
          to={ROUTES.PROFILE}
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand-orange px-3.5 py-2 text-xs font-bold text-brand-white hover:opacity-95"
        >
          <span>Edit on Profile</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-brand-bg p-3.5">
          <dt className="text-[11px] font-medium text-brand-charcoal/65">
            Student Name
          </dt>
          <dd className="mt-1 text-sm font-bold text-brand-charcoal">
            {user.full_name}
          </dd>
        </div>

        <div className="rounded-xl bg-brand-bg p-3.5">
          <dt className="text-[11px] font-medium text-brand-charcoal/65">
            Email
          </dt>
          <dd className="mt-1 truncate text-sm font-bold text-brand-charcoal">
            {user.email}
          </dd>
        </div>

        <div className="rounded-xl bg-brand-bg p-3.5">
          <dt className="text-[11px] font-medium text-brand-charcoal/65">
            Verification Status
          </dt>
          <dd className="mt-1 text-sm font-bold text-brand-success">
            {user.is_email_verified ? 'Verified Account' : 'Pending Verification'}
          </dd>
        </div>
      </dl>
    </section>
  )
}

import {
  BookOpen,
  GitBranch,
  GraduationCap,
  Mail,
  Phone,
  School,
  User,
} from 'lucide-react'
import type { AuthUser, BackendStudentProfile } from '../../types/auth'

interface ProfileInformationProps {
  user: AuthUser
  profile: BackendStudentProfile | null
  onEditClick: () => void
}

export function ProfileInformation({
  user,
  profile,
  onEditClick,
}: ProfileInformationProps) {
  const fields = [
    { label: 'Full Name', value: user.full_name, icon: User },
    { label: 'Email Address', value: user.email, icon: Mail },
    {
      label: 'Phone Number',
      value: profile?.phone_number ? profile.phone_number : 'Not provided',
      icon: Phone,
    },
    {
      label: 'College / University',
      value: profile?.college_name ?? 'Not set yet',
      icon: School,
    },
    {
      label: 'Course',
      value: profile?.course ?? 'Not set yet',
      icon: BookOpen,
    },
    {
      label: 'Branch',
      value: profile?.branch ?? 'Not set yet',
      icon: GitBranch,
    },
    {
      label: 'Academic Year',
      value: profile?.academic_year ?? 'Not set yet',
      icon: GraduationCap,
    },
  ]

  return (
    <section
      aria-label="Personal and academic information"
      className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-charcoal/10 pb-3">
        <h2 className="text-base font-bold text-brand-charcoal sm:text-lg">
          Student Information
        </h2>
        <span className="rounded-full bg-brand-charcoal/8 px-2.5 py-0.5 text-[11px] font-semibold text-brand-charcoal/75">
          Synced with PostgreSQL
        </span>
      </div>

      {!profile ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-brand-orange/45 bg-brand-orange/8 px-4 py-3 text-xs">
          <p className="font-medium text-brand-charcoal">
            Your academic profile has not been saved yet. Add your college,
            course, branch, and academic year.
          </p>
          <button
            type="button"
            onClick={onEditClick}
            className="font-bold text-brand-orange hover:underline"
          >
            Complete Profile
          </button>
        </div>
      ) : null}

      <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {fields.map((field) => {
          const Icon = field.icon
          return (
            <div key={field.label} className="rounded-xl bg-brand-bg p-3.5">
              <dt className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-brand-charcoal/60 uppercase">
                <Icon
                  className="h-3.5 w-3.5 text-brand-orange"
                  aria-hidden="true"
                />
                {field.label}
              </dt>
              <dd className="mt-1 text-sm font-bold text-brand-charcoal">
                {field.value}
              </dd>
            </div>
          )
        })}
      </dl>
    </section>
  )
}

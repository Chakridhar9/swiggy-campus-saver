import { CheckCircle2, Pencil } from 'lucide-react'
import { ProfileAvatar } from './ProfileAvatar'

interface ProfileHeaderProps {
  fullName: string
  subtitle: string
  isEmailVerified: boolean
  avatarDataUrl: string | null
  onEditClick: () => void
  onChangeAvatar: (dataUrl: string | null) => void
}

export function ProfileHeader({
  fullName,
  subtitle,
  isEmailVerified,
  avatarDataUrl,
  onEditClick,
  onChangeAvatar,
}: ProfileHeaderProps) {
  return (
    <section
      aria-label="Student profile header"
      className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-brand-charcoal sm:text-2xl">
              {fullName}
            </h1>
            {isEmailVerified ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-success/12 px-3 py-0.5 text-[11px] font-semibold text-brand-success">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Verified Student
              </span>
            ) : null}
          </div>

          <p className="text-xs font-medium text-brand-charcoal/70 sm:text-sm">
            {subtitle}
          </p>

          <ProfileAvatar
            fullName={fullName}
            avatarDataUrl={avatarDataUrl}
            onChangeAvatar={onChangeAvatar}
          />
        </div>

        <button
          type="button"
          onClick={onEditClick}
          className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-brand-orange px-4 py-2.5 text-xs font-bold text-brand-white shadow-xs hover:opacity-95 md:self-center"
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          Edit Profile
        </button>
      </div>
    </section>
  )
}

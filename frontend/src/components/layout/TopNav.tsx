import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  Settings,
  User,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { PAGE_TITLES } from '../../constants/navigation'
import { ROUTES } from '../../constants/routes'
import { useAuth } from '../../contexts/AuthContext'
import type { StudentProfile } from '../../types/profile'
import {
  loadStudentProfile,
  subscribeToProfileUpdates,
} from '../../utils/profileStorage'

interface TopNavProps {
  onOpenMobileMenu: () => void
}

function getProfileInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'CS'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function getTimeGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export function TopNav({ onOpenMobileMenu }: TopNavProps) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, profile: backendProfile, logout } = useAuth()
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [localProfile, setLocalProfile] = useState<StudentProfile>(
    loadStudentProfile,
  )
  const dropdownRef = useRef<HTMLDivElement>(null)

  const displayName = user?.full_name ?? localProfile.fullName
  const displaySubtitle =
    backendProfile?.academic_year ?? localProfile.academicYear
  const displayEmail = user?.email ?? localProfile.email

  const pageTitle = PAGE_TITLES[pathname] ?? 'Dashboard'
  const greeting = getTimeGreeting()

  useEffect(() => {
    return subscribeToProfileUpdates(() => {
      setLocalProfile(loadStudentProfile())
    })
  }, [])

  async function handleLogout() {
    setIsProfileOpen(false)
    await logout()
    navigate(ROUTES.LOGIN, { replace: true })
  }

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsProfileOpen(false)
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsProfileOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-brand-charcoal/10 bg-brand-white px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-brand-charcoal/10 text-brand-charcoal hover:bg-brand-bg lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-brand-charcoal/60">
            {greeting}, {displayName}
          </p>
          <h1 className="truncate text-base font-bold tracking-tight text-brand-charcoal sm:text-lg">
            {pageTitle}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-4">
        <div className="relative hidden md:block">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-brand-charcoal/45"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search meals, restaurants, coupons..."
            aria-label="Search meals, restaurants, or coupons"
            className="h-9 w-64 rounded-xl border border-brand-charcoal/12 bg-brand-bg pr-3 pl-9 text-sm text-brand-charcoal placeholder:text-brand-charcoal/45 focus:border-brand-orange focus:bg-brand-white focus:outline-none lg:w-72"
          />
        </div>

        <button
          type="button"
          aria-label="Notifications"
          className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-brand-charcoal/10 bg-brand-bg text-brand-charcoal/80 transition-colors hover:border-brand-orange/40 hover:text-brand-orange"
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
          <span
            className="absolute top-2 right-2 h-2 w-2 rounded-full bg-brand-orange"
            aria-hidden="true"
          />
        </button>

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setIsProfileOpen((prev) => !prev)}
            aria-expanded={isProfileOpen}
            aria-haspopup="menu"
            className="flex items-center gap-2 rounded-xl border border-brand-charcoal/10 bg-brand-bg py-1 pr-2.5 pl-1.5 transition-colors hover:border-brand-orange/40"
          >
            {localProfile.avatarDataUrl ? (
              <img
                src={localProfile.avatarDataUrl}
                alt={`${displayName} avatar`}
                className="h-7 w-7 rounded-lg object-cover"
              />
            ) : (
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-orange text-xs font-bold text-brand-white">
                {getProfileInitials(displayName)}
              </span>
            )}
            <span className="hidden text-left sm:block">
              <span className="block max-w-[120px] truncate text-xs font-semibold leading-tight text-brand-charcoal">
                {displayName}
              </span>
              <span className="block max-w-[120px] truncate text-[10px] leading-tight text-brand-charcoal/60">
                {displaySubtitle}
              </span>
            </span>
            <ChevronDown
              className="h-3.5 w-3.5 text-brand-charcoal/60"
              aria-hidden="true"
            />
          </button>

          {isProfileOpen ? (
            <div
              role="menu"
              aria-label="Profile options"
              className="absolute right-0 mt-2 w-48 rounded-xl border border-brand-charcoal/10 bg-brand-white p-1.5 shadow-lg"
            >
              <div className="border-b border-brand-charcoal/10 px-3 py-2">
                <p className="truncate text-xs font-semibold text-brand-charcoal">
                  {displayName}
                </p>
                <p className="truncate text-[11px] text-brand-charcoal/60">
                  {displayEmail}
                </p>
              </div>
              <Link
                to={ROUTES.PROFILE}
                role="menuitem"
                onClick={() => setIsProfileOpen(false)}
                className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-brand-charcoal/85 hover:bg-brand-bg hover:text-brand-charcoal"
              >
                <User className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                <span>Profile</span>
              </Link>
              <Link
                to={ROUTES.SETTINGS}
                role="menuitem"
                onClick={() => setIsProfileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-brand-charcoal/85 hover:bg-brand-bg hover:text-brand-charcoal"
              >
                <Settings
                  className="h-4 w-4 text-brand-charcoal/70"
                  aria-hidden="true"
                />
                <span>Settings</span>
              </Link>
              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  )
}

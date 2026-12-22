import { Flame, X } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { SIDEBAR_NAV_ITEMS } from '../../constants/navigation'
import { ROUTES } from '../../constants/routes'

interface SidebarProps {
  isMobileOpen: boolean
  onCloseMobile: () => void
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col bg-brand-white">
      <div className="flex h-16 items-center justify-between border-b border-brand-charcoal/10 px-5">
        <NavLink
          to={ROUTES.DASHBOARD}
          onClick={onNavigate}
          className="flex items-center gap-2.5 focus:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-orange text-brand-white shadow-xs">
            <Flame className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <span className="block text-sm font-bold tracking-tight text-brand-charcoal">
              Swiggy Campus Saver
            </span>
            <span className="block text-[11px] font-medium text-brand-charcoal/60">
              Student Budget Edition
            </span>
          </div>
        </NavLink>

        {onNavigate ? (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-brand-charcoal/70 hover:bg-brand-bg hover:text-brand-charcoal lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <nav
        aria-label="Primary navigation"
        className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
      >
        {SIDEBAR_NAV_ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              className={({ isActive }) =>
                [
                  'group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-brand-orange text-brand-white shadow-xs'
                    : 'text-brand-charcoal/75 hover:bg-brand-bg hover:text-brand-charcoal',
                ].join(' ')
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-brand-charcoal/10 p-4">
        <div className="rounded-xl bg-brand-bg px-3.5 py-3">
          <p className="text-xs font-semibold text-brand-charcoal">
            Demo Preview Mode
          </p>
          <p className="mt-0.5 text-[11px] text-brand-charcoal/65">
            Static student budget data shown for UI verification.
          </p>
        </div>
      </div>
    </div>
  )
}

export function Sidebar({ isMobileOpen, onCloseMobile }: SidebarProps) {
  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-brand-charcoal/10 bg-brand-white lg:sticky lg:top-0 lg:block lg:h-screen">
        <SidebarContent />
      </aside>

      {isMobileOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-brand-charcoal/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-brand-charcoal/10 bg-brand-white shadow-xl">
            <SidebarContent onNavigate={onCloseMobile} />
          </aside>
        </div>
      ) : null}
    </>
  )
}

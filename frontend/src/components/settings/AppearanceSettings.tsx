import { Moon, Palette, Sun } from 'lucide-react'
import type { AppearanceTheme } from '../../types/settings'

interface AppearanceSettingsProps {
  appearance: AppearanceTheme
  onChangeTheme: (theme: AppearanceTheme) => void
}

export function AppearanceSettings({
  appearance,
  onChangeTheme,
}: AppearanceSettingsProps) {
  const options: {
    value: AppearanceTheme
    label: string
    description: string
    icon: typeof Sun
  }[] = [
    {
      value: 'light',
      label: 'Light Mode',
      description: 'Warm campus background (#FAFAF8) with crisp white surfaces',
      icon: Sun,
    },
    {
      value: 'dark',
      label: 'Dark Mode',
      description: 'Low-glare dark surfaces across all pages and components',
      icon: Moon,
    },
  ]

  return (
    <section
      aria-label="Appearance settings"
      className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex items-center gap-2 border-b border-brand-charcoal/10 pb-3">
        <Palette className="h-4 w-4 text-brand-orange" aria-hidden="true" />
        <div>
          <h2 className="text-base font-bold text-brand-charcoal sm:text-lg">
            Appearance
          </h2>
          <p className="text-xs text-brand-charcoal/65">
            Switch between Light and Dark themes across the entire application
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {options.map((opt) => {
          const Icon = opt.icon
          const isActive = appearance === opt.value
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChangeTheme(opt.value)}
              aria-pressed={isActive}
              className={[
                'flex items-start gap-3 rounded-xl border p-4 text-left transition-colors',
                isActive
                  ? 'border-brand-orange bg-brand-orange/10'
                  : 'border-brand-charcoal/12 bg-brand-bg hover:border-brand-charcoal/30',
              ].join(' ')}
            >
              <span
                className={[
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                  isActive
                    ? 'bg-brand-orange text-brand-white'
                    : 'bg-brand-white text-brand-charcoal',
                ].join(' ')}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-bold text-brand-charcoal">
                  {opt.label}
                </p>
                <p className="mt-0.5 text-xs text-brand-charcoal/65">
                  {opt.description}
                </p>
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}

import { Bell } from 'lucide-react'
import type { NotificationPreferences } from '../../types/settings'

interface NotificationSettingsProps {
  notifications: NotificationPreferences
  onToggle: (key: keyof NotificationPreferences) => void
}

const NOTIFICATION_ITEMS: {
  key: keyof NotificationPreferences
  label: string
  description: string
}[] = [
  {
    key: 'budgetAlerts',
    label: 'Budget Alerts',
    description: 'Notify when spending crosses 50%, 75%, or monthly budget caps.',
  },
  {
    key: 'couponAlerts',
    label: 'Coupon Alerts',
    description: 'Highlight eligible demonstration coupons for your order.',
  },
  {
    key: 'spendingSummaries',
    label: 'Spending Summaries',
    description: 'Weekly and monthly expenditure breakdown reminders.',
  },
  {
    key: 'foodRecommendations',
    label: 'Food Recommendations',
    description: 'Surface budget-friendly campus meal suggestions.',
  },
  {
    key: 'generalNotifications',
    label: 'General Application Notifications',
    description: 'Product updates and local configuration notices.',
  },
]

export function NotificationSettings({
  notifications,
  onToggle,
}: NotificationSettingsProps) {
  return (
    <section
      aria-label="Notification settings"
      className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex items-center gap-2 border-b border-brand-charcoal/10 pb-3">
        <Bell className="h-4 w-4 text-brand-orange" aria-hidden="true" />
        <div>
          <h2 className="text-base font-bold text-brand-charcoal sm:text-lg">
            Notification Preferences
          </h2>
          <p className="text-xs text-brand-charcoal/65">
            Configure which local alerts appear across your dashboard
          </p>
        </div>
      </div>

      <div className="mt-4 divide-y divide-brand-charcoal/10">
        {NOTIFICATION_ITEMS.map((item) => {
          const isChecked = notifications[item.key]
          return (
            <div
              key={item.key}
              className="flex items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-1"
            >
              <div>
                <p className="text-sm font-semibold text-brand-charcoal">
                  {item.label}
                </p>
                <p className="text-xs text-brand-charcoal/65">
                  {item.description}
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={isChecked}
                aria-label={item.label}
                onClick={() => onToggle(item.key)}
                className={[
                  'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-brand-orange focus:ring-offset-2',
                  isChecked ? 'bg-brand-orange' : 'bg-brand-charcoal/25',
                ].join(' ')}
              >
                <span
                  className={[
                    'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                    isChecked ? 'translate-x-6' : 'translate-x-1',
                  ].join(' ')}
                />
              </button>
            </div>
          )
        })}
      </div>
    </section>
  )
}

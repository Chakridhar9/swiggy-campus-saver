import { Shield } from 'lucide-react'

export function PrivacySettings() {
  const disclosures = [
    {
      title: 'Local Application Data',
      detail:
        'All preferences, settings, and demonstration records are stored locally in your browser via localStorage and sessionStorage. No backend server or external database is connected in this phase.',
    },
    {
      title: 'Stored Expense Information',
      detail:
        'Expenses recorded on My Budget are stored only on this device under versioned localStorage keys and are shared with Spending History and Savings Insights.',
    },
    {
      title: 'Profile Information & Avatar',
      detail:
        'Your demonstration student profile and optional uploaded avatar image remain strictly in local browser storage and are never uploaded externally.',
    },
    {
      title: 'Notification Preferences',
      detail:
        'Notification toggles control local UI alerts only; no push notifications or emails are sent.',
    },
  ]

  return (
    <section
      aria-label="Privacy settings"
      className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex items-center gap-2 border-b border-brand-charcoal/10 pb-3">
        <Shield className="h-4 w-4 text-brand-success" aria-hidden="true" />
        <div>
          <h2 className="text-base font-bold text-brand-charcoal sm:text-lg">
            Privacy &amp; Local Data Transparency
          </h2>
          <p className="text-xs text-brand-charcoal/65">
            How demonstration data is stored in your browser
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {disclosures.map((item) => (
          <div key={item.title} className="rounded-xl bg-brand-bg p-4">
            <h3 className="text-xs font-bold tracking-wide text-brand-charcoal uppercase">
              {item.title}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-brand-charcoal/75">
              {item.detail}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}

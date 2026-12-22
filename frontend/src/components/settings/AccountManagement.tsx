import { AlertTriangle, LogOut, RotateCcw, Trash2, X } from 'lucide-react'
import { useState } from 'react'

interface AccountManagementProps {
  onResetDemoData: () => void
  onClearLocalData: () => void
  onLogout: () => Promise<void>
}

type ConfirmActionType = 'reset' | 'clear' | null

export function AccountManagement({
  onResetDemoData,
  onClearLocalData,
  onLogout,
}: AccountManagementProps) {
  const [confirmAction, setConfirmAction] = useState<ConfirmActionType>(null)

  function handleConfirm() {
    if (confirmAction === 'reset') {
      onResetDemoData()
    } else if (confirmAction === 'clear') {
      onClearLocalData()
    }
    setConfirmAction(null)
  }

  return (
    <section
      aria-label="Account management"
      className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs sm:p-6"
    >
      <div className="border-b border-brand-charcoal/10 pb-3">
        <h2 className="text-base font-bold text-brand-charcoal sm:text-lg">
          Account &amp; Data Management
        </h2>
        <p className="text-xs text-brand-charcoal/65">
          Sign out of your session or manage locally stored demonstration data
        </p>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-brand-charcoal">
            Session &amp; Local Data Controls
          </p>
          <p className="text-xs text-brand-charcoal/65">
            Signing out revokes your active JWT on the backend. Clearing local
            data only resets browser-stored demo items (budget, expenses,
            avatar, theme).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              void onLogout()
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-charcoal px-3.5 py-2 text-xs font-semibold text-brand-white hover:opacity-95"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign Out
          </button>

          <button
            type="button"
            onClick={() => setConfirmAction('reset')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3.5 py-2 text-xs font-semibold text-brand-charcoal hover:border-brand-orange hover:text-brand-orange"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Demo Data
          </button>

          <button
            type="button"
            onClick={() => setConfirmAction('clear')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear Local Data
          </button>
        </div>
      </div>

      {confirmAction ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-charcoal/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-data-action-title"
          onClick={() => setConfirmAction(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-brand-charcoal/10 bg-brand-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-warning/15 text-brand-warning">
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3
                  id="confirm-data-action-title"
                  className="text-base font-bold text-brand-charcoal"
                >
                  {confirmAction === 'reset'
                    ? 'Reset Demonstration Data?'
                    : 'Clear Local Application Data?'}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                aria-label="Close confirmation modal"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-bg text-brand-charcoal/75"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-brand-charcoal/75 sm:text-sm">
              {confirmAction === 'reset'
                ? 'This will restore default local demonstration budget settings (₹4,000), sample expenses (₹2,450), notification toggles, and Light Mode. Your PostgreSQL account and profile remain intact.'
                : 'This will remove locally stored demo budget settings, expenses, avatar, notification/theme settings, comparison selections, and assistant session history from this browser.'}
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="rounded-xl border border-brand-charcoal/15 px-4 py-2 text-xs font-semibold text-brand-charcoal hover:bg-brand-bg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700"
              >
                {confirmAction === 'reset' ? 'Confirm Reset' : 'Confirm Clear'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}

import { Check, Loader2, Settings2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import type { ApiError } from '../../types/api'
import type {
  BackendBudget,
  BackendBudgetUpsertPayload,
} from '../../types/financeApi'
import { toAmount } from '../../types/financeApi'

interface BudgetSettingsProps {
  budget: BackendBudget | null
  dailySafeSpend: number
  onSaveSettings: (payload: BackendBudgetUpsertPayload) => Promise<void>
}

export function BudgetSettings({
  budget,
  dailySafeSpend,
  onSaveSettings,
}: BudgetSettingsProps) {
  const [monthlyInput, setMonthlyInput] = useState(
    budget ? String(toAmount(budget.monthly_limit)) : '',
  )
  const [dailyInput, setDailyInput] = useState(
    budget?.daily_limit !== null && budget?.daily_limit !== undefined
      ? String(toAmount(budget.daily_limit))
      : '',
  )
  const [weeklyInput, setWeeklyInput] = useState(
    budget?.weekly_limit !== null && budget?.weekly_limit !== undefined
      ? String(toAmount(budget.weekly_limit))
      : '',
  )
  const [startDate, setStartDate] = useState(
    budget?.start_date ??
      new Date(new Date().getFullYear(), new Date().getMonth(), 1)
        .toISOString()
        .slice(0, 10),
  )
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [savedFeedback, setSavedFeedback] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const parsedMonthly = Number(monthlyInput)
    if (!Number.isFinite(parsedMonthly) || parsedMonthly <= 0) {
      setError('Monthly budget must be a valid amount greater than ₹0.')
      return
    }

    let parsedDaily: number | null = null
    if (dailyInput.trim().length > 0) {
      const dailyNum = Number(dailyInput)
      if (!Number.isFinite(dailyNum) || dailyNum <= 0) {
        setError('Optional daily limit must be greater than ₹0.')
        return
      }
      parsedDaily = Number(dailyNum.toFixed(2))
    }

    let parsedWeekly: number | null = null
    if (weeklyInput.trim().length > 0) {
      const weeklyNum = Number(weeklyInput)
      if (!Number.isFinite(weeklyNum) || weeklyNum <= 0) {
        setError('Optional weekly limit must be greater than ₹0.')
        return
      }
      parsedWeekly = Number(weeklyNum.toFixed(2))
    }

    if (!startDate) {
      setError('Please select a budget start date.')
      return
    }

    setError(null)
    setIsSaving(true)

    try {
      await onSaveSettings({
        monthly_limit: Number(parsedMonthly.toFixed(2)),
        daily_limit: parsedDaily,
        weekly_limit: parsedWeekly,
        currency: 'INR',
        start_date: startDate,
      })
      setSavedFeedback(true)
      setTimeout(() => setSavedFeedback(false), 2000)
    } catch (err) {
      const apiErr = err as ApiError
      setError(apiErr.message || 'Unable to save budget configuration.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <section
      aria-label="Budget configuration"
      className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-charcoal/10 pb-3">
        <div className="flex items-center gap-2">
          <Settings2
            className="h-4 w-4 text-brand-orange"
            aria-hidden="true"
          />
          <h2 className="text-base font-bold text-brand-charcoal">
            {budget ? 'Update Budget Configuration' : 'Set Your Monthly Budget'}
          </h2>
        </div>

        <span className="text-xs font-medium text-brand-charcoal/65">
          Calculated Daily Safe Spend: ₹{dailySafeSpend.toLocaleString('en-IN')}
          /day
        </span>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="monthly-budget-input"
              className="block text-xs font-semibold text-brand-charcoal/75"
            >
              Monthly Limit (₹) *
            </label>
            <input
              id="monthly-budget-input"
              type="number"
              min={1}
              step="0.01"
              placeholder="e.g. 4000"
              value={monthlyInput}
              onChange={(e) => setMonthlyInput(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-sm font-semibold text-brand-charcoal focus:border-brand-orange focus:bg-brand-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="daily-limit-input"
              className="block text-xs font-semibold text-brand-charcoal/75"
            >
              Optional Daily Limit (₹)
            </label>
            <input
              id="daily-limit-input"
              type="number"
              min={1}
              step="0.01"
              placeholder="e.g. 150"
              value={dailyInput}
              onChange={(e) => setDailyInput(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-sm font-semibold text-brand-charcoal placeholder:font-normal placeholder:text-brand-charcoal/45 focus:border-brand-orange focus:bg-brand-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="weekly-target-input"
              className="block text-xs font-semibold text-brand-charcoal/75"
            >
              Optional Weekly Limit (₹)
            </label>
            <input
              id="weekly-target-input"
              type="number"
              min={1}
              step="0.01"
              placeholder="e.g. 1000"
              value={weeklyInput}
              onChange={(e) => setWeeklyInput(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-sm font-semibold text-brand-charcoal placeholder:font-normal placeholder:text-brand-charcoal/45 focus:border-brand-orange focus:bg-brand-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="budget-start-date"
              className="block text-xs font-semibold text-brand-charcoal/75"
            >
              Start Date *
            </label>
            <input
              id="budget-start-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-sm text-brand-charcoal focus:border-brand-orange focus:bg-brand-white focus:outline-none"
            />
          </div>
        </div>

        {error ? (
          <p role="alert" className="text-xs font-semibold text-red-600">
            {error}
          </p>
        ) : null}

        <div className="flex items-center justify-end gap-3">
          {savedFeedback ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-success">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Saved to PostgreSQL
            </span>
          ) : null}
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-orange px-4 py-2 text-xs font-bold text-brand-white hover:opacity-95 disabled:opacity-60"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                Saving...
              </>
            ) : budget ? (
              'Update Budget'
            ) : (
              'Create Budget'
            )}
          </button>
        </div>
      </form>
    </section>
  )
}

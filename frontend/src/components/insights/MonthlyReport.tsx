import { Download, FileSpreadsheet } from 'lucide-react'
import type { MonthlyReportSummary } from '../../types/insights'

interface MonthlyReportProps {
  availableMonths: { monthKey: string; monthLabel: string }[]
  selectedMonthKey: string
  onSelectMonth: (monthKey: string) => void
  report: MonthlyReportSummary | null
  onExportReport: () => void
  exportFeedback: string | null
}

export function MonthlyReport({
  availableMonths,
  selectedMonthKey,
  onSelectMonth,
  report,
  onExportReport,
  exportFeedback,
}: MonthlyReportProps) {
  return (
    <section
      aria-label="Monthly financial report"
      className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-col gap-3 border-b border-brand-charcoal/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <FileSpreadsheet
            className="h-5 w-5 text-brand-orange"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-base font-bold text-brand-charcoal sm:text-lg">
              Monthly Financial Report
            </h2>
            <p className="text-xs text-brand-charcoal/65">
              Select a recorded month to inspect or export its financial summary
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {availableMonths.length > 0 ? (
            <>
              <label htmlFor="monthly-report-select" className="sr-only">
                Select report month
              </label>
              <select
                id="monthly-report-select"
                value={selectedMonthKey}
                onChange={(e) => onSelectMonth(e.target.value)}
                className="h-9 rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-xs font-semibold text-brand-charcoal focus:border-brand-orange focus:outline-none"
              >
                {availableMonths.map((m) => (
                  <option key={m.monthKey} value={m.monthKey}>
                    {m.monthLabel}
                  </option>
                ))}
              </select>
            </>
          ) : null}

          <button
            type="button"
            disabled={!report}
            onClick={onExportReport}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand-orange px-3.5 text-xs font-bold text-brand-white hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export Report
          </button>
        </div>
      </div>

      {exportFeedback ? (
        <p
          role="status"
          className="mt-3 rounded-xl bg-brand-success/10 px-3.5 py-2 text-xs font-semibold text-brand-success"
        >
          {exportFeedback}
        </p>
      ) : null}

      {!report ? (
        <div className="py-8 text-center">
          <p className="text-sm font-bold text-brand-charcoal">
            No monthly report data available
          </p>
          <p className="mt-1 text-xs text-brand-charcoal/65">
            Record expenses on the My Budget page to generate monthly reports.
          </p>
        </div>
      ) : (
        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl bg-brand-bg p-3.5">
            <dt className="text-[11px] font-medium text-brand-charcoal/65">
              Total Expenditure
            </dt>
            <dd className="mt-1 text-base font-bold text-brand-charcoal">
              ₹{report.totalExpenditure.toLocaleString('en-IN')}
            </dd>
          </div>

          <div className="rounded-xl bg-brand-bg p-3.5">
            <dt className="text-[11px] font-medium text-brand-charcoal/65">
              Transactions
            </dt>
            <dd className="mt-1 text-base font-bold text-brand-charcoal">
              {report.totalTransactions}
            </dd>
          </div>

          <div className="rounded-xl bg-brand-bg p-3.5">
            <dt className="text-[11px] font-medium text-brand-charcoal/65">
              Avg. Transaction
            </dt>
            <dd className="mt-1 text-base font-bold text-brand-charcoal">
              ₹{report.averageTransactionAmount.toLocaleString('en-IN')}
            </dd>
          </div>

          <div className="rounded-xl bg-brand-bg p-3.5">
            <dt className="text-[11px] font-medium text-brand-charcoal/65">
              Top Category
            </dt>
            <dd className="mt-1 text-base font-bold text-brand-orange">
              {report.highestSpendingCategory}
            </dd>
          </div>

          <div className="rounded-xl bg-brand-bg p-3.5">
            <dt className="text-[11px] font-medium text-brand-charcoal/65">
              Budget Utilisation
            </dt>
            <dd className="mt-1 text-base font-bold text-brand-charcoal">
              {report.budgetUtilisationPercent}%
            </dd>
          </div>

          <div className="rounded-xl bg-brand-bg p-3.5">
            <dt className="text-[11px] font-medium text-brand-charcoal/65">
              Verified Savings
            </dt>
            <dd className="mt-1 text-base font-bold text-brand-success">
              ₹{report.verifiedSavings.toLocaleString('en-IN')}
            </dd>
          </div>
        </dl>
      )}
    </section>
  )
}

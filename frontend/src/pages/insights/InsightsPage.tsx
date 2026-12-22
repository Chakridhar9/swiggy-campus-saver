import { Loader2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { AffordableCampusKitchens } from '../../components/insights/AffordableCampusKitchens'
import { AISavingsOpportunity } from '../../components/insights/AISavingsOpportunity'
import { CategorySpendingChart } from '../../components/insights/CategorySpendingChart'
import { MonthlyReport } from '../../components/insights/MonthlyReport'
import { MonthlySavingsChart } from '../../components/insights/MonthlySavingsChart'
import { SavingsBreakdown } from '../../components/insights/SavingsBreakdown'
import { SavingsOverviewCards } from '../../components/insights/SavingsOverviewCards'
import { SavingsRecommendations } from '../../components/insights/SavingsRecommendations'
import { SpendingBehaviour } from '../../components/insights/SpendingBehaviour'
import { CATEGORY_COLORS } from '../../constants/budgetDemoData'
import { DEMO_FOOD_ITEMS } from '../../constants/foodDiscoveryData'
import { useFinance } from '../../contexts/FinanceContext'
import { getSpendingAnalyticsApi } from '../../services/modules/analyticsService'
import type { ApiError } from '../../types/api'
import type { ExpenseCategory } from '../../types/budget'
import {
  toAmount,
  type AnalyticsPeriod,
  type BackendSpendingAnalytics,
} from '../../types/financeApi'
import type {
  CategoryInsightPoint,
  MonthlyComparisonPoint,
  MonthlyReportSummary,
  SpendingBehaviourSummary,
} from '../../types/insights'
import { mapBackendBudgetToMetrics } from '../../utils/financeMappers'
import {
  buildPersonalizedRecommendations,
  calculateSavingsOverview,
  rankAffordableCampusKitchens,
} from '../../utils/insightsCalculations'
import { exportMonthlyReportToCsv } from '../../utils/insightsExport'

const PERIOD_OPTIONS: { value: AnalyticsPeriod; label: string }[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
]

export function InsightsPage() {
  const { budgetStatus, revision } = useFinance()
  const [period, setPeriod] = useState<AnalyticsPeriod>('monthly')
  const [analytics, setAnalytics] = useState<BackendSpendingAnalytics | null>(
    null,
  )
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [exportFeedback, setExportFeedback] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    async function loadAnalytics() {
      try {
        const data = await getSpendingAnalyticsApi(period)
        if (!active) return
        setAnalytics(data)
        setError(null)
      } catch (err) {
        if (!active) return
        const apiErr = err as ApiError
        setError(apiErr.message || 'Unable to load spending analytics.')
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void loadAnalytics()
    return () => {
      active = false
    }
  }, [period, revision])

  const budget = budgetStatus?.budget ?? null
  const metrics = useMemo(() => mapBackendBudgetToMetrics(budget), [budget])
  const totalSpent = toAmount(analytics?.total_spending)
  const expenseCount = analytics?.expense_count ?? 0
  const avgExpense = toAmount(analytics?.average_expense)

  const overview = useMemo(
    () => calculateSavingsOverview([], avgExpense),
    [avgExpense],
  )

  const kitchens = useMemo(
    () => rankAffordableCampusKitchens(DEMO_FOOD_ITEMS),
    [],
  )

  const categoryInsights: CategoryInsightPoint[] = useMemo(() => {
    if (!analytics) return []
    return analytics.category_breakdown.map((item) => {
      const amount = toAmount(item.total_amount)
      const percentage =
        totalSpent > 0 ? Math.round((amount / totalSpent) * 1000) / 10 : 0
      const cat = item.category as ExpenseCategory
      return {
        category: cat,
        amount,
        percentage,
        color: CATEGORY_COLORS[cat] ?? '#8B5CF6',
      }
    })
  }, [analytics, totalSpent])

  const monthlyTrend: MonthlyComparisonPoint[] = useMemo(() => {
    if (!analytics || analytics.daily_breakdown.length === 0) return []
    return analytics.daily_breakdown.map((item) => ({
      monthKey: item.expense_date,
      monthLabel: item.expense_date.slice(5),
      expenditure: toAmount(item.total_amount),
      realisedSavings: 0,
    }))
  }, [analytics])

  const behaviour: SpendingBehaviourSummary = useMemo(() => {
    const topCat = categoryInsights[0]
    const distinctDays = analytics?.daily_breakdown.length ?? 0
    const avgDaily =
      distinctDays > 0 ? Math.round(totalSpent / distinctDays) : 0

    let patternSummary = 'No recorded expenses available for this period yet.'
    if (expenseCount > 0 && topCat) {
      const budgetStateText =
        metrics.monthlyBudget <= 0
          ? 'Configure a monthly budget on My Budget to track utilisation.'
          : metrics.status === 'exceeded'
            ? 'Your spending has exceeded your monthly budget.'
            : metrics.status === 'warning'
              ? 'Your spending is approaching your monthly budget limit.'
              : 'Your spending is currently within your monthly budget.'
      patternSummary = `Your highest spending category is ${topCat.category} (₹${topCat.amount.toLocaleString('en-IN')}). ${budgetStateText}`
    }

    return {
      highestCategory: topCat ? topCat.category : 'None',
      highestCategoryAmount: topCat ? topCat.amount : 0,
      averageDailySpending: avgDaily,
      averageTransactionValue: Math.round(avgExpense),
      budgetUtilisationPercent:
        analytics?.budget_utilisation_percentage !== null &&
        analytics?.budget_utilisation_percentage !== undefined
          ? Math.round(toAmount(analytics.budget_utilisation_percentage))
          : metrics.utilisationPercent,
      patternSummary,
      monthlyComparisonNote: analytics
        ? `Showing ${period} analytics for ${analytics.start_date} to ${analytics.end_date} (${expenseCount} recorded ${expenseCount === 1 ? 'expense' : 'expenses'}).`
        : null,
    }
  }, [categoryInsights, analytics, totalSpent, expenseCount, avgExpense, metrics, period])

  const recommendations = useMemo(
    () => buildPersonalizedRecommendations([], metrics, overview, kitchens),
    [metrics, overview, kitchens],
  )

  const monthKey = analytics?.start_date.slice(0, 7) ?? ''
  const report: MonthlyReportSummary | null = useMemo(() => {
    if (!analytics || expenseCount === 0) return null
    return {
      monthKey,
      monthLabel: `${period.charAt(0).toUpperCase() + period.slice(1)} (${analytics.start_date} – ${analytics.end_date})`,
      totalExpenditure: totalSpent,
      totalTransactions: expenseCount,
      averageTransactionAmount: Math.round(avgExpense),
      highestSpendingCategory: categoryInsights[0]?.category ?? 'None',
      budgetUtilisationPercent:
        analytics.budget_utilisation_percentage !== null
          ? Math.round(toAmount(analytics.budget_utilisation_percentage))
          : 0,
      verifiedSavings: 0,
    }
  }, [analytics, expenseCount, monthKey, period, totalSpent, avgExpense, categoryInsights])

  function handleExportReport() {
    if (!report) return
    const { filename } = exportMonthlyReportToCsv(report)
    setExportFeedback(`Exported ${period} financial report to ${filename}.`)
    setTimeout(() => setExportFeedback(null), 4000)
  }

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-brand-charcoal sm:text-2xl">
              Savings Insights &amp; Financial Intelligence
            </h1>
            <p className="mt-1 text-sm text-brand-charcoal/70">
              Real PostgreSQL spending analytics paired with deterministic
              savings opportunities.
            </p>
          </div>

          <div
            role="group"
            aria-label="Analytics period selector"
            className="flex items-center gap-1 rounded-xl border border-brand-charcoal/12 bg-brand-bg p-1"
          >
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setPeriod(opt.value)}
                aria-pressed={period === opt.value}
                className={[
                  'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                  period === opt.value
                    ? 'bg-brand-orange text-brand-white'
                    : 'text-brand-charcoal/75 hover:text-brand-charcoal',
                ].join(' ')}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {error ? (
        <p
          role="alert"
          className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
        >
          {error}
        </p>
      ) : null}

      {isLoading && !analytics ? (
        <div className="flex items-center justify-center rounded-2xl border border-brand-charcoal/10 bg-brand-white p-10">
          <Loader2
            className="h-6 w-6 animate-spin text-brand-orange"
            aria-hidden="true"
          />
          <span className="ml-2.5 text-sm font-semibold text-brand-charcoal">
            Loading financial analytics...
          </span>
        </div>
      ) : null}

      <SavingsOverviewCards overview={overview} />

      <AISavingsOpportunity behaviour={behaviour} overview={overview} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <MonthlySavingsChart data={monthlyTrend} />
        <CategorySpendingChart data={categoryInsights} />
      </div>

      <SpendingBehaviour behaviour={behaviour} />

      <SavingsBreakdown overview={overview} />

      <AffordableCampusKitchens kitchens={kitchens} />

      <SavingsRecommendations recommendations={recommendations} />

      <MonthlyReport
        availableMonths={
          monthKey ? [{ monthKey, monthLabel: report?.monthLabel ?? monthKey }] : []
        }
        selectedMonthKey={monthKey}
        onSelectMonth={() => {}}
        report={report}
        onExportReport={handleExportReport}
        exportFeedback={exportFeedback}
      />
    </div>
  )
}

import { ArrowRight, Loader2, Receipt, Wallet } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { BudgetAlerts } from '../../components/budget/BudgetAlerts'
import { AiSavingsInsightCard } from '../../components/dashboard/AiSavingsInsightCard'
import { AvailableOffers } from '../../components/dashboard/AvailableOffers'
import { BudgetProgressCard } from '../../components/dashboard/BudgetProgressCard'
import { FoodRecommendations } from '../../components/dashboard/FoodRecommendations'
import { OverviewCards } from '../../components/dashboard/OverviewCards'
import { SpendingAnalytics } from '../../components/dashboard/SpendingAnalytics'
import {
  DEMO_FOOD_RECOMMENDATIONS,
  DEMO_OFFERS,
} from '../../constants/dashboardDemoData'
import { ROUTES } from '../../constants/routes'
import { useFinance } from '../../contexts/FinanceContext'
import type { OverviewMetric } from '../../types/dashboard'
import { toAmount } from '../../types/financeApi'
import {
  mapAnalyticsCategoryData,
  mapAnalyticsWeeklyData,
  mapBackendAlerts,
  mapBackendBudgetToMetrics,
  mapBackendExpenseToRecord,
} from '../../utils/financeMappers'

export function DashboardPage() {
  const {
    budgetStatus,
    monthlyAnalytics,
    weeklyAnalytics,
    recentExpenses,
    isLoading,
    error,
  } = useFinance()

  const budget = budgetStatus?.budget ?? null
  const budgetMetrics = useMemo(
    () => mapBackendBudgetToMetrics(budget),
    [budget],
  )
  const alerts = useMemo(() => mapBackendAlerts(budget), [budget])

  const overviewMetrics: OverviewMetric[] = useMemo(() => {
    const monthlyLimit = budget ? toAmount(budget.monthly_limit) : 0
    const spent = budget
      ? toAmount(budget.current_month_spending)
      : toAmount(monthlyAnalytics?.total_spending)
    const remaining = budget ? toAmount(budget.remaining_budget) : 0

    return [
      {
        id: 'monthly-budget',
        title: 'Monthly Budget',
        amount: budget
          ? `₹${monthlyLimit.toLocaleString('en-IN')}`
          : 'Not set',
        description: budget
          ? 'Configured in PostgreSQL'
          : 'Configure your budget to begin tracking',
        tone: 'charcoal',
        iconName: 'wallet',
      },
      {
        id: 'amount-spent',
        title: 'Amount Spent',
        amount: `₹${spent.toLocaleString('en-IN')}`,
        description: `${monthlyAnalytics?.expense_count ?? 0} recorded expenses this month`,
        tone: 'orange',
        iconName: 'receipt',
      },
      {
        id: 'remaining-budget',
        title: 'Remaining Budget',
        amount: budget ? `₹${remaining.toLocaleString('en-IN')}` : '—',
        description:
          budget && remaining < 0
            ? 'Monthly budget exceeded'
            : 'Remaining for this calendar month',
        tone: 'success',
        iconName: 'piggyBank',
      },
      {
        id: 'realised-savings',
        title: 'Budget Utilisation',
        amount: budget ? `${budgetMetrics.utilisationPercent}%` : '0%',
        description: budget
          ? `Daily safe spend: ₹${budgetMetrics.dailySafeSpend.toLocaleString('en-IN')}/day`
          : 'Set a budget to see utilisation',
        tone: 'warning',
        iconName: 'sparkles',
      },
    ]
  }, [budget, monthlyAnalytics, budgetMetrics])

  const weeklyChartData = useMemo(
    () =>
      mapAnalyticsWeeklyData(weeklyAnalytics).map((d) => ({
        day: d.day,
        spent: d.amount,
        target: budgetMetrics.dailySafeSpend,
      })),
    [weeklyAnalytics, budgetMetrics.dailySafeSpend],
  )

  const categoryChartData = useMemo(
    () =>
      mapAnalyticsCategoryData(monthlyAnalytics).map((c) => ({
        category: c.category,
        amount: c.amount,
        color: c.color,
      })),
    [monthlyAnalytics],
  )

  const recentRecords = useMemo(
    () => recentExpenses.map(mapBackendExpenseToRecord),
    [recentExpenses],
  )

  const insightData = useMemo(
    () => ({
      headline: 'Budget Pace Insight',
      message: budget
        ? budgetMetrics.remainingBudget >= 0
          ? `You have ₹${budgetMetrics.remainingBudget.toLocaleString('en-IN')} remaining in your monthly budget. Your daily safe spend is ₹${budgetMetrics.dailySafeSpend.toLocaleString('en-IN')}/day.`
          : `You have exceeded your monthly budget by ₹${Math.abs(budgetMetrics.remainingBudget).toLocaleString('en-IN')}. Open the AI Assistant for lower-cost meal options.`
        : 'Configure your monthly food budget in My Budget to unlock live daily safe spend guidance.',
      ctaLabel: 'Open AI Assistant',
    }),
    [budget, budgetMetrics],
  )

  if (isLoading && !budgetStatus && !monthlyAnalytics) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-brand-charcoal/10 bg-brand-white p-12">
        <Loader2
          className="h-6 w-6 animate-spin text-brand-orange"
          aria-hidden="true"
        />
        <span className="ml-2.5 text-sm font-semibold text-brand-charcoal">
          Loading your campus dashboard...
        </span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {error ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-300 bg-red-50 px-5 py-3 text-xs font-semibold text-red-700"
        >
          {error}
        </div>
      ) : null}

      <OverviewCards metrics={overviewMetrics} />

      {alerts.length > 0 ? <BudgetAlerts alerts={alerts} /> : null}

      <AiSavingsInsightCard insight={insightData} />

      {budget ? (
        <BudgetProgressCard
          data={{
            monthlyBudget: budgetMetrics.monthlyBudget,
            amountSpent: budgetMetrics.totalSpent,
            remainingBalance: budgetMetrics.remainingBudget,
            dailyTarget: budgetMetrics.dailySafeSpend,
            daysRemaining: budgetMetrics.remainingDaysInMonth,
            statusLabel:
              budgetMetrics.status === 'exceeded'
                ? 'Exceeded'
                : budgetMetrics.status === 'warning'
                  ? 'Approaching Limit'
                  : 'On Track',
          }}
        />
      ) : (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-dashed border-brand-orange/50 bg-brand-white p-5 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-orange/12 text-brand-orange">
              <Wallet className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-brand-charcoal">
                No Monthly Budget Configured
              </h2>
              <p className="text-xs text-brand-charcoal/65">
                Set your monthly allowance to track progress and receive alerts.
              </p>
            </div>
          </div>
          <Link
            to={ROUTES.BUDGET}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-orange px-4 py-2 text-xs font-bold text-brand-white hover:opacity-95"
          >
            <span>Set Budget</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </section>
      )}

      <SpendingAnalytics
        weeklyData={weeklyChartData}
        categoryData={categoryChartData}
      />

      <section
        aria-label="Recent recorded expenses"
        className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-charcoal/10 pb-3">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-brand-orange" aria-hidden="true" />
            <h2 className="text-base font-bold text-brand-charcoal">
              Recent Recorded Expenses
            </h2>
          </div>
          <Link
            to={ROUTES.HISTORY}
            className="text-xs font-bold text-brand-orange hover:underline"
          >
            View All History
          </Link>
        </div>

        {recentRecords.length === 0 ? (
          <div className="py-6 text-center">
            <p className="text-xs font-medium text-brand-charcoal/65">
              No recorded expenses yet. Add your first meal expense in My
              Budget.
            </p>
            <Link
              to={ROUTES.BUDGET}
              className="mt-3 inline-flex rounded-xl bg-brand-orange px-3.5 py-2 text-xs font-bold text-brand-white hover:opacity-95"
            >
              Add Expense
            </Link>
          </div>
        ) : (
          <div className="mt-3 divide-y divide-brand-charcoal/10">
            {recentRecords.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 py-2.5 text-xs sm:text-sm"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-brand-charcoal">
                    {item.title}
                  </p>
                  <p className="truncate text-xs text-brand-charcoal/60">
                    {item.category} · {item.merchant} · {item.date}
                  </p>
                </div>
                <span className="shrink-0 font-bold text-brand-charcoal">
                  ₹{item.amount.toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <FoodRecommendations items={DEMO_FOOD_RECOMMENDATIONS} />
      <AvailableOffers offers={DEMO_OFFERS} />
    </div>
  )
}

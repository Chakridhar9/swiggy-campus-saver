import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { CategorySpendingPoint } from '../../types/budget'
import type {
  MonthlyTrendPoint,
  PaymentMethodPoint,
} from '../../types/history'

interface SpendingHistoryChartsProps {
  monthlyTrend: MonthlyTrendPoint[]
  categoryData: CategorySpendingPoint[]
  paymentData: PaymentMethodPoint[]
}

export function SpendingHistoryCharts({
  monthlyTrend,
  categoryData,
  paymentData,
}: SpendingHistoryChartsProps) {
  const hasAnyExpenses = categoryData.some((c) => c.amount > 0)

  return (
    <section aria-label="Spending history analytics" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-brand-charcoal sm:text-lg">
            Spending Analytics
          </h2>
          <p className="text-xs text-brand-charcoal/65">
            Monthly trend, category distribution, and payment breakdown from
            recorded expenses
          </p>
        </div>
        <span className="rounded-full bg-brand-charcoal/8 px-3 py-1 text-[11px] font-semibold text-brand-charcoal/75">
          Live Synced Data
        </span>
      </div>

      {!hasAnyExpenses ? (
        <div className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-8 text-center shadow-xs">
          <p className="text-sm font-bold text-brand-charcoal">
            Insufficient transaction data for analytics
          </p>
          <p className="mt-1 text-xs text-brand-charcoal/65">
            Record expenses on the My Budget page to populate monthly trends,
            category distribution, and payment method charts.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <article className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs">
            <h3 className="mb-1 text-sm font-bold text-brand-charcoal">
              Monthly Spending Trend
            </h3>
            <p className="mb-4 text-[11px] text-brand-charcoal/60">
              {monthlyTrend.length === 1
                ? 'Showing recorded data for 1 month'
                : `Showing ${monthlyTrend.length} recorded months`}
            </p>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthlyTrend}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#282C3F"
                    strokeOpacity={0.1}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="monthLabel"
                    tick={{ fill: '#282C3F', fontSize: 11 }}
                    axisLine={{ stroke: '#282C3F', strokeOpacity: 0.15 }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#282C3F', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v: number) => `₹${v}`}
                  />
                  <Tooltip
                    formatter={(v) => [`₹${String(v ?? 0)}`, 'Spent']}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '12px',
                      border: '1px solid rgba(40, 44, 63, 0.12)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="amount"
                    fill="#FC8019"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={42}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </article>

          <article className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs">
            <h3 className="mb-1 text-sm font-bold text-brand-charcoal">
              Category Distribution
            </h3>
            <p className="mb-4 text-[11px] text-brand-charcoal/60">
              Total expenditure by meal category
            </p>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryData}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#282C3F"
                    strokeOpacity={0.1}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="category"
                    tick={{ fill: '#282C3F', fontSize: 10 }}
                    axisLine={{ stroke: '#282C3F', strokeOpacity: 0.15 }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#282C3F', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v: number) => `₹${v}`}
                  />
                  <Tooltip
                    formatter={(v) => [`₹${String(v ?? 0)}`, 'Spent']}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '12px',
                      border: '1px solid rgba(40, 44, 63, 0.12)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="amount" radius={[8, 8, 0, 0]} maxBarSize={38}>
                    {categoryData.map((entry) => (
                      <Cell key={entry.category} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </article>

          <article className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs">
            <h3 className="mb-1 text-sm font-bold text-brand-charcoal">
              Payment Method Breakdown
            </h3>
            <p className="mb-4 text-[11px] text-brand-charcoal/60">
              How recorded expenses were paid
            </p>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={paymentData}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#282C3F"
                    strokeOpacity={0.1}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="method"
                    tick={{ fill: '#282C3F', fontSize: 10 }}
                    axisLine={{ stroke: '#282C3F', strokeOpacity: 0.15 }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#282C3F', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v: number) => `₹${v}`}
                  />
                  <Tooltip
                    formatter={(v) => [`₹${String(v ?? 0)}`, 'Spent']}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '12px',
                      border: '1px solid rgba(40, 44, 63, 0.12)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="amount" radius={[8, 8, 0, 0]} maxBarSize={38}>
                    {paymentData.map((entry) => (
                      <Cell key={entry.method} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </article>
        </div>
      )}
    </section>
  )
}

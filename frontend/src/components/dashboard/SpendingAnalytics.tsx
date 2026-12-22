import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type {
  CategorySpendPoint,
  WeeklySpendPoint,
} from '../../types/dashboard'

interface SpendingAnalyticsProps {
  weeklyData: WeeklySpendPoint[]
  categoryData: CategorySpendPoint[]
}

export function SpendingAnalytics({
  weeklyData,
  categoryData,
}: SpendingAnalyticsProps) {
  return (
    <section aria-label="Spending analytics" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-brand-charcoal sm:text-lg">
            Spending Analytics
          </h2>
          <p className="text-xs text-brand-charcoal/65">
            Weekly trend &amp; category breakdown using sample demonstration
            data
          </p>
        </div>
        <span className="rounded-full bg-brand-charcoal/8 px-3 py-1 text-[11px] font-semibold text-brand-charcoal/75">
          Sample Data
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <article className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-bold text-brand-charcoal">
              Weekly Spending vs. Daily Target
            </h3>
            <span className="text-xs font-medium text-brand-orange">
              ₹ / day
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={weeklyData}
                margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#282C3F"
                  strokeOpacity={0.1}
                />
                <XAxis
                  dataKey="day"
                  tick={{ fill: '#282C3F', fontSize: 12 }}
                  axisLine={{ stroke: '#282C3F', strokeOpacity: 0.15 }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#282C3F', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value: number) => `₹${value}`}
                />
                <Tooltip
                  formatter={(value) => [`₹${String(value ?? 0)}`, 'Amount']}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    border: '1px solid rgba(40, 44, 63, 0.12)',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="spent"
                  name="Spent"
                  stroke="#FC8019"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#FC8019', strokeWidth: 2, stroke: '#FFFFFF' }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="target"
                  name="Target"
                  stroke="#16A34A"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-bold text-brand-charcoal">
              Spending Category Breakdown
            </h3>
            <span className="text-xs font-medium text-brand-charcoal/65">
              Total: ₹2,450
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryData}
                margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#282C3F"
                  strokeOpacity={0.1}
                  vertical={false}
                />
                <XAxis
                  dataKey="category"
                  tick={{ fill: '#282C3F', fontSize: 11 }}
                  axisLine={{ stroke: '#282C3F', strokeOpacity: 0.15 }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#282C3F', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value: number) => `₹${value}`}
                />
                <Tooltip
                  formatter={(value) => [`₹${String(value ?? 0)}`, 'Spent']}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    border: '1px solid rgba(40, 44, 63, 0.12)',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="amount" radius={[8, 8, 0, 0]} maxBarSize={48}>
                  {categoryData.map((entry) => (
                    <Cell key={entry.category} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </div>
    </section>
  )
}

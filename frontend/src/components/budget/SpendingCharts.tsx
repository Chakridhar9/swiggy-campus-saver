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
import type {
  CategorySpendingPoint,
  WeeklySpendingPoint,
} from '../../types/budget'

interface SpendingChartsProps {
  categoryData: CategorySpendingPoint[]
  weeklyData: WeeklySpendingPoint[]
}

export function SpendingCharts({
  categoryData,
  weeklyData,
}: SpendingChartsProps) {
  return (
    <section aria-label="Budget spending analytics" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-brand-charcoal sm:text-lg">
            Spending Analytics
          </h2>
          <p className="text-xs text-brand-charcoal/65">
            Updates live as you add, edit, or delete recorded expenses
          </p>
        </div>
        <span className="rounded-full bg-brand-charcoal/8 px-3 py-1 text-[11px] font-semibold text-brand-charcoal/75">
          Live Local Calculation
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <article className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs">
          <h3 className="mb-4 text-sm font-bold text-brand-charcoal">
            Category-Wise Spending
          </h3>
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
                <Bar dataKey="amount" radius={[8, 8, 0, 0]} maxBarSize={42}>
                  {categoryData.map((entry) => (
                    <Cell key={entry.category} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs">
          <h3 className="mb-4 text-sm font-bold text-brand-charcoal">
            Weekly Spending (Mon – Sun)
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={weeklyData}
                margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#282C3F"
                  strokeOpacity={0.1}
                  vertical={false}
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
                  formatter={(value) => [`₹${String(value ?? 0)}`, 'Spent']}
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
      </div>
    </section>
  )
}

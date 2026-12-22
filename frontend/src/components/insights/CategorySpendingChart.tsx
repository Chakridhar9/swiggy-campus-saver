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
import type { CategoryInsightPoint } from '../../types/insights'

interface CategorySpendingChartProps {
  data: CategoryInsightPoint[]
}

export function CategorySpendingChart({ data }: CategorySpendingChartProps) {
  const hasSpending = data.some((d) => d.amount > 0)

  return (
    <article className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-brand-charcoal">
            Category-Wise Spending Analysis
          </h2>
          <p className="text-xs text-brand-charcoal/65">
            Expenditure and share across all 6 meal categories
          </p>
        </div>
        <span className="rounded-full bg-brand-charcoal/8 px-2.5 py-1 text-[11px] font-semibold text-brand-charcoal/75">
          Recorded Data
        </span>
      </div>

      {!hasSpending ? (
        <div className="flex h-64 items-center justify-center rounded-xl bg-brand-bg p-6 text-center">
          <p className="text-xs font-medium text-brand-charcoal/65">
            No recorded expenses yet to display category breakdown.
          </p>
        </div>
      ) : (
        <>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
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
                  tick={{ fill: '#282C3F', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value: number) => `₹${value}`}
                />
                <Tooltip
                  formatter={(value) => [
                    `₹${Number(value ?? 0).toLocaleString('en-IN')}`,
                    'Spent',
                  ]}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    border: '1px solid rgba(40, 44, 63, 0.12)',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="amount" radius={[8, 8, 0, 0]} maxBarSize={42}>
                  {data.map((entry) => (
                    <Cell key={entry.category} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-brand-charcoal/10 pt-3 sm:grid-cols-3">
            {data.map((item) => (
              <div
                key={item.category}
                className="flex items-center justify-between rounded-lg bg-brand-bg px-2.5 py-1.5 text-xs"
              >
                <span className="flex items-center gap-1.5 font-medium text-brand-charcoal">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  {item.category}
                </span>
                <span className="font-bold text-brand-charcoal">
                  {item.percentage}%
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </article>
  )
}

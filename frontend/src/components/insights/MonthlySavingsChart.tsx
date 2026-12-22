import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { MonthlyComparisonPoint } from '../../types/insights'

interface MonthlySavingsChartProps {
  data: MonthlyComparisonPoint[]
}

export function MonthlySavingsChart({ data }: MonthlySavingsChartProps) {
  return (
    <article className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-brand-charcoal">
            Monthly Expenditure vs. Realised Savings
          </h2>
          <p className="text-xs text-brand-charcoal/65">
            Shows only months with actual recorded expense data
          </p>
        </div>
        <span className="rounded-full bg-brand-charcoal/8 px-2.5 py-1 text-[11px] font-semibold text-brand-charcoal/75">
          INR (₹)
        </span>
      </div>

      {data.length === 0 ? (
        <div className="flex h-64 items-center justify-center rounded-xl bg-brand-bg p-6 text-center">
          <p className="text-xs font-medium text-brand-charcoal/65">
            No recorded monthly expenditure data available yet.
          </p>
        </div>
      ) : (
        <div className="h-64 w-full">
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
                dataKey="monthLabel"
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
                formatter={(value, name) => [
                  `₹${Number(value ?? 0).toLocaleString('en-IN')}`,
                  String(name),
                ]}
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '12px',
                  border: '1px solid rgba(40, 44, 63, 0.12)',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar
                dataKey="expenditure"
                name="Expenditure"
                fill="#282C3F"
                radius={[8, 8, 0, 0]}
                maxBarSize={42}
              />
              <Bar
                dataKey="realisedSavings"
                name="Verified Realised Savings"
                fill="#16A34A"
                radius={[8, 8, 0, 0]}
                maxBarSize={42}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </article>
  )
}

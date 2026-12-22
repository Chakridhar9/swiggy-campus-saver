import { ArrowRight, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import type { AiInsightData } from '../../types/dashboard'

interface AiSavingsInsightCardProps {
  insight: AiInsightData
}

export function AiSavingsInsightCard({ insight }: AiSavingsInsightCardProps) {
  return (
    <section
      aria-label="AI savings insight"
      className="rounded-2xl border border-brand-orange/25 bg-brand-charcoal p-5 text-brand-white shadow-sm sm:p-6"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-orange text-brand-white">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold tracking-wide text-brand-orange uppercase">
              {insight.headline}
            </p>
            <p className="mt-1 text-sm leading-relaxed font-medium text-brand-white/95 sm:text-base">
              {insight.message}
            </p>
          </div>
        </div>

        <Link
          to={ROUTES.ASSISTANT}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-orange px-4 py-2.5 text-sm font-semibold text-brand-white transition-opacity hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-brand-orange focus:ring-offset-2 focus:ring-offset-brand-charcoal"
        >
          <span>{insight.ctaLabel}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}

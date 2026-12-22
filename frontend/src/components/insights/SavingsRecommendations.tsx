import { ArrowRight, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { SavingsRecommendationItem } from '../../types/insights'

interface SavingsRecommendationsProps {
  recommendations: SavingsRecommendationItem[]
}

export function SavingsRecommendations({
  recommendations,
}: SavingsRecommendationsProps) {
  return (
    <section aria-label="Personalized savings recommendations" className="space-y-4">
      <div>
        <h2 className="text-base font-bold text-brand-charcoal sm:text-lg">
          Personalized Savings Recommendations
        </h2>
        <p className="text-xs text-brand-charcoal/65">
          Actionable next steps derived from your recorded budget, expenses, and
          eligible demonstration offers
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {recommendations.map((rec) => (
          <article
            key={rec.id}
            className="flex flex-col justify-between rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-brand-charcoal sm:text-base">
                  {rec.title}
                </h3>
                {rec.potentialBenefit ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-orange/12 px-2.5 py-0.5 text-[11px] font-semibold text-brand-orange">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    {rec.potentialBenefit}
                  </span>
                ) : null}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-brand-charcoal/75 sm:text-sm">
                {rec.explanation}
              </p>
            </div>

            <div className="mt-4 border-t border-brand-charcoal/10 pt-3">
              <Link
                to={rec.actionTo}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-orange hover:underline"
              >
                <span>{rec.actionLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

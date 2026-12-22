import { Award, CheckCircle2 } from 'lucide-react'
import { DIETARY_OPTIONS } from '../../constants/foodDiscoveryData'
import type { DietaryPreference } from '../../types/food'
import type {
  FoodCostAnalysis,
  SmartRecommendationResult,
} from '../../utils/foodComparison'

interface SmartRecommendationBannerProps {
  recommendation: SmartRecommendationResult | null
  recommendedAnalysis: FoodCostAnalysis | undefined
  preferredDiet: DietaryPreference
  onPreferredDietChange: (diet: DietaryPreference) => void
}

export function SmartRecommendationBanner({
  recommendation,
  recommendedAnalysis,
  preferredDiet,
  onPreferredDietChange,
}: SmartRecommendationBannerProps) {
  if (!recommendation || !recommendedAnalysis) return null

  const { item, estimatedPayable } = recommendedAnalysis

  return (
    <section
      aria-label="Smart value recommendation"
      className="rounded-2xl border border-brand-orange/30 bg-brand-charcoal p-5 text-brand-white shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-orange px-3 py-1 text-xs font-bold tracking-wide text-brand-white uppercase">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              BEST VALUE FOR YOU
            </span>
            <span className="rounded-full bg-brand-white/10 px-2.5 py-1 text-xs font-semibold text-brand-white/90">
              Value Score: {recommendation.score}/100
            </span>
          </div>

          <div>
            <h2 className="text-xl font-bold text-brand-white sm:text-2xl">
              {item.name}{' '}
              <span className="text-brand-orange">· Est. ₹{estimatedPayable}</span>
            </h2>
            <p className="mt-0.5 text-sm text-brand-white/75">
              {item.restaurant} · {item.cuisine} ({item.dietary})
            </p>
          </div>

          <ul className="space-y-1.5 pt-1 text-xs text-brand-white/90 sm:text-sm">
            {recommendation.reasons.map((reason) => (
              <li key={reason} className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand-success"
                  aria-hidden="true"
                />
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="shrink-0 rounded-xl bg-brand-white/8 p-3.5 lg:w-64">
          <p className="text-[11px] font-semibold tracking-wide text-brand-white/70 uppercase">
            Preference Weighting
          </p>
          <p className="mt-0.5 text-xs text-brand-white/65">
            Adjust preference to re-score options:
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {DIETARY_OPTIONS.map((option) => {
              const isActive = preferredDiet === option
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => onPreferredDietChange(option)}
                  aria-pressed={isActive}
                  className={[
                    'rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors',
                    isActive
                      ? 'bg-brand-orange text-brand-white'
                      : 'bg-brand-white/10 text-brand-white/80 hover:bg-brand-white/20',
                  ].join(' ')}
                >
                  {option}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

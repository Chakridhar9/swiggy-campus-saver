import { BarChart3, Sparkles, TicketPercent, UtensilsCrossed, Wallet } from 'lucide-react'
import { QUICK_ACTIONS } from '../../constants/assistantDemoData'

interface QuickActionsProps {
  disabled: boolean
  onSelectAction: (query: string) => void
}

const ACTION_ICONS: Record<string, typeof Sparkles> = {
  'find-food': UtensilsCrossed,
  'check-budget': Wallet,
  'optimise-coupons': TicketPercent,
  'analyse-spending': BarChart3,
}

export function QuickActions({ disabled, onSelectAction }: QuickActionsProps) {
  return (
    <div
      aria-label="Quick assistant actions"
      className="flex flex-wrap gap-2 border-b border-brand-charcoal/10 bg-brand-bg/70 px-5 py-3"
    >
      {QUICK_ACTIONS.map((action) => {
        const Icon = ACTION_ICONS[action.id] ?? Sparkles
        return (
          <button
            key={action.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelectAction(action.query)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-brand-charcoal/12 bg-brand-white px-3 py-1.5 text-xs font-semibold text-brand-charcoal shadow-2xs transition-colors hover:border-brand-orange hover:text-brand-orange disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Icon className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
            <span>{action.label}</span>
          </button>
        )
      })}
    </div>
  )
}

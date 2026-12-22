import { AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react'
import type { BudgetAlertItem } from '../../types/budget'

interface BudgetAlertsProps {
  alerts: BudgetAlertItem[]
}

const ALERT_STYLES: Record<
  BudgetAlertItem['level'],
  { container: string; icon: typeof CheckCircle2; iconClass: string }
> = {
  info: {
    container: 'border-brand-success/25 bg-brand-success/8 text-brand-charcoal',
    icon: CheckCircle2,
    iconClass: 'text-brand-success',
  },
  warning: {
    container: 'border-brand-warning/35 bg-brand-warning/12 text-brand-charcoal',
    icon: AlertTriangle,
    iconClass: 'text-brand-warning',
  },
  danger: {
    container: 'border-red-500/30 bg-red-500/10 text-red-900',
    icon: AlertCircle,
    iconClass: 'text-red-600',
  },
}

export function BudgetAlerts({ alerts }: BudgetAlertsProps) {
  return (
    <section aria-label="Budget alerts" className="space-y-3">
      {alerts.map((alert) => {
        const style = ALERT_STYLES[alert.level]
        const Icon = style.icon
        return (
          <div
            key={alert.id}
            role="status"
            className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 ${style.container}`}
          >
            <Icon
              className={`mt-0.5 h-5 w-5 shrink-0 ${style.iconClass}`}
              aria-hidden="true"
            />
            <div>
              <p className="text-xs font-bold uppercase tracking-wide">
                {alert.title}
              </p>
              <p className="mt-0.5 text-sm font-medium">{alert.message}</p>
            </div>
          </div>
        )
      })}
    </section>
  )
}

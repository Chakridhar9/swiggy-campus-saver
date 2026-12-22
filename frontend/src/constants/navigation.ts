import type { LucideIcon } from 'lucide-react'
import {
  History,
  LayoutDashboard,
  Scale,
  Settings,
  Sparkles,
  TicketPercent,
  TrendingUp,
  User,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react'
import { ROUTES, type AppRoutePath } from './routes'

export interface NavItem {
  label: string
  path: AppRoutePath
  icon: LucideIcon
}

export const SIDEBAR_NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', path: ROUTES.DASHBOARD, icon: LayoutDashboard },
  { label: 'Discover Food', path: ROUTES.DISCOVER, icon: UtensilsCrossed },
  { label: 'Food Comparison', path: ROUTES.COMPARE, icon: Scale },
  { label: 'Smart Coupons', path: ROUTES.COUPONS, icon: TicketPercent },
  { label: 'AI Assistant', path: ROUTES.ASSISTANT, icon: Sparkles },
  { label: 'My Budget', path: ROUTES.BUDGET, icon: Wallet },
  { label: 'Spending History', path: ROUTES.HISTORY, icon: History },
  { label: 'Savings Insights', path: ROUTES.INSIGHTS, icon: TrendingUp },
  { label: 'Profile', path: ROUTES.PROFILE, icon: User },
  { label: 'Settings', path: ROUTES.SETTINGS, icon: Settings },
]

export const PAGE_TITLES: Record<string, string> = {
  [ROUTES.DASHBOARD]: 'Dashboard',
  [ROUTES.DISCOVER]: 'Discover Food',
  [ROUTES.COMPARE]: 'Food Comparison',
  [ROUTES.COUPONS]: 'Smart Coupons',
  [ROUTES.ASSISTANT]: 'AI Assistant',
  [ROUTES.BUDGET]: 'My Budget',
  [ROUTES.HISTORY]: 'Spending History',
  [ROUTES.INSIGHTS]: 'Savings Insights',
  [ROUTES.PROFILE]: 'Profile',
  [ROUTES.SETTINGS]: 'Settings',
}

import type { RouteObject } from 'react-router-dom'
import { ProtectedRoute } from '../components/auth/ProtectedRoute'
import { PublicOnlyRoute } from '../components/auth/PublicOnlyRoute'
import { ROUTES } from '../constants/routes'
import { AppLayout } from '../layouts/AppLayout'
import { HomePage } from '../pages/HomePage'
import { AssistantPage } from '../pages/assistant/AssistantPage'
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage'
import { LoginPage } from '../pages/auth/LoginPage'
import { OnboardingPage } from '../pages/auth/OnboardingPage'
import { RegisterPage } from '../pages/auth/RegisterPage'
import { BudgetPage } from '../pages/budget/BudgetPage'
import { HistoryPage } from '../pages/budget/HistoryPage'
import { CouponsPage } from '../pages/coupons/CouponsPage'
import { DashboardPage } from '../pages/dashboard/DashboardPage'
import { ComparePage } from '../pages/discovery/ComparePage'
import { DiscoverPage } from '../pages/discovery/DiscoverPage'
import { InsightsPage } from '../pages/insights/InsightsPage'
import { ProfilePage } from '../pages/profile/ProfilePage'
import { SettingsPage } from '../pages/profile/SettingsPage'

export const appRoutes: RouteObject[] = [
  {
    path: ROUTES.HOME,
    element: <HomePage />,
  },
  {
    element: <PublicOnlyRoute />,
    children: [
      {
        path: ROUTES.LOGIN,
        element: <LoginPage />,
      },
      {
        path: ROUTES.REGISTER,
        element: <RegisterPage />,
      },
      {
        path: ROUTES.FORGOT_PASSWORD,
        element: <ForgotPasswordPage />,
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: ROUTES.ONBOARDING,
        element: <OnboardingPage />,
      },
      {
        element: <AppLayout />,
        children: [
          {
            path: ROUTES.DASHBOARD,
            element: <DashboardPage />,
          },
          {
            path: ROUTES.DISCOVER,
            element: <DiscoverPage />,
          },
          {
            path: ROUTES.COMPARE,
            element: <ComparePage />,
          },
          {
            path: ROUTES.COUPONS,
            element: <CouponsPage />,
          },
          {
            path: ROUTES.ASSISTANT,
            element: <AssistantPage />,
          },
          {
            path: ROUTES.BUDGET,
            element: <BudgetPage />,
          },
          {
            path: ROUTES.HISTORY,
            element: <HistoryPage />,
          },
          {
            path: ROUTES.INSIGHTS,
            element: <InsightsPage />,
          },
          {
            path: ROUTES.PROFILE,
            element: <ProfilePage />,
          },
          {
            path: ROUTES.SETTINGS,
            element: <SettingsPage />,
          },
        ],
      },
    ],
  },
]

import { Loader2 } from 'lucide-react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import { useAuth } from '../../contexts/AuthContext'

export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-brand-bg p-6 text-brand-charcoal">
        <div className="flex items-center gap-3 rounded-2xl border border-brand-charcoal/10 bg-brand-white px-6 py-4 shadow-xs">
          <Loader2
            className="h-5 w-5 animate-spin text-brand-orange"
            aria-hidden="true"
          />
          <span className="text-sm font-semibold">
            Restoring your session...
          </span>
        </div>
      </main>
    )
  }

  if (!isAuthenticated) {
    return (
      <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />
    )
  }

  return <Outlet />
}

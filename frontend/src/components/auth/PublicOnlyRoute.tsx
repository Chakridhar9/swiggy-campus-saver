import { Loader2 } from 'lucide-react'
import { Navigate, Outlet } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import { useAuth } from '../../contexts/AuthContext'

export function PublicOnlyRoute() {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-brand-bg p-6 text-brand-charcoal">
        <div className="flex items-center gap-3 rounded-2xl border border-brand-charcoal/10 bg-brand-white px-6 py-4 shadow-xs">
          <Loader2
            className="h-5 w-5 animate-spin text-brand-orange"
            aria-hidden="true"
          />
          <span className="text-sm font-semibold">Loading...</span>
        </div>
      </main>
    )
  }

  if (isAuthenticated) {
    return <Navigate to={ROUTES.DASHBOARD} replace />
  }

  return <Outlet />
}

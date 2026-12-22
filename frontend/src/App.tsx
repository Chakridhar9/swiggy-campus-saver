import { useEffect } from 'react'
import { AuthProvider } from './contexts/AuthContext'
import { ComparisonProvider } from './contexts/ComparisonContext'
import { FinanceProvider } from './contexts/FinanceContext'
import { AppRouter } from './routes/AppRouter'
import { applyThemePreference, loadAppSettings } from './utils/settingsStorage'

function App() {
  useEffect(() => {
    applyThemePreference(loadAppSettings().appearance)
  }, [])

  return (
    <AuthProvider>
      <FinanceProvider>
        <ComparisonProvider>
          <AppRouter />
        </ComparisonProvider>
      </FinanceProvider>
    </AuthProvider>
  )
}

export default App

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { setOnUnauthorizedHandler } from '../services/api/client'
import {
  getCurrentStudentApi,
  loginApi,
  logoutApi,
  registerApi,
  sendVerificationOtpApi,
  verifyEmailApi,
} from '../services/modules/authService'
import {
  getPreferencesApi,
  getProfileApi,
} from '../services/modules/profileService'
import type {
  AuthUser,
  BackendStudentProfile,
  BackendUserPreferences,
  LoginPayload,
  MessageResponse,
  RegisterPayload,
  RegisterResponse,
  VerifyEmailPayload,
} from '../types/auth'
import { mapBackendPrefsToFrontend } from '../utils/preferenceMapper'
import { saveFoodPreferences } from '../utils/profileStorage'
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from '../utils/tokenStorage'

interface AuthContextValue {
  user: AuthUser | null
  profile: BackendStudentProfile | null
  preferences: BackendUserPreferences | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (payload: LoginPayload) => Promise<AuthUser>
  register: (payload: RegisterPayload) => Promise<RegisterResponse>
  verifyEmail: (payload: VerifyEmailPayload) => Promise<MessageResponse>
  resendVerificationOtp: (email: string) => Promise<MessageResponse>
  logout: () => Promise<void>
  refreshUserSessionData: () => Promise<void>
  setProfileState: (profile: BackendStudentProfile | null) => void
  setPreferencesState: (prefs: BackendUserPreferences | null) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [profile, setProfile] = useState<BackendStudentProfile | null>(null)
  const [preferences, setPreferences] = useState<BackendUserPreferences | null>(
    null,
  )
  const [isLoading, setIsLoading] = useState<boolean>(true)

  const clearLocalSession = useCallback(() => {
    clearAccessToken()
    setUser(null)
    setProfile(null)
    setPreferences(null)
  }, [])

  const loadAuthenticatedDetails = useCallback(async () => {
    const [currentUser, profileStatus, userPrefs] = await Promise.all([
      getCurrentStudentApi(),
      getProfileApi(),
      getPreferencesApi(),
    ])
    setUser(currentUser)
    setProfile(profileStatus.profile)
    setPreferences(userPrefs)
    saveFoodPreferences(mapBackendPrefsToFrontend(userPrefs))
    return currentUser
  }, [])

  useEffect(() => {
    setOnUnauthorizedHandler(() => {
      clearLocalSession()
    })
    return () => setOnUnauthorizedHandler(null)
  }, [clearLocalSession])

  useEffect(() => {
    let active = true

    async function initSession() {
      const token = getAccessToken()
      if (!token) {
        if (active) setIsLoading(false)
        return
      }

      try {
        await loadAuthenticatedDetails()
      } catch {
        if (active) clearLocalSession()
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void initSession()
    return () => {
      active = false
    }
  }, [clearLocalSession, loadAuthenticatedDetails])

  const login = useCallback(
    async (payload: LoginPayload): Promise<AuthUser> => {
      const tokenResponse = await loginApi(payload)
      setAccessToken(tokenResponse.access_token)
      try {
        return await loadAuthenticatedDetails()
      } catch (err) {
        clearLocalSession()
        throw err
      }
    },
    [clearLocalSession, loadAuthenticatedDetails],
  )

  const register = useCallback(
    async (payload: RegisterPayload): Promise<RegisterResponse> => {
      return registerApi(payload)
    },
    [],
  )

  const verifyEmail = useCallback(
    async (payload: VerifyEmailPayload): Promise<MessageResponse> => {
      return verifyEmailApi(payload)
    },
    [],
  )

  const resendVerificationOtp = useCallback(
    async (email: string): Promise<MessageResponse> => {
      return sendVerificationOtpApi({ email })
    },
    [],
  )

  const logout = useCallback(async (): Promise<void> => {
    try {
      if (getAccessToken()) {
        await logoutApi()
      }
    } catch {
      // Clear local state even if backend revocation request fails
    } finally {
      clearLocalSession()
    }
  }, [clearLocalSession])

  const refreshUserSessionData = useCallback(async (): Promise<void> => {
    if (!getAccessToken()) return
    await loadAuthenticatedDetails()
  }, [loadAuthenticatedDetails])

  const setPreferencesState = useCallback(
    (prefs: BackendUserPreferences | null) => {
      setPreferences(prefs)
      if (prefs) {
        saveFoodPreferences(mapBackendPrefsToFrontend(prefs))
      }
    },
    [],
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      preferences,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      register,
      verifyEmail,
      resendVerificationOtp,
      logout,
      refreshUserSessionData,
      setProfileState: setProfile,
      setPreferencesState,
    }),
    [
      user,
      profile,
      preferences,
      isLoading,
      login,
      register,
      verifyEmail,
      resendVerificationOtp,
      logout,
      refreshUserSessionData,
      setPreferencesState,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}

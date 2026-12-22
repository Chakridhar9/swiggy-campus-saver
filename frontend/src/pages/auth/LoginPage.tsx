import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  AuthInput,
  AuthPrimaryButton,
  PasswordInput,
} from '../../components/auth/AuthFormControls'
import { AuthFormCard, AuthLayout } from '../../components/auth/AuthLayout'
import { OtpVerificationForm } from '../../components/auth/OtpVerificationForm'
import { ROUTES } from '../../constants/routes'
import { useAuth } from '../../contexts/AuthContext'
import type { ApiError } from '../../types/api'

interface LocationState {
  from?: { pathname?: string }
}

export function LoginPage() {
  const { login, resendVerificationOtp } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as LocationState | null

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [needsVerification, setNeedsVerification] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const trimmedEmail = email.trim()

    if (!trimmedEmail || !password) {
      setError('Please enter both your email address and password.')
      return
    }

    setError(null)
    setNeedsVerification(false)
    setIsSubmitting(true)

    try {
      await login({ email: trimmedEmail, password })
      const destination = state?.from?.pathname || ROUTES.DASHBOARD
      navigate(destination, { replace: true })
    } catch (err) {
      const apiErr = err as ApiError
      setError(apiErr.message || 'Invalid email or password.')
      if (
        apiErr.status === 403 &&
        apiErr.message.toLowerCase().includes('verified')
      ) {
        setNeedsVerification(true)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleOpenOtpVerification() {
    try {
      await resendVerificationOtp(email.trim())
    } catch {
      // Proceed to OTP form even if cooldown is active
    }
  }

  return (
    <AuthLayout
      brandHeadline="Welcome back to smarter campus dining."
      brandDescription="Sign in to check your remaining monthly food budget, compare dishes, and find eligible coupons."
    >
      <AuthFormCard
        title={needsVerification ? 'Verify your email' : 'Sign in to Campus Saver'}
        subtitle={
          needsVerification
            ? 'Complete email verification before signing in.'
            : 'Access your student food budget, savings insights, and preferences.'
        }
      >
        {needsVerification ? (
          <div className="space-y-4">
            <OtpVerificationForm
              email={email.trim()}
              initialMessage="Your email is not verified yet. Enter your 6-digit code or resend a new one."
              onVerified={() => setNeedsVerification(false)}
              onBack={() => setNeedsVerification(false)}
              backLabel="Back to Sign In"
            />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <AuthInput
              id="login-email"
              label="Email Address"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@campus.edu"
            />

            <div>
              <PasswordInput
                id="login-password"
                label="Password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
              />
              <div className="mt-1.5 flex justify-end">
                <Link
                  to={ROUTES.FORGOT_PASSWORD}
                  className="text-xs font-semibold text-[#FC8019] hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>
            </div>

            {error ? (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300"
              >
                <p>{error}</p>
                {error.toLowerCase().includes('verified') && email.trim() ? (
                  <button
                    type="button"
                    onClick={() => {
                      void handleOpenOtpVerification()
                      setNeedsVerification(true)
                    }}
                    className="mt-1.5 font-bold text-[#FC8019] underline"
                  >
                    Verify Email Now
                  </button>
                ) : null}
              </div>
            ) : null}

            <AuthPrimaryButton
              type="submit"
              isLoading={isSubmitting}
              loadingText="Signing in..."
            >
              Sign In
            </AuthPrimaryButton>

            <p className="pt-2 text-center text-xs text-slate-600 dark:text-slate-400">
              Don&apos;t have an account?{' '}
              <Link
                to={ROUTES.REGISTER}
                className="font-bold text-[#FC8019] hover:underline"
              >
                Create Account
              </Link>
            </p>
          </form>
        )}
      </AuthFormCard>
    </AuthLayout>
  )
}

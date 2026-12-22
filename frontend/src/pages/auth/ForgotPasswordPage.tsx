import { CheckCircle2, RefreshCw } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  AuthInput,
  AuthPrimaryButton,
  PasswordInput,
} from '../../components/auth/AuthFormControls'
import { AuthFormCard, AuthLayout } from '../../components/auth/AuthLayout'
import { ROUTES } from '../../constants/routes'
import { forgotPasswordApi, resetPasswordApi } from '../../services/modules/authService'
import type { ApiError } from '../../types/api'

export function ForgotPasswordPage() {
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request')
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [cooldownSeconds, setCooldownSeconds] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  useEffect(() => {
    if (cooldownSeconds <= 0) return
    const timer = setInterval(() => {
      setCooldownSeconds((prev) => Math.max(0, prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [cooldownSeconds])

  async function handleRequestReset(event: FormEvent) {
    event.preventDefault()
    const trimmedEmail = email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.')
      return
    }

    setError(null)
    setStatusMessage(null)
    setIsSubmitting(true)

    try {
      const response = await forgotPasswordApi({ email: trimmedEmail })
      setStatusMessage(response.message)
      setCooldownSeconds(60)
      setStep('reset')
    } catch (err) {
      const apiErr = err as ApiError
      setError(apiErr.message || 'Unable to send password reset code.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleResendCode() {
    if (cooldownSeconds > 0 || isSubmitting) return
    setError(null)
    setStatusMessage(null)
    setIsSubmitting(true)
    try {
      const response = await forgotPasswordApi({ email: email.trim() })
      setStatusMessage(response.message)
      setCooldownSeconds(60)
    } catch (err) {
      const apiErr = err as ApiError
      setError(apiErr.message || 'Unable to resend reset code.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleResetPassword(event: FormEvent) {
    event.preventDefault()
    const trimmedOtp = otp.trim()
    if (!/^\d{6}$/.test(trimmedOtp)) {
      setError('Please enter a valid 6-digit reset code.')
      return
    }
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setError(null)
    setStatusMessage(null)
    setIsSubmitting(true)

    try {
      const response = await resetPasswordApi({
        email: email.trim(),
        otp: trimmedOtp,
        new_password: newPassword,
        confirm_password: confirmPassword,
      })
      setStatusMessage(response.message)
      setStep('done')
    } catch (err) {
      const apiErr = err as ApiError
      setError(apiErr.message || 'Could not reset password. Please check your code.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      brandHeadline="Recover access to your student account."
      brandDescription="Reset your password securely with a 6-digit verification code sent to your registered email address."
    >
      <AuthFormCard
        title={
          step === 'done'
            ? 'Password updated'
            : step === 'reset'
              ? 'Reset your password'
              : 'Forgot your password?'
        }
        subtitle={
          step === 'done'
            ? 'You can now sign in with your new password.'
            : step === 'reset'
              ? `Enter the 6-digit code sent to ${email.trim()} and choose a new password.`
              : 'Enter your registered email address and we will send you a 6-digit reset code.'
        }
      >
        {statusMessage ? (
          <div
            role="status"
            className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-[#16A34A] dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        ) : null}

        {error ? (
          <p
            role="alert"
            className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300"
          >
            {error}
          </p>
        ) : null}

        {step === 'request' && (
          <form onSubmit={handleRequestReset} className="space-y-4" noValidate>
            <AuthInput
              id="forgot-email"
              label="Registered Email Address"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@campus.edu"
            />

            <AuthPrimaryButton
              type="submit"
              isLoading={isSubmitting}
              loadingText="Sending reset code..."
            >
              Send Reset Code
            </AuthPrimaryButton>

            <p className="pt-2 text-center text-xs text-slate-600 dark:text-slate-400">
              Remembered your password?{' '}
              <Link
                to={ROUTES.LOGIN}
                className="font-bold text-[#FC8019] hover:underline"
              >
                Back to Sign In
              </Link>
            </p>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={handleResetPassword} className="space-y-4" noValidate>
            <AuthInput
              id="reset-otp"
              label="6-Digit Reset Code"
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              placeholder="123456"
              className="text-center font-display text-base font-bold tracking-[0.3em]"
            />

            <PasswordInput
              id="reset-new-password"
              label="New Password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Create a new password"
              hint="Minimum 8 characters with uppercase, lowercase, and a number."
              showPassword={showPassword}
              onToggleVisibility={() => setShowPassword((prev) => !prev)}
            />

            <PasswordInput
              id="reset-confirm-password"
              label="Confirm New Password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your new password"
              showPassword={showPassword}
              onToggleVisibility={() => setShowPassword((prev) => !prev)}
            />

            <AuthPrimaryButton
              type="submit"
              isLoading={isSubmitting}
              loadingText="Resetting password..."
            >
              Reset Password
            </AuthPrimaryButton>

            <div className="flex items-center justify-between pt-1 text-xs">
              <button
                type="button"
                onClick={() => {
                  setStep('request')
                  setError(null)
                }}
                className="font-semibold text-slate-600 hover:text-[#FC8019] dark:text-slate-400"
              >
                Change email
              </button>

              <button
                type="button"
                disabled={cooldownSeconds > 0 || isSubmitting}
                onClick={handleResendCode}
                className="inline-flex items-center gap-1 font-semibold text-[#FC8019] hover:underline disabled:cursor-not-allowed disabled:text-slate-400 disabled:no-underline"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                {cooldownSeconds > 0 ? `Resend in ${cooldownSeconds}s` : 'Resend Code'}
              </button>
            </div>
          </form>
        )}

        {step === 'done' && (
          <Link
            to={ROUTES.LOGIN}
            className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#FC8019] px-4 text-sm font-bold text-white shadow-xs transition hover:bg-[#e57212]"
          >
            Sign In with New Password
          </Link>
        )}
      </AuthFormCard>
    </AuthLayout>
  )
}

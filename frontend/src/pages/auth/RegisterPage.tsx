import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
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

interface FieldErrors {
  fullName?: string
  email?: string
  password?: string
  confirmPassword?: string
}

export function RegisterPage() {
  const { register } = useAuth()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()

    const trimmedName = fullName.trim()
    const trimmedEmail = email.trim()
    const nextErrors: FieldErrors = {}

    if (trimmedName.length < 2) {
      nextErrors.fullName = 'Full name must be at least 2 characters.'
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.'
    }
    if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters long.'
    }
    if (password !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors)
      setServerError(null)
      return
    }

    setFieldErrors({})
    setServerError(null)
    setIsSubmitting(true)

    try {
      const response = await register({
        full_name: trimmedName,
        email: trimmedEmail,
        password,
        confirm_password: confirmPassword,
      })
      setRegisteredEmail(response.user.email)
    } catch (err) {
      const apiErr = err as ApiError
      setServerError(apiErr.message || 'Registration failed. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      brandHeadline="Start managing your campus food budget today."
      brandDescription="Create your student account in under a minute to track meal expenses, compare dishes, and find eligible offers."
    >
      <AuthFormCard
        title={registeredEmail ? 'Verify your email' : 'Create Student Account'}
        subtitle={
          registeredEmail
            ? 'One quick verification step before your account is ready.'
            : 'Join Swiggy Campus Saver to track your campus food budget.'
        }
      >
        {registeredEmail ? (
          <OtpVerificationForm
            email={registeredEmail}
            initialMessage="Your account has been created successfully!"
            onBack={() => setRegisteredEmail(null)}
            backLabel="Change email"
          />
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <AuthInput
              id="reg-full-name"
              label="Full Name"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Aarav Sharma"
              error={fieldErrors.fullName}
            />

            <AuthInput
              id="reg-email"
              label="Email Address"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="aarav@campus.edu"
              error={fieldErrors.email}
            />

            <PasswordInput
              id="reg-password"
              label="Password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              hint="Minimum 8 characters with uppercase, lowercase, and a number."
              error={fieldErrors.password}
              showPassword={showPassword}
              onToggleVisibility={() => setShowPassword((prev) => !prev)}
            />

            <PasswordInput
              id="reg-confirm-password"
              label="Confirm Password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              error={fieldErrors.confirmPassword}
              showPassword={showPassword}
              onToggleVisibility={() => setShowPassword((prev) => !prev)}
            />

            {serverError ? (
              <p
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300"
              >
                {serverError}
              </p>
            ) : null}

            <AuthPrimaryButton
              type="submit"
              isLoading={isSubmitting}
              loadingText="Creating account..."
            >
              Create Account
            </AuthPrimaryButton>

            <p className="pt-2 text-center text-xs text-slate-600 dark:text-slate-400">
              Already have an account?{' '}
              <Link
                to={ROUTES.LOGIN}
                className="font-bold text-[#FC8019] hover:underline"
              >
                Sign In
              </Link>
            </p>
          </form>
        )}
      </AuthFormCard>
    </AuthLayout>
  )
}

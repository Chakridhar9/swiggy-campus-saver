import {
  ArrowLeft,
  CheckCircle2,
  Mail,
  MailCheck,
  RefreshCw,
} from 'lucide-react'
import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import { useAuth } from '../../contexts/AuthContext'
import type { ApiError } from '../../types/api'
import { AuthPrimaryButton } from './AuthFormControls'

interface OtpVerificationFormProps {
  email: string
  initialMessage?: string
  onVerified?: () => void
  onBack?: () => void
  backLabel?: string
}

function maskEmail(rawEmail: string): string {
  return rawEmail
}

export function OtpVerificationForm({
  email,
  initialMessage,
  onVerified,
  onBack,
  backLabel = 'Change email',
}: OtpVerificationFormProps) {
  const { verifyEmail, resendVerificationOtp } = useAuth()
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', ''])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [cooldownSeconds, setCooldownSeconds] = useState(60)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(
    initialMessage ?? null,
  )
  const [isVerified, setIsVerified] = useState(false)

  const inputRefs = useRef<Array<HTMLInputElement | null>>([])

  useEffect(() => {
    inputRefs.current[0]?.focus()
  }, [])

  useEffect(() => {
    if (cooldownSeconds <= 0) return
    const timer = setInterval(() => {
      setCooldownSeconds((prev) => Math.max(0, prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [cooldownSeconds])

  const otpValue = digits.join('')

  function handleDigitChange(index: number, rawValue: string) {
    const cleaned = rawValue.replace(/\D/g, '')
    if (!cleaned) {
      setDigits((prev) => {
        const next = [...prev]
        next[index] = ''
        return next
      })
      return
    }

    if (cleaned.length > 1) {
      const chars = cleaned.slice(0, 6).split('')
      setDigits((prev) => {
        const next = [...prev]
        for (let i = 0; i < 6; i += 1) {
          next[i] = chars[i] ?? ''
        }
        return next
      })
      const focusIdx = Math.min(chars.length, 5)
      inputRefs.current[focusIdx]?.focus()
      return
    }

    setDigits((prev) => {
      const next = [...prev]
      next[index] = cleaned
      return next
    })

    if (index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    } else if (event.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus()
    } else if (event.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!pasted) return
    event.preventDefault()
    const chars = pasted.split('')
    setDigits((prev) => {
      const next = [...prev]
      for (let i = 0; i < 6; i += 1) {
        next[i] = chars[i] ?? ''
      }
      return next
    })
    const focusIdx = Math.min(chars.length, 5)
    inputRefs.current[focusIdx]?.focus()
  }

  async function handleVerify(event: FormEvent) {
    event.preventDefault()
    if (!/^\d{6}$/.test(otpValue)) {
      setError('Please enter all 6 digits of your verification code.')
      return
    }

    setError(null)
    setSuccessMessage(null)
    setIsSubmitting(true)

    try {
      const response = await verifyEmail({ email, otp: otpValue })
      setIsVerified(true)
      setSuccessMessage(response.message)
      onVerified?.()
    } catch (err) {
      const apiErr = err as ApiError
      setError(apiErr.message || 'Verification failed. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleResend() {
    if (cooldownSeconds > 0 || isResending) return
    setError(null)
    setSuccessMessage(null)
    setIsResending(true)

    try {
      await resendVerificationOtp(email)
      setSuccessMessage(
        'A new verification code has been sent. Please check your Inbox and Spam folder.',
      )
      setCooldownSeconds(60)
      setDigits(['', '', '', '', '', ''])
      inputRefs.current[0]?.focus()
    } catch (err) {
      const apiErr = err as ApiError
      setError(apiErr.message || 'Could not resend verification code.')
    } finally {
      setIsResending(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-[#FC8019] dark:bg-orange-950/40">
          <MailCheck className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 className="mt-3 font-display text-xl font-bold text-[#282C3F] dark:text-slate-100">
          Verify Your Email
        </h2>
        <p className="mt-1 text-xs text-slate-600 sm:text-sm dark:text-slate-400">
          We&apos;ve sent a 6-digit verification code to your registered email address.
        </p>
        <p className="mt-1 text-xs font-semibold text-[#282C3F] sm:text-sm dark:text-slate-200">
          {maskEmail(email)}
        </p>
      </div>

      {successMessage ? (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-[#16A34A] dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{successMessage}</span>
        </div>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300"
        >
          {error}
        </p>
      ) : null}

      {isVerified ? (
        <Link
          to={ROUTES.LOGIN}
          className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#FC8019] px-4 text-sm font-bold text-white shadow-xs transition hover:bg-[#e57212]"
        >
          Proceed to Sign In
        </Link>
      ) : (
        <form onSubmit={handleVerify} className="space-y-5">
          <div>
            <label
              htmlFor="otp-digit-0"
              className="block text-center text-xs font-semibold text-slate-600 dark:text-slate-400"
            >
              6-Digit Verification Code
            </label>
            <div className="mt-2.5 grid grid-cols-6 gap-2 sm:gap-2.5">
              {digits.map((digit, index) => (
                <input
                  key={index}
                  id={`otp-digit-${index}`}
                  ref={(el) => {
                    inputRefs.current[index] = el
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete={index === 0 ? 'one-time-code' : 'off'}
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleDigitChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  onPaste={handlePaste}
                  aria-label={`Digit ${index + 1} of 6`}
                  className="h-12 w-full rounded-xl border border-slate-200 bg-[#FAFAF8] text-center font-display text-lg font-bold text-[#282C3F] transition focus:border-[#FC8019] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FC8019]/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              ))}
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-[#FC8019]/25 bg-orange-50/75 px-3.5 py-2.5 text-xs leading-relaxed text-[#282C3F] dark:border-orange-800/50 dark:bg-orange-950/30 dark:text-slate-200">
            <Mail
              className="mt-0.5 h-4 w-4 shrink-0 text-[#FC8019]"
              aria-hidden="true"
            />
            <span>
              Can&apos;t find the verification email? Please check your Spam or Junk folder.
            </span>
          </div>

          <AuthPrimaryButton
            type="submit"
            isLoading={isSubmitting}
            loadingText="Verifying..."
          >
            Verify Email
          </AuthPrimaryButton>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
            {onBack ? (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1 font-semibold text-slate-600 transition hover:text-[#FC8019] dark:text-slate-400"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {backLabel}
              </button>
            ) : (
              <span className="text-slate-500 dark:text-slate-400">
                Didn&apos;t receive a code?
              </span>
            )}

            <button
              type="button"
              disabled={cooldownSeconds > 0 || isResending}
              onClick={handleResend}
              className="inline-flex items-center gap-1 font-semibold text-[#FC8019] hover:underline disabled:cursor-not-allowed disabled:text-slate-400 disabled:no-underline"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isResending ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              {cooldownSeconds > 0
                ? `Resend in ${cooldownSeconds}s`
                : isResending
                  ? 'Sending...'
                  : 'Resend OTP'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}

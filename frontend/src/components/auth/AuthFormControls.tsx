import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { useState, type ButtonHTMLAttributes, type InputHTMLAttributes } from 'react'

interface AuthInputProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  label: string
  error?: string | null
  hint?: string
}

export function AuthInput({
  id,
  label,
  error,
  hint,
  className = '',
  ...props
}: AuthInputProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-xs font-semibold text-[#282C3F] dark:text-slate-200"
      >
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        className={`mt-1.5 h-11 w-full rounded-xl border bg-[#FAFAF8] px-3.5 text-sm text-[#282C3F] placeholder:text-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-800 ${
          error
            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
            : 'border-slate-200 focus:border-[#FC8019] focus:ring-[#FC8019]/20 dark:border-slate-700'
        } ${className}`}
        {...props}
      />
      {hint && !error ? (
        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{hint}</p>
      ) : null}
      {error ? (
        <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
      ) : null}
    </div>
  )
}

interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  id: string
  label: string
  error?: string | null
  hint?: string
  showPassword?: boolean
  onToggleVisibility?: () => void
}

export function PasswordInput({
  id,
  label,
  error,
  hint,
  showPassword: controlledShow,
  onToggleVisibility,
  className = '',
  ...props
}: PasswordInputProps) {
  const [internalShow, setInternalShow] = useState(false)
  const isVisible = controlledShow ?? internalShow
  const toggle = onToggleVisibility ?? (() => setInternalShow((prev) => !prev))

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-xs font-semibold text-[#282C3F] dark:text-slate-200"
      >
        {label}
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          type={isVisible ? 'text' : 'password'}
          aria-invalid={error ? true : undefined}
          className={`h-11 w-full rounded-xl border bg-[#FAFAF8] pr-10 pl-3.5 text-sm text-[#282C3F] placeholder:text-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-800 ${
            error
              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
              : 'border-slate-200 focus:border-[#FC8019] focus:ring-[#FC8019]/20 dark:border-slate-700'
          } ${className}`}
          {...props}
        />
        <button
          type="button"
          onClick={toggle}
          aria-label={isVisible ? 'Hide password' : 'Show password'}
          className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-[#282C3F] dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-100"
        >
          {isVisible ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
      {hint && !error ? (
        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{hint}</p>
      ) : null}
      {error ? (
        <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
      ) : null}
    </div>
  )
}

interface AuthPrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean
  loadingText?: string
}

export function AuthPrimaryButton({
  children,
  isLoading = false,
  loadingText,
  disabled,
  className = '',
  ...props
}: AuthPrimaryButtonProps) {
  return (
    <button
      disabled={disabled || isLoading}
      className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#FC8019] px-4 text-sm font-bold text-white shadow-xs transition hover:bg-[#e57212] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FC8019] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          {loadingText ?? children}
        </>
      ) : (
        children
      )}
    </button>
  )
}

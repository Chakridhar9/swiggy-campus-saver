import { Send } from 'lucide-react'
import { useState, type FormEvent, type KeyboardEvent } from 'react'

interface ChatInputProps {
  disabled: boolean
  onSend: (query: string) => void
}

export function ChatInput({ disabled, onSend }: ChatInputProps) {
  const [value, setValue] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)

  function submitQuery() {
    const trimmed = value.trim()
    if (!trimmed) {
      setValidationError('Please enter a question before sending.')
      return
    }
    setValidationError(null)
    onSend(trimmed)
    setValue('')
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!disabled) submitQuery()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      if (!disabled) submitQuery()
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-brand-charcoal/10 bg-brand-white p-4"
    >
      <div className="flex items-end gap-2.5">
        <div className="flex-1">
          <label htmlFor="assistant-chat-input" className="sr-only">
            Ask Swiggy Campus Saver Assistant
          </label>
          <textarea
            id="assistant-chat-input"
            rows={2}
            value={value}
            disabled={disabled}
            onChange={(e) => {
              setValue(e.target.value)
              if (validationError) setValidationError(null)
            }}
            onKeyDown={handleKeyDown}
            placeholder="Ask about budget meals, daily safe spend, or best coupons... (Enter to send, Shift+Enter for new line)"
            className="w-full resize-none rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3.5 py-2.5 text-sm text-brand-charcoal placeholder:text-brand-charcoal/45 focus:border-brand-orange focus:bg-brand-white focus:outline-none disabled:opacity-60"
          />
        </div>

        <button
          type="submit"
          disabled={disabled || value.trim().length === 0}
          aria-label="Send message"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-orange px-4 text-xs font-bold text-brand-white shadow-xs transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </div>

      {validationError ? (
        <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
          {validationError}
        </p>
      ) : null}
    </form>
  )
}

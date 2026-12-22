import { Bot, Trash2 } from 'lucide-react'
import { useState } from 'react'

interface ChatHeaderProps {
  messageCount: number
  onClearConversation: () => void
}

export function ChatHeader({
  messageCount,
  onClearConversation,
}: ChatHeaderProps) {
  const [confirmingClear, setConfirmingClear] = useState(false)

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-charcoal/10 bg-brand-white px-5 py-4">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-orange text-brand-white">
          <Bot className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-base font-bold text-brand-charcoal sm:text-lg">
              AI Savings Assistant
            </h1>
            <span className="rounded-full bg-brand-success/12 px-2.5 py-0.5 text-[11px] font-semibold text-brand-success">
              Local Deterministic Engine
            </span>
          </div>
          <p className="text-xs text-brand-charcoal/65">
            Connected to your local budget, expenses, demo menu &amp; coupon
            optimiser
          </p>
        </div>
      </div>

      {messageCount > 1 ? (
        confirmingClear ? (
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-brand-charcoal/70">
              Clear chat?
            </span>
            <button
              type="button"
              onClick={() => {
                onClearConversation()
                setConfirmingClear(false)
              }}
              className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-brand-white hover:bg-red-700"
            >
              Confirm
            </button>
            <button
              type="button"
              onClick={() => setConfirmingClear(false)}
              className="rounded-lg border border-brand-charcoal/15 px-2.5 py-1.5 text-xs font-semibold text-brand-charcoal hover:bg-brand-bg"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmingClear(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 py-1.5 text-xs font-semibold text-brand-charcoal/80 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear Chat
          </button>
        )
      ) : null}
    </header>
  )
}

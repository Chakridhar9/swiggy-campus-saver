import { Bot } from 'lucide-react'

export function AssistantTypingIndicator() {
  return (
    <div
      role="status"
      aria-label="Assistant is thinking"
      className="flex items-start gap-3"
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-orange/12 text-brand-orange">
        <Bot className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-brand-charcoal/10 bg-brand-white px-4 py-3 shadow-2xs">
        <span className="h-2 w-2 animate-bounce rounded-full bg-brand-orange [animation-delay:-0.3s]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-brand-orange [animation-delay:-0.15s]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-brand-orange" />
      </div>
    </div>
  )
}

import { RefreshCw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { AssistantTypingIndicator } from '../../components/assistant/AssistantTypingIndicator'
import { ChatHeader } from '../../components/assistant/ChatHeader'
import { ChatInput } from '../../components/assistant/ChatInput'
import { ChatMessage } from '../../components/assistant/ChatMessage'
import { QuickActions } from '../../components/assistant/QuickActions'
import { SuggestedQuestions } from '../../components/assistant/SuggestedQuestions'
import { sendAssistantChatApi } from '../../services/modules/assistantService'
import type { ApiError } from '../../types/api'
import type {
  AssistantConversationContext,
  AssistantMessage,
} from '../../types/assistant'
import {
  clearAssistantSession,
  loadAssistantSession,
  saveAssistantSession,
} from '../../utils/assistantContext'

export function AssistantPage() {
  const [initialSession] = useState(loadAssistantSession)
  const [messages, setMessages] = useState<AssistantMessage[]>(
    initialSession.messages,
  )
  const [context, setContext] = useState<AssistantConversationContext>(
    initialSession.context,
  )
  const [isThinking, setIsThinking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastFailedQuery, setLastFailedQuery] = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    saveAssistantSession(messages, context)
  }, [messages, context])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isThinking])

  async function handleSendQuery(rawQuery: string, appendUserMessage = true) {
    const trimmed = rawQuery.trim()
    if (!trimmed || isThinking) return

    setError(null)
    setLastFailedQuery(null)

    const userMessage: AssistantMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    }

    const nextHistory = appendUserMessage ? [...messages, userMessage] : messages
    if (appendUserMessage) {
      setMessages(nextHistory)
    }
    setIsThinking(true)

    try {
      const response = await sendAssistantChatApi({
        query: trimmed,
        history: messages,
        context,
      })
      setMessages((prev) => [...prev, response.message])
      setContext(response.nextContext)
    } catch (err) {
      const apiErr = err as ApiError
      setError(
        apiErr.message ||
          'Unable to reach the AI Savings Assistant backend. Please try again.',
      )
      setLastFailedQuery(trimmed)
    } finally {
      setIsThinking(false)
    }
  }

  function handleClearConversation() {
    const reset = clearAssistantSession()
    setMessages(reset.messages)
    setContext(reset.context)
    setError(null)
    setLastFailedQuery(null)
  }

  return (
    <div className="flex h-[calc(100vh-8.5rem)] min-h-[540px] flex-col overflow-hidden rounded-2xl border border-brand-charcoal/10 bg-brand-bg shadow-xs">
      <ChatHeader
        messageCount={messages.length}
        onClearConversation={handleClearConversation}
      />

      <QuickActions
        disabled={isThinking}
        onSelectAction={(action) => void handleSendQuery(action)}
      />

      <div
        aria-label="Conversation messages"
        className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6"
      >
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}

        {messages.length <= 1 && !isThinking ? (
          <div className="pt-2">
            <SuggestedQuestions
              disabled={isThinking}
              onSelectQuestion={(q) => void handleSendQuery(q)}
            />
          </div>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
          >
            <span>{error}</span>
            {lastFailedQuery ? (
              <button
                type="button"
                onClick={() => void handleSendQuery(lastFailedQuery, false)}
                className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 font-bold text-brand-orange shadow-xs"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Retry
              </button>
            ) : null}
          </div>
        ) : null}

        {isThinking ? <AssistantTypingIndicator /> : null}

        <div ref={bottomRef} />
      </div>

      <ChatInput
        disabled={isThinking}
        onSend={(q) => void handleSendQuery(q)}
      />
    </div>
  )
}

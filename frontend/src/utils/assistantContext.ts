import { createWelcomeMessage } from '../constants/assistantDemoData'
import type {
  AssistantConversationContext,
  AssistantMessage,
} from '../types/assistant'

const SESSION_STORAGE_KEY = 'swiggy_campus_saver_assistant_session_v1'

export const INITIAL_CONVERSATION_CONTEXT: AssistantConversationContext = {
  lastIntent: null,
  lastFoodItems: [],
  lastFoodFilters: {},
}

interface StoredSessionPayload {
  messages: AssistantMessage[]
  context: AssistantConversationContext
}

export function loadAssistantSession(): StoredSessionPayload {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY)
    if (!raw) {
      return {
        messages: [createWelcomeMessage()],
        context: INITIAL_CONVERSATION_CONTEXT,
      }
    }
    const parsed = JSON.parse(raw) as Partial<StoredSessionPayload>
    if (
      !parsed ||
      !Array.isArray(parsed.messages) ||
      parsed.messages.length === 0
    ) {
      return {
        messages: [createWelcomeMessage()],
        context: INITIAL_CONVERSATION_CONTEXT,
      }
    }
    return {
      messages: parsed.messages,
      context: parsed.context ?? INITIAL_CONVERSATION_CONTEXT,
    }
  } catch {
    return {
      messages: [createWelcomeMessage()],
      context: INITIAL_CONVERSATION_CONTEXT,
    }
  }
}

export function saveAssistantSession(
  messages: AssistantMessage[],
  context: AssistantConversationContext,
): void {
  try {
    const payload: StoredSessionPayload = { messages, context }
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(payload))
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function clearAssistantSession(): StoredSessionPayload {
  const reset: StoredSessionPayload = {
    messages: [createWelcomeMessage()],
    context: INITIAL_CONVERSATION_CONTEXT,
  }
  saveAssistantSession(reset.messages, reset.context)
  return reset
}

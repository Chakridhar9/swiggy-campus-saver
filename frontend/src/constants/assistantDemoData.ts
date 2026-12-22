import type { AssistantMessage } from '../types/assistant'

export const SUGGESTED_QUESTIONS: string[] = [
  'Find me lunch under ₹120.',
  'How much can I safely spend today?',
  'Which coupon saves me the most?',
  'Show me affordable vegetarian meals.',
  'Analyse my food spending this month.',
  'Suggest ways to reduce my food expenses.',
]

export interface QuickActionItem {
  id: string
  label: string
  query: string
}

export const QUICK_ACTIONS: QuickActionItem[] = [
  {
    id: 'find-food',
    label: 'Find Affordable Food',
    query: 'Find me affordable meals under ₹150.',
  },
  {
    id: 'check-budget',
    label: 'Check My Budget',
    query: 'What is my remaining budget and daily safe spend?',
  },
  {
    id: 'optimise-coupons',
    label: 'Optimise Coupons',
    query: 'Which coupon saves me the most?',
  },
  {
    id: 'analyse-spending',
    label: 'Analyse Spending',
    query: 'Analyse my food spending this month.',
  },
]

export function createWelcomeMessage(): AssistantMessage {
  return {
    id: 'assistant-welcome',
    role: 'assistant',
    content:
      'Hi! I am your Swiggy Campus Saver Assistant. I can help you discover budget-friendly demonstration meals, check your live local budget and expenses, and find the highest-saving eligible demonstration coupons. Ask a question or pick a quick action below.',
    timestamp: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    }),
    intent: 'greeting',
  }
}

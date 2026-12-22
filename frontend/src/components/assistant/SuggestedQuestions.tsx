import { MessageSquarePlus } from 'lucide-react'
import { SUGGESTED_QUESTIONS } from '../../constants/assistantDemoData'

interface SuggestedQuestionsProps {
  disabled: boolean
  onSelectQuestion: (question: string) => void
}

export function SuggestedQuestions({
  disabled,
  onSelectQuestion,
}: SuggestedQuestionsProps) {
  return (
    <div aria-label="Suggested questions" className="space-y-2">
      <p className="text-[11px] font-semibold tracking-wide text-brand-charcoal/60 uppercase">
        Suggested Questions
      </p>
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_QUESTIONS.map((question) => (
          <button
            key={question}
            type="button"
            disabled={disabled}
            onClick={() => onSelectQuestion(question)}
            className="inline-flex items-center gap-1.5 rounded-full border border-brand-orange/25 bg-brand-orange/8 px-3 py-1.5 text-xs font-medium text-brand-charcoal transition-colors hover:bg-brand-orange hover:text-brand-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <MessageSquarePlus className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{question}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

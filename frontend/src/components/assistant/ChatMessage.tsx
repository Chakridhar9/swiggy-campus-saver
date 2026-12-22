import { ArrowRight, Bot, Tag, User } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { AssistantMessage } from '../../types/assistant'
import { FoodRecommendationMessage } from './FoodRecommendationMessage'

interface ChatMessageProps {
  message: AssistantMessage
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user'

  return (
    <div
      className={[
        'flex items-start gap-3',
        isUser ? 'flex-row-reverse' : 'flex-row',
      ].join(' ')}
    >
      <span
        className={[
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl',
          isUser
            ? 'bg-brand-charcoal text-brand-white'
            : 'bg-brand-orange/12 text-brand-orange',
        ].join(' ')}
      >
        {isUser ? (
          <User className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Bot className="h-4 w-4" aria-hidden="true" />
        )}
      </span>

      <div
        className={[
          'max-w-[85%] space-y-2 sm:max-w-[78%]',
          isUser ? 'items-end text-right' : 'items-start text-left',
        ].join(' ')}
      >
        <div
          className={[
            'rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-2xs',
            isUser
              ? 'rounded-tr-sm bg-brand-charcoal text-brand-white'
              : 'rounded-tl-sm border border-brand-charcoal/10 bg-brand-white text-brand-charcoal',
          ].join(' ')}
        >
          <p className="whitespace-pre-line">{message.content}</p>

          {message.foodItems && message.foodItems.length > 0 ? (
            <FoodRecommendationMessage items={message.foodItems} />
          ) : null}

          {message.couponRecommendations &&
          message.couponRecommendations.length > 0 ? (
            <div className="mt-3 space-y-2">
              {message.couponRecommendations.map((coupon) => (
                <div
                  key={coupon.id}
                  className={[
                    'flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 text-left text-xs',
                    coupon.isBest
                      ? 'border-brand-orange/40 bg-brand-orange/8'
                      : 'border-brand-charcoal/10 bg-brand-bg',
                  ].join(' ')}
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <Tag
                        className="h-3.5 w-3.5 text-brand-orange"
                        aria-hidden="true"
                      />
                      <span className="font-bold text-brand-charcoal">
                        {coupon.couponName}
                      </span>
                      <code className="rounded bg-brand-white px-1.5 py-0.5 text-[11px] font-bold text-brand-charcoal">
                        {coupon.code}
                      </code>
                    </div>
                    <p className="mt-1 text-[11px] text-brand-charcoal/70">
                      {coupon.discountLabel} · Min. order ₹
                      {coupon.minOrderValue}
                    </p>
                  </div>
                  <span className="font-bold text-brand-success">
                    Save ₹{coupon.actualSavings}
                  </span>
                </div>
              ))}
            </div>
          ) : null}

          {message.actionLink ? (
            <div className="mt-3 border-t border-brand-charcoal/10 pt-2.5">
              <Link
                to={message.actionLink.to}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-orange hover:underline"
              >
                <span>{message.actionLink.label}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2 px-1 text-[11px] text-brand-charcoal/50">
          <span>{message.timestamp}</span>
          {!isUser && message.dataSource ? (
            <span className="rounded-full bg-brand-charcoal/8 px-2 py-0.5 text-[10px] font-semibold text-brand-charcoal/70">
              {message.isDemo ? 'Demo Data' : `Source: ${message.dataSource}`}
            </span>
          ) : null}
          {!isUser && message.usedLlm !== undefined ? (
            <span className="rounded-full bg-brand-orange/10 px-2 py-0.5 text-[10px] font-semibold text-brand-orange">
              {message.usedLlm ? 'AI Explanation' : 'Deterministic Engine'}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  )
}

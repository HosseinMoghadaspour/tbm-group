'use client'

import { Bot, Sparkles } from 'lucide-react'

type Props = {
  className?: string
  label: string
}

export function OpenChatButton({ className, label }: Props) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new Event('tbm:open-chat'))}
    >
      <Bot size={18} />
      <span>{label}</span>
      <Sparkles size={15} aria-hidden="true" />
    </button>
  )
}

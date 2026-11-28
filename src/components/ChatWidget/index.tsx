'use client'

import { useTranslations } from 'next-intl'
import React, { useEffect, useRef, useState } from 'react'

import type { Locale } from '@/i18n/routing'
import { cn } from '@/utilities/ui'

type Message = { role: 'user' | 'assistant'; content: string }

type ChatWidgetProps = {
  locale: Locale
}

export const ChatWidget: React.FC<ChatWidgetProps> = ({ locale }) => {
  const t = useTranslations('chat')
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const sessionIdRef = useRef<string>('')
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!sessionIdRef.current) {
      const key = 'tbm-chat-session'
      sessionIdRef.current = sessionStorage.getItem(key) || crypto.randomUUID()
      sessionStorage.setItem(key, sessionIdRef.current)
    }
  }, [])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  const sendMessage = async () => {
    const trimmed = input.trim()
    if (!trimmed || isStreaming) return

    const nextMessages: Message[] = [...messages, { role: 'user', content: trimmed }]
    setMessages([...nextMessages, { role: 'assistant', content: '' }])
    setInput('')
    setIsStreaming(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: sessionIdRef.current, locale, messages: nextMessages }),
      })

      if (!res.body) throw new Error('No response body')

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let assistantText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        assistantText += decoder.decode(value, { stream: true })
        setMessages([...nextMessages, { role: 'assistant', content: assistantText }])
      }
    } catch {
      setMessages([
        ...nextMessages,
        { role: 'assistant', content: 'Sorry, something went wrong. Please try again.' },
      ])
    } finally {
      setIsStreaming(false)
    }
  }

  return (
    <div className="fixed bottom-5 end-5 z-50">
      {open && (
        <div className="mb-3 flex h-[28rem] w-80 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xl sm:w-96">
          <div className="flex items-center justify-between bg-primary px-4 py-3 text-primary-foreground">
            <span className="font-medium">{t('title')}</span>
            <button aria-label={t('close')} onClick={() => setOpen(false)}>
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4" ref={scrollRef}>
            {messages.length === 0 && (
              <div className="rounded-lg bg-muted px-3 py-2 text-sm">{t('greeting')}</div>
            )}
            {messages.map((m, i) => (
              <div
                className={cn(
                  'max-w-[85%] rounded-lg px-3 py-2 text-sm whitespace-pre-wrap',
                  m.role === 'user'
                    ? 'ms-auto bg-primary text-primary-foreground'
                    : 'bg-muted text-foreground',
                )}
                key={i}
              >
                {m.content || (isStreaming && i === messages.length - 1 ? '…' : '')}
              </div>
            ))}
          </div>

          <form
            className="flex gap-2 border-t border-border p-3"
            onSubmit={(e) => {
              e.preventDefault()
              void sendMessage()
            }}
          >
            <input
              className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
              disabled={isStreaming}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('placeholder')}
              value={input}
            />
            <button
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
              disabled={isStreaming || !input.trim()}
              type="submit"
            >
              {isStreaming ? t('sending') : t('send')}
            </button>
          </form>
        </div>
      )}

      <button
        aria-label={t('bubbleLabel')}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? '✕' : '💬'}
      </button>
    </div>
  )
}

import type { NextRequest } from 'next/server'
import { getPayload } from 'payload'

import config from '@payload-config'
import { anthropic, CHAT_MODEL, SUPPORT_SYSTEM_PROMPT } from '@/lib/anthropic'
import { routing, type Locale } from '@/i18n/routing'
import { enqueueSummarizeChat } from '@/queues/queue'

export const runtime = 'nodejs'

type ChatMessage = { role: 'user' | 'assistant'; content: string }

async function logConversation(sessionId: string, locale: Locale, messages: ChatMessage[]) {
  try {
    const payload = await getPayload({ config })

    const existing = await payload.find({
      collection: 'chat-conversations',
      where: { sessionId: { equals: sessionId } },
      limit: 1,
    })

    const data = { sessionId, locale, messages }

    const conversationId = existing.docs[0]
      ? String(existing.docs[0].id)
      : String(
          (
            await payload.create({
              collection: 'chat-conversations',
              data,
            })
          ).id,
        )

    if (existing.docs[0]) {
      await payload.update({ collection: 'chat-conversations', id: conversationId, data })
    }

    await enqueueSummarizeChat({ conversationId })
  } catch (err) {
    console.error('[chat] Failed to log conversation:', err)
  }
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as {
    sessionId?: string
    locale?: string
    messages?: ChatMessage[]
  }

  const { sessionId, locale = routing.defaultLocale, messages } = body

  if (!sessionId || !Array.isArray(messages) || messages.length === 0) {
    return new Response('Invalid request body', { status: 400 })
  }

  const safeLocale: Locale = routing.locales.includes(locale as Locale)
    ? (locale as Locale)
    : routing.defaultLocale

  const stream = anthropic.messages.stream({
    model: CHAT_MODEL,
    max_tokens: 1024,
    system: SUPPORT_SYSTEM_PROMPT,
    messages: messages.map((m) => ({ role: m.role, content: m.content })),
  })

  const encoder = new TextEncoder()
  let fullText = ''

  const readable = new ReadableStream({
    start(controller) {
      stream.on('text', (text) => {
        fullText += text
        controller.enqueue(encoder.encode(text))
      })
      stream.on('end', () => {
        controller.close()
        void logConversation(sessionId, safeLocale, [
          ...messages,
          { role: 'assistant', content: fullText },
        ])
      })
      stream.on('error', (err) => {
        controller.error(err)
      })
    },
    cancel() {
      stream.abort()
    },
  })

  return new Response(readable, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-cache',
    },
  })
}

import 'dotenv/config'

import { Worker, type Job } from 'bullmq'
import { getPayload } from 'payload'

import config from '@payload-config'
import { anthropic, CHAT_MODEL } from '@/lib/anthropic'
import { redisConnection } from './connection'
import { QUEUE_NAME } from './queue'

type LeadCreatedData = {
  id: string
  name: string
  phone: string
  locale?: string | null
}

type SummarizeChatData = {
  conversationId: string
}

async function handleLeadCreated(data: LeadCreatedData) {
  // TODO: plug in an SMS / Telegram / email provider here to alert the sales
  // team the moment a visitor leaves their number. For now this just logs,
  // and the lead is already visible in Payload Admin > Leads.
  console.log(`[leads] New callback request from "${data.name}" (${data.phone}), locale=${data.locale}`)
}

async function handleSummarizeChat(data: SummarizeChatData) {
  const payload = await getPayload({ config })

  const conversation = await payload.findByID({
    collection: 'chat-conversations',
    id: data.conversationId,
  })

  if (!conversation?.messages?.length) return

  const transcript = conversation.messages
    .map((m) => `${m.role === 'user' ? 'Visitor' : 'Assistant'}: ${m.content}`)
    .join('\n')

  const response = await anthropic.messages.create({
    model: CHAT_MODEL,
    max_tokens: 200,
    messages: [
      {
        role: 'user',
        content: `Summarize this support chat in 2-3 short sentences for a sales team, and note whether the visitor shows real buying intent. Reply in English regardless of the transcript's language.\n\nTranscript:\n${transcript}`,
      },
    ],
  })

  const summary = response.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('\n')

  await payload.update({
    collection: 'chat-conversations',
    id: data.conversationId,
    data: { aiSummary: summary },
  })
}

const worker = new Worker(
  QUEUE_NAME,
  async (job: Job) => {
    switch (job.name) {
      case 'lead-created':
        return handleLeadCreated(job.data as LeadCreatedData)
      case 'summarize-chat':
        return handleSummarizeChat(job.data as SummarizeChatData)
      default:
        console.warn(`[queue] Unknown job name: ${job.name}`)
    }
  },
  { connection: redisConnection },
)

worker.on('completed', (job) => {
  console.log(`[queue] "${job.name}" completed (job ${job.id})`)
})

worker.on('failed', (job, err) => {
  console.error(`[queue] "${job?.name}" failed (job ${job?.id}):`, err)
})

console.log(`Worker listening on queue "${QUEUE_NAME}"...`)

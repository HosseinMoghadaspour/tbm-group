import 'dotenv/config'

import { Worker, type Job } from 'bullmq'
import { getPayload } from 'payload'

import config from '@payload-config'
import { getAnthropicClient, CHAT_MODEL } from '@/lib/anthropic'
import { redisConnection } from './connection'
import { notifyTBMSalesTeam } from '@/lib/advisor/notifications'
import { QUEUE_NAME } from './queue'

type LeadCreatedData = {
  id: string
  name: string
  phone: string
  locale?: string | null
  leadScore?: string | null
  requestType?: string | null
  productCategory?: string | null
  urgency?: string | null
}

type SummarizeChatData = {
  conversationId: string
}

async function handleLeadCreated(data: LeadCreatedData) {
  const critical = data.leadScore === 'HOT' || data.leadScore === 'TECHNICAL' || data.urgency === 'urgent' || data.urgency === 'sos'

  if (!critical) {
    console.log(`[leads] Lead ${data.id} saved with score ${data.leadScore || 'INFORMATION'}; no urgent notification required.`)
    return
  }

  const result = await notifyTBMSalesTeam({
    leadId: data.id,
    name: data.name,
    phone: data.phone,
    locale: data.locale || 'fa',
    leadScore: data.leadScore || 'TECHNICAL',
    requestType: data.requestType || 'unknown',
    productCategory: data.productCategory || 'unknown',
    urgency: data.urgency || 'unknown',
  })

  if (result.delivered) {
    console.log(`[leads] Priority notification delivered for lead ${data.id} (HTTP ${result.status}).`)
  } else {
    console.warn(`[leads] Priority lead ${data.id} is saved in CRM but no notification was sent: ${result.reason}`)
  }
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

  const response = await getAnthropicClient().messages.create({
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

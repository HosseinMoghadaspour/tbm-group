import { Queue } from 'bullmq'

import { redisConnection } from './connection'

export const QUEUE_NAME = 'tbm-group'

export const tasksQueue = new Queue(QUEUE_NAME, { connection: redisConnection })

type LeadCreatedJob = {
  id: string
  name: string
  phone: string
  locale?: string | null
  leadScore?: string | null
  requestType?: string | null
  productCategory?: string | null
  urgency?: string | null
}

export async function enqueueLeadCreated(data: LeadCreatedJob) {
  await tasksQueue.add('lead-created', data, {
    removeOnComplete: true,
    removeOnFail: 100,
  })
}

type SummarizeChatJob = {
  conversationId: string
}

export async function enqueueSummarizeChat(data: SummarizeChatJob) {
  await tasksQueue.add('summarize-chat', data, {
    removeOnComplete: true,
    removeOnFail: 100,
  })
}

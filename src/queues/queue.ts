import { Queue } from 'bullmq'

import { redisConnection } from './connection'

export const QUEUE_NAME = 'tbm-group'

export const tasksQueue = new Queue(QUEUE_NAME, { connection: redisConnection })

// Redis is an optional side-channel for lead notifications and chat summaries.
// A Redis outage must never block a contact-form submission, so every enqueue
// is bounded by a short timeout and fails fast instead of retrying forever.
const ENQUEUE_TIMEOUT_MS = 2500

function enqueueWithTimeout<T>(promise: Promise<T>, label: string): Promise<T> {
  if (redisConnection.status === 'end' || redisConnection.status === 'close') {
    return Promise.reject(new Error(`Redis is unavailable (${label}).`))
  }

  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`Redis enqueue timed out (${label}).`)),
      ENQUEUE_TIMEOUT_MS,
    )
  })

  return Promise.race([promise, timeout]).finally(() => {
    if (timer) clearTimeout(timer)
  })
}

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
  await enqueueWithTimeout(
    tasksQueue.add('lead-created', data, {
      removeOnComplete: true,
      removeOnFail: 100,
    }),
    'lead-created',
  )
}

type SummarizeChatJob = {
  conversationId: string
}

export async function enqueueSummarizeChat(data: SummarizeChatJob) {
  await enqueueWithTimeout(
    tasksQueue.add('summarize-chat', data, {
      removeOnComplete: true,
      removeOnFail: 100,
    }),
    'summarize-chat',
  )
}

import { Queue } from 'bullmq'

import { redisConnection } from './connection'

export const QUEUE_NAME = 'tbm-group'

// Redis is an optional side-channel for lead notifications and chat summaries.
// On serverless (Vercel) there is no long-lived worker, so the queue is null and
// enqueue helpers become safe no-ops; the lead itself is still saved.
export const tasksQueue = redisConnection
  ? new Queue(QUEUE_NAME, { connection: redisConnection })
  : null

// A Redis outage must never block a contact-form submission, so every enqueue
// is bounded by a short timeout and fails fast instead of retrying forever.
const ENQUEUE_TIMEOUT_MS = 2500

function enqueueWithTimeout<T>(promise: Promise<T>, label: string): Promise<T> {
  if (
    !redisConnection ||
    redisConnection.status === 'end' ||
    redisConnection.status === 'close'
  ) {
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
  if (!tasksQueue) return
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
  if (!tasksQueue) return
  await enqueueWithTimeout(
    tasksQueue.add('summarize-chat', data, {
      removeOnComplete: true,
      removeOnFail: 100,
    }),
    'summarize-chat',
  )
}

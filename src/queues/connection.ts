import { Redis } from 'ioredis'

const redisURL = process.env.REDIS_URL?.trim()

/**
 * Vercel/serverless cannot keep a BullMQ worker alive. The queue is disabled
 * there so lead/chat form submissions still succeed without Redis.
 */
export const queuesEnabled = Boolean(redisURL) && process.env.VERCEL !== '1'

// BullMQ requires `maxRetriesPerRequest: null` so it can manage retries itself.
export const redisConnection =
  queuesEnabled && redisURL
    ? new Redis(redisURL, {
        maxRetriesPerRequest: null,
      })
    : null

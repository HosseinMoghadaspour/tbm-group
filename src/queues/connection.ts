import { Redis } from 'ioredis'

// BullMQ requires this to be null so it can manage retries itself.
export const redisConnection = new Redis(process.env.REDIS_URL || 'redis://127.0.0.1:6379', {
  maxRetriesPerRequest: null,
})

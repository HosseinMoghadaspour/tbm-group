type RateBucket = { count: number; resetAt: number }

const buckets = new Map<string, RateBucket>()

function cleanupExpired(now: number) {
  if (buckets.size < 1000) return
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key)
  }
}

export function consumeAdvisorRateLimit(input: {
  key: string
  limit: number
  windowMs: number
  now?: number
}): { allowed: boolean; retryAfterSeconds: number } {
  const now = input.now ?? Date.now()
  cleanupExpired(now)

  const current = buckets.get(input.key)
  if (!current || current.resetAt <= now) {
    buckets.set(input.key, { count: 1, resetAt: now + input.windowMs })
    return { allowed: true, retryAfterSeconds: 0 }
  }

  if (current.count >= input.limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    }
  }

  current.count += 1
  buckets.set(input.key, current)
  return { allowed: true, retryAfterSeconds: 0 }
}

export function getAdvisorRequestKey(req: Request, sessionId?: string): string {
  const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  const realIp = req.headers.get('x-real-ip')?.trim()
  const address = realIp || forwarded || 'unknown-ip'
  return [address.slice(0, 100), sessionId?.slice(0, 120) || 'no-session'].join(':')
}

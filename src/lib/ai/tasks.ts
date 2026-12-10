import type { TaskConfig } from 'payload'

export const AI_PUBLISH_QUEUE = 'ai'

const appBaseUrl = () =>
  (process.env.INTERNAL_APP_URL ||
    process.env.NEXT_PUBLIC_SERVER_URL ||
    'http://127.0.0.1:3000').replace(/\/+$/, '')

/**
 * Applies admin-scheduled AI generations. The actual update runs through the
 * apply route so Next.js revalidation happens inside a proper request context.
 * The task never creates content on its own.
 */
export const ApplyScheduledAiGenerationTask: TaskConfig = {
  slug: 'applyScheduledAiGeneration',
  label: 'Apply scheduled AI content',
  schedule: [{ cron: '* * * * *', queue: AI_PUBLISH_QUEUE }],
  inputSchema: [],
  outputSchema: [{ name: 'applied', type: 'number', required: true }],
  handler: async ({ req }) => {
    const token = process.env.AI_JOB_TOKEN?.trim()
    if (!token) {
      req.payload.logger.warn(
        'AI_JOB_TOKEN is not configured; scheduled AI publishing is paused.',
      )
      return { output: { applied: 0 } }
    }

    const now = new Date().toISOString()
    const due = await req.payload.find({
      collection: 'ai-generations',
      where: {
        and: [{ status: { equals: 'scheduled' } }, { scheduledAt: { less_than_equal: now } }],
      },
      limit: 5,
      depth: 0,
      sort: 'scheduledAt',
      overrideAccess: true,
      req,
    })

    let applied = 0
    for (const generation of due.docs) {
      try {
        const response = await fetch(appBaseUrl() + '/api/ai/apply', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-ai-job-token': token,
          },
          body: JSON.stringify({ id: generation.id, mode: 'publish' }),
          signal: AbortSignal.timeout(90000),
        })
        if (!response.ok) {
          const detail = (await response.json().catch(() => ({}))) as { error?: string }
          throw new Error(detail.error || 'HTTP ' + response.status)
        }
        applied += 1
      } catch (error) {
        await req.payload.update({
          collection: 'ai-generations',
          id: generation.id,
          data: {
            status: 'failed',
            error: (error instanceof Error ? error.message : 'Scheduled AI apply failed.').slice(0, 500),
          },
          overrideAccess: true,
          req,
        })
      }
    }

    return { output: { applied } }
  },
}

import type { TaskConfig } from 'payload'
import { calculateNextContentRun } from '@/lib/content-automation/schedule'
import { generateContentRun } from '@/lib/content-automation/generator'
import { sendContentAutomationAlert } from '@/lib/content-automation/alerts'

export const CONTENT_AUTOMATION_QUEUE = 'content-automation'

type DuePlan = {
  id: number
  title: string
  topic: string
  enabled?: boolean | null
  contentType?: 'article' | 'article_with_slides' | 'slides_only' | null
  frequency?: 'daily' | 'weekdays' | 'weekly' | 'monthly' | null
  runTime?: string | null
  timeZone?: string | null
  daysOfWeek?: string[] | null
  dayOfMonth?: number | null
  nextRunAt?: string | null
  runsCount?: number | null
}

export const PollContentAutomationTask: TaskConfig = {
  slug: 'pollContentAutomation',
  label: 'Queue due AI content plans',
  schedule: [
    {
      cron: '* * * * *',
      queue: CONTENT_AUTOMATION_QUEUE,
    },
  ],
  inputSchema: [],
  outputSchema: [
    { name: 'queuedRuns', type: 'number', required: true },
  ],
  handler: async ({ req }) => {
    const settings = (await req.payload.findGlobal({
      slug: 'content-ai-settings',
      depth: 0,
      overrideAccess: true,
      req,
    })) as unknown as { enabled?: boolean | null }

    // Admin emergency pause: do not create runs while generation is disabled.
    if (settings?.enabled === false) {
      return { output: { queuedRuns: 0 } }
    }

    const now = new Date()
    const duePlans = await req.payload.find({
      collection: 'content-automation-plans',
      depth: 0,
      limit: 25,
      sort: 'nextRunAt',
      overrideAccess: true,
      where: {
        and: [
          { enabled: { equals: true } },
          { nextRunAt: { less_than_equal: now.toISOString() } },
        ],
      },
    })

    let queuedRuns = 0
    for (const rawPlan of duePlans.docs) {
      const plan = rawPlan as unknown as DuePlan
      if (!plan.nextRunAt) continue

      const scheduledFor = new Date(plan.nextRunAt)
      if (Number.isNaN(scheduledFor.getTime())) continue

      const dedupeKey = 'plan-' + plan.id + '-' + scheduledFor.toISOString()

      let createdRunId: number | null = null
      try {
        const previous = await req.payload.find({
          collection: 'content-automation-runs',
          depth: 0,
          limit: 1,
          overrideAccess: true,
          where: { dedupeKey: { equals: dedupeKey } },
        })

        if (!previous.docs[0]) {
          const run = await req.payload.create({
            collection: 'content-automation-runs',
            overrideAccess: true,
            req,
            data: {
              title: plan.topic || plan.title,
              plan: plan.id,
              topic: plan.topic,
              contentType: plan.contentType || 'article_with_slides',
              status: 'queued',
              dedupeKey,
              trigger: 'scheduled',
              scheduledFor: scheduledFor.toISOString(),
            },
          })

          createdRunId = Number(run.id)

          // Move the next schedule forward before adding work to the queue.
          // This prevents another scheduler tick from creating a second run.
          const nextRunAt = calculateNextContentRun(plan, now).toISOString()
          await req.payload.update({
            collection: 'content-automation-plans',
            id: plan.id,
            overrideAccess: true,
            req,
            data: {
              nextRunAt,
              lastRunAt: now.toISOString(),
              lastRunStatus: 'queued',
              runsCount: Number(plan.runsCount || 0) + 1,
            },
          })

          await req.payload.jobs.queue({
            task: 'generateContentRun',
            input: { runId: String(run.id) },
            queue: CONTENT_AUTOMATION_QUEUE,
          })

          queuedRuns += 1
          req.payload.logger.info({
            planId: plan.id,
            runId: run.id,
            scheduledFor: scheduledFor.toISOString(),
            msg: 'Scheduled AI content run queued.',
          })
        } else {
          // A previous tick created the run. Advance the schedule without
          // enqueueing the same deduplication key again.
          const nextRunAt = calculateNextContentRun(plan, now).toISOString()
          await req.payload.update({
            collection: 'content-automation-plans',
            id: plan.id,
            overrideAccess: true,
            req,
            data: {
              nextRunAt,
              lastRunAt: now.toISOString(),
              lastRunStatus: 'already queued',
            },
          })
        }
      } catch (error) {
        req.payload.logger.error({
          err: error,
          planId: plan.id,
          dedupeKey,
          msg: 'Could not queue a scheduled AI content run.',
        })
        if (createdRunId) {
          await req.payload.update({
            collection: 'content-automation-runs',
            id: createdRunId,
            overrideAccess: true,
            req,
            data: {
              status: 'failed',
              errorMessage: error instanceof Error ? error.message.slice(0, 4000) : 'Could not enqueue the generation task.',
            },
          }).catch(() => undefined)
        }
        await req.payload.update({
          collection: 'content-automation-plans',
          id: plan.id,
          overrideAccess: true,
          req,
          data: {
            lastRunAt: now.toISOString(),
            lastRunStatus: 'queue failed',
          },
        }).catch(() => undefined)
        await sendContentAutomationAlert(req.payload, {
          planId: plan.id,
          runId: createdRunId,
          message:
            error instanceof Error
              ? error.message
              : 'Could not queue a scheduled AI content run.',
        })
      }
    }

    return { output: { queuedRuns } }
  },
}

export const GenerateContentRunTask: TaskConfig = {
  slug: 'generateContentRun',
  label: 'Generate AI content package',
  retries: 2,
  inputSchema: [
    { name: 'runId', type: 'text', required: true },
  ],
  outputSchema: [
    { name: 'runId', type: 'text', required: true },
    { name: 'status', type: 'text', required: true },
  ],
  handler: async ({ input, req }) => {
    const taskInput = input as { runId?: unknown }
    const runId = Number(taskInput.runId)
    if (!Number.isSafeInteger(runId) || runId <= 0) {
      throw new Error('Invalid content automation run ID.')
    }

    const result = await generateContentRun(req.payload, runId)
    return {
      output: {
        runId: String(runId),
        status: result.status,
      },
    }
  },
}

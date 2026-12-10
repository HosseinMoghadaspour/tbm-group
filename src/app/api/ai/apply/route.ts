import type { NextRequest } from 'next/server'
import { timingSafeEqual } from 'crypto'
import { getPayload } from 'payload'
import config from '@payload-config'

import { AiApplyError, applyAiGeneration } from '@/lib/ai/apply'

export const runtime = 'nodejs'
export const maxDuration = 120

const MIN_SCHEDULE_DELAY_MS = 60_000

const hasJobToken = (req: NextRequest): boolean => {
  const expected = process.env.AI_JOB_TOKEN?.trim()
  const received = req.headers.get('x-ai-job-token')?.trim()
  if (!expected || !received) return false
  const a = Buffer.from(expected)
  const b = Buffer.from(received)
  return a.length === b.length && timingSafeEqual(a, b)
}

export async function POST(req: NextRequest) {
  const payload = await getPayload({ config })
  const internal = hasJobToken(req)
  const { user } = internal ? { user: null } : await payload.auth({ headers: req.headers })
  if (!user && !internal) {
    return Response.json({ error: 'Authentication required.' }, { status: 401 })
  }

  let body: Record<string, unknown>
  try {
    body = (await req.json()) as Record<string, unknown>
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const generationId =
    typeof body.id === 'string' || typeof body.id === 'number' ? body.id : ''
  const mode = body.mode === 'draft' || body.mode === 'publish' || body.mode === 'schedule'
    ? body.mode
    : ''
  if (!generationId || !mode) {
    return Response.json({ error: 'A generation id and mode are required.' }, { status: 400 })
  }

  try {
    if (mode === 'schedule') {
      if (!user) {
        return Response.json({ error: 'Admin authentication is required for scheduling.' }, { status: 401 })
      }
      const scheduledAt = typeof body.scheduledAt === 'string' ? new Date(body.scheduledAt) : null
      if (!scheduledAt || Number.isNaN(scheduledAt.getTime())) {
        return Response.json({ error: 'A valid publish date is required.' }, { status: 400 })
      }
      if (scheduledAt.getTime() < Date.now() + MIN_SCHEDULE_DELAY_MS) {
        return Response.json(
          { error: 'The publish time must be at least one minute in the future.' },
          { status: 400 },
        )
      }

      const generation = await payload.findByID({
        collection: 'ai-generations',
        id: generationId as string | number,
        depth: 0,
        overrideAccess: true,
      })
      if (!generation) return Response.json({ error: 'Generation not found.' }, { status: 404 })
      if (generation.status === 'applied') {
        return Response.json({ error: 'This generation was already applied.' }, { status: 409 })
      }

      await payload.update({
        collection: 'ai-generations',
        id: generation.id,
        data: {
          status: 'scheduled',
          scheduledAt: scheduledAt.toISOString(),
          error: null,
        } as never,
        overrideAccess: true,
      })

      return Response.json({ scheduled: true, scheduledAt: scheduledAt.toISOString() })
    }

    const result = await applyAiGeneration({
      payload,
      generationId,
      mode,
    })

    return Response.json(result)
  } catch (error) {
    if (error instanceof AiApplyError) {
      return Response.json({ error: error.message }, { status: 400 })
    }
    console.error('[ai] Apply failed:', error)
    return Response.json(
      { error: error instanceof Error ? error.message.slice(0, 300) : 'AI apply failed.' },
      { status: 502 },
    )
  }
}

import type { NextRequest } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

import {
  TARGET_FIELD_BY_TARGET,
  isPublishTarget,
} from '@/lib/marketing/targets'

export const runtime = 'nodejs'

/**
 * Persist which destinations are ticked for a video. The publish endpoint
 * enforces these checkboxes, so a destination that is not ticked cannot be
 * used accidentally even if an old button or script calls the API directly.
 */
export async function POST(req: NextRequest) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: req.headers })
  if (!user) {
    return Response.json({ error: 'Authentication required.' }, { status: 401 })
  }

  let body: Record<string, unknown>
  try {
    body = (await req.json()) as Record<string, unknown>
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const videoId = body.videoId
  const target = body.target
  const enabled = body.enabled === true
  if (
    (typeof videoId !== 'string' && typeof videoId !== 'number') ||
    String(videoId).trim() === ''
  ) {
    return Response.json({ error: 'A valid videoId is required.' }, { status: 400 })
  }
  if (!isPublishTarget(target)) {
    return Response.json({ error: 'A valid publishing target is required.' }, { status: 400 })
  }

  let existingStatus: 'draft' | 'published' | undefined
  try {
    const existing = await payload.findByID({
      collection: 'videos',
      id: videoId as string | number,
      depth: 0,
      overrideAccess: true,
      disableErrors: true,
    })
    if (!existing) {
      return Response.json({ error: 'Video not found.' }, { status: 404 })
    }
    const status = (existing as { _status?: string | null })._status
    existingStatus = status === 'published' ? 'published' : 'draft'
  } catch {
    return Response.json({ error: 'Video not found.' }, { status: 404 })
  }

  try {
    const field = TARGET_FIELD_BY_TARGET[target]
    await payload.update({
      collection: 'videos',
      id: videoId as string | number,
      overrideAccess: true,
      draft: existingStatus !== 'published',
      data: { [field]: enabled } as never,
    })
    return Response.json({ ok: true, target, enabled })
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Saving video destination failed.' })
    return Response.json({ error: 'Could not save the destination selection.' }, { status: 500 })
  }
}

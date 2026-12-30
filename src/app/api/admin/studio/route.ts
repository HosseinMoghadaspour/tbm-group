import type { NextRequest } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

import {
  StudioError,
  approveStudioItem,
  createUploadedVideoItem,
  deleteStudioItem,
  generateArticleItem,
  generateVideoItem,
  listStudioItems,
  rejectStudioItem,
  renderStudioVideo,
  updateStudioItemTargets,
} from '@/lib/studio'

export const runtime = 'nodejs'
export const maxDuration = 300

export async function GET(req: NextRequest) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: req.headers })
  if (!user) return Response.json({ error: 'Authentication required.' }, { status: 401 })
  try {
    const items = await listStudioItems(payload)
    return Response.json({ items }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (error) {
    console.error('[studio] list failed:', error)
    return Response.json({ error: 'دریافت فهرست ممکن نشد.' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: req.headers })
  if (!user) return Response.json({ error: 'Authentication required.' }, { status: 401 })

  let body: Record<string, unknown>
  try {
    body = (await req.json()) as Record<string, unknown>
  } catch {
    return Response.json({ error: 'درخواست نامعتبر است.' }, { status: 400 })
  }

  const action = typeof body.action === 'string' ? body.action : ''
  const id = typeof body.id === 'string' || typeof body.id === 'number' ? String(body.id) : ''

  try {
    if (action === 'generate') {
      const kind = body.kind === 'video' ? 'video' : 'article'
      const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : ''
      if (prompt.length < 8) {
        return Response.json({ error: 'پرامپت را کامل‌تر بنویسید (حداقل چند کلمه).' }, { status: 400 })
      }
      const locale = body.locale === 'en' || body.locale === 'ar' ? body.locale : 'fa'
      const result =
        kind === 'video'
          ? await generateVideoItem(payload, { prompt, locale, destinations: body.destinations })
          : await generateArticleItem(payload, { prompt, locale, userId: user.id })
      return Response.json(result)
    }

    if (action === 'upload') {
      const mediaId =
        typeof body.mediaId === 'string' || typeof body.mediaId === 'number'
          ? body.mediaId
          : undefined
      const result = await createUploadedVideoItem(payload, {
        title: typeof body.title === 'string' ? body.title : '',
        caption: typeof body.caption === 'string' ? body.caption : '',
        mediaId,
        duration: typeof body.duration === 'number' ? body.duration : Number(body.duration),
        aspectRatio: typeof body.aspectRatio === 'string' ? body.aspectRatio : undefined,
        destinations: body.destinations,
        locale: typeof body.locale === 'string' ? body.locale : 'fa',
      })
      return Response.json(result)
    }

    if (action === 'targets') {
      if (!id) return Response.json({ error: 'شناسه لازم است.' }, { status: 400 })
      const result = await updateStudioItemTargets(payload, {
        id,
        destinations: body.destinations,
      })
      return Response.json(result)
    }

    if (action === 'approve') {
      if (!id) return Response.json({ error: 'شناسه لازم است.' }, { status: 400 })
      const scheduledAt = typeof body.scheduledAt === 'string' && body.scheduledAt ? body.scheduledAt : null
      const result = await approveStudioItem(payload, { id, scheduledAt })
      return Response.json(result)
    }

    if (action === 'reject') {
      if (!id) return Response.json({ error: 'شناسه لازم است.' }, { status: 400 })
      const result = await rejectStudioItem(payload, id)
      return Response.json(result)
    }

    if (action === 'delete') {
      if (!id) return Response.json({ error: 'شناسه لازم است.' }, { status: 400 })
      const result = await deleteStudioItem(payload, id)
      return Response.json(result)
    }

    if (action === 'render') {
      if (!id) return Response.json({ error: 'شناسه لازم است.' }, { status: 400 })
      const result = await renderStudioVideo(payload, id)
      return Response.json(result)
    }

    return Response.json({ error: 'عملیات ناشناخته است.' }, { status: 400 })
  } catch (error) {
    console.error('[studio] action failed:', error)
    const message =
      error instanceof StudioError
        ? error.message
        : error instanceof Error
          ? error.message.slice(0, 300)
          : 'خطایی رخ داد. دوباره تلاش کنید.'
    const status = error instanceof StudioError ? error.statusCode : 502
    return Response.json({ error: message }, { status })
  }
}

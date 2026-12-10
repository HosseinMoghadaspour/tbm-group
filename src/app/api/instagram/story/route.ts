import type { NextRequest } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

import { instagramConfigured, publishInstagramStory, storyEligibility } from '@/lib/marketing/instagram'

export const runtime = 'nodejs'
export const maxDuration = 120

const baseUrl = () =>
  (process.env.NEXT_PUBLIC_SERVER_URL || 'https://tbmgroup.ir').replace(/\/+$/, '')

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

  const videoId = typeof body.videoId === 'string' || typeof body.videoId === 'number' ? body.videoId : ''
  if (!videoId) return Response.json({ error: 'A video id is required.' }, { status: 400 })

  const force = body.force === true

  let video
  try {
    video = await payload.findByID({
      collection: 'videos',
      id: videoId as string | number,
      depth: 1,
      overrideAccess: true,
    })
  } catch {
    return Response.json({ error: 'Video not found.' }, { status: 404 })
  }

  if (!video) return Response.json({ error: 'Video not found.' }, { status: 404 })
  if (!video.storyEnabled) {
    return Response.json({ error: 'Story publishing is disabled for this video.' }, { status: 400 })
  }
  if (video.storyStatus === 'sent' && !force) {
    return Response.json(
      { error: 'This video was already published as a story. Use force to publish again.' },
      { status: 409 },
    )
  }
  if (!instagramConfigured()) {
    return Response.json(
      {
        error:
          'Instagram is not configured. Set INSTAGRAM_ACCESS_TOKEN and INSTAGRAM_BUSINESS_ACCOUNT_ID first.',
      },
      { status: 503 },
    )
  }

  const media = video.video && typeof video.video === 'object' ? video.video : null
  const rawUrl = video.instagramVideoUrl?.trim() || media?.url || ''
  const videoUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : rawUrl ? baseUrl() + rawUrl : ''

  const eligibility = storyEligibility({
    videoUrl,
    duration: video.duration,
    aspectRatio: video.aspectRatio,
  })

  if (!eligibility.eligible) {
    const reason =
      eligibility.reasons.includes('too_long')
        ? 'Instagram stories support videos up to 60 seconds.'
        : eligibility.reasons.includes('video_not_public')
          ? 'The video must be reachable at a public HTTPS address before Instagram can fetch it.'
          : eligibility.reasons.includes('not_vertical')
            ? 'Instagram stories require a 9:16 vertical video.'
            : 'The video is missing a file, duration or public URL.'
    return Response.json({ error: reason, reasons: eligibility.reasons }, { status: 422 })
  }

  const now = new Date().toISOString()
  await payload.update({
    collection: 'videos',
    id: video.id,
    overrideAccess: true,
    data: { storyStatus: 'publishing', storyLastAttemptAt: now, storyError: null },
  })

  const result = await publishInstagramStory(videoUrl)

  if (result.published) {
    await payload.update({
      collection: 'videos',
      id: video.id,
      overrideAccess: true,
      data: {
        storyStatus: 'sent',
        storyMediaId: result.mediaId,
        storyPublishedAt: new Date().toISOString(),
        storyLastAttemptAt: now,
        storyError: null,
      },
    })
    return Response.json({ published: true, mediaId: result.mediaId })
  }

  await payload.update({
    collection: 'videos',
    id: video.id,
    overrideAccess: true,
    data: {
      storyStatus: 'failed',
      storyLastAttemptAt: now,
      storyError: result.reason.slice(0, 500),
    },
  })

  return Response.json({ published: false, error: result.reason }, { status: 502 })
}

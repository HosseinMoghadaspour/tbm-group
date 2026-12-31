import type { NextRequest } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

import {
  CHANNEL_IDS,
  channelConfigured,
  channelMediaUrlAllowed,
  channelUploadsMediaFile,
  publishToChannel,
  type ChannelId,
  type ChannelMediaKind,
} from '@/lib/marketing/channels'
import {
  INSTAGRAM_POST_MAX_SECONDS,
  checkPublicVideoUrl,
  instagramConfigured,
  postEligibility,
  publishInstagramMedia,
  storyEligibility,
  type InstagramTarget,
} from '@/lib/marketing/instagram'
import {
  isPublishTarget,
  targetEnabledForVideo,
  type PublishTarget,
} from '@/lib/marketing/targets'

export const runtime = 'nodejs'
export const maxDuration = 300

type Target = PublishTarget

const isTarget = isPublishTarget

const isChannel = (target: Target): target is ChannelId =>
  (CHANNEL_IDS as string[]).includes(target)

const baseUrl = () =>
  (process.env.NEXT_PUBLIC_SERVER_URL || 'https://tbmgroup.ir').replace(/\/+$/, '')

const absoluteUrl = (raw: unknown): string => {
  const value = typeof raw === 'string' ? raw.trim() : ''
  if (!value) return ''
  return /^https?:\/\//i.test(value) ? value : baseUrl() + value
}

type MediaSource = {
  kind: ChannelMediaKind
  url: string
  caption: string
  duration: number | null
  aspectRatio: string | null
  width: number | null
  height: number | null
  filename: string | null
  mimeType: string | null
  video?: Record<string, unknown>
}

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

  const target = body.target
  if (!isTarget(target)) {
    return Response.json({ error: 'A valid publishing target is required.' }, { status: 400 })
  }

  const videoId = body.videoId
  const mediaId = body.mediaId
  if (!videoId && !mediaId) {
    return Response.json({ error: 'A videoId or mediaId is required.' }, { status: 400 })
  }

  const force = body.force === true
  const captionOverride = typeof body.caption === 'string' ? body.caption.trim().slice(0, 2200) : null

  let source: MediaSource

  if (videoId) {
    let video: Record<string, unknown> | null = null
    try {
      video = (await payload.findByID({
        collection: 'videos',
        id: videoId as string | number,
        depth: 1,
        overrideAccess: true,
      })) as unknown as Record<string, unknown>
    } catch {
      return Response.json({ error: 'Video not found.' }, { status: 404 })
    }
    if (!video) return Response.json({ error: 'Video not found.' }, { status: 404 })

    const media =
      video.video && typeof video.video === 'object'
        ? (video.video as Record<string, unknown>)
        : null
    const mediaMimeType = typeof media?.mimeType === 'string' ? media.mimeType : ''
    const rawUrl =
      (typeof video.instagramVideoUrl === 'string' && video.instagramVideoUrl.trim()) ||
      (typeof media?.url === 'string' ? media.url : '')

    source = {
      kind: mediaMimeType.startsWith('image/') ? 'image' : 'video',
      url: absoluteUrl(rawUrl),
      caption:
        captionOverride !== null
          ? captionOverride
          : typeof video.instagramCaption === 'string'
            ? video.instagramCaption.trim()
            : '',
      duration: typeof video.duration === 'number' ? video.duration : null,
      aspectRatio: typeof video.aspectRatio === 'string' ? video.aspectRatio : null,
      width: typeof media?.width === 'number' ? media.width : null,
      height: typeof media?.height === 'number' ? media.height : null,
      filename: typeof media?.filename === 'string' ? media.filename : null,
      mimeType: typeof media?.mimeType === 'string' ? media.mimeType : null,
      video,
    }

    const videoTargetEnabled = targetEnabledForVideo(video, target)
    if (!videoTargetEnabled) {
      return Response.json(
        {
          error:
            target === 'instagram-story'
              ? 'Story publishing is disabled for this video.'
              : target === 'instagram-post'
                ? 'Post publishing is disabled for this video.'
                : 'This destination is disabled for this video. Tick its checkbox first.',
        },
        { status: 400 },
      )
    }
    if (target === 'instagram-story' && video.storyStatus === 'sent' && !force) {
      return Response.json(
        { error: 'This video was already published as a story. Use force to publish again.' },
        { status: 409 },
      )
    }
    if (target === 'instagram-post' && video.postStatus === 'sent' && !force) {
      return Response.json(
        { error: 'This video was already published as a post. Use force to publish again.' },
        { status: 409 },
      )
    }
  } else {
    let mediaDoc: Record<string, unknown> | null = null
    try {
      mediaDoc = (await payload.findByID({
        collection: 'media',
        id: mediaId as string | number,
        depth: 0,
        overrideAccess: true,
      })) as unknown as Record<string, unknown>
    } catch {
      return Response.json({ error: 'Media not found.' }, { status: 404 })
    }
    if (!mediaDoc) return Response.json({ error: 'Media not found.' }, { status: 404 })

    const mimeType = typeof mediaDoc.mimeType === 'string' ? mediaDoc.mimeType : ''
    const kind: ChannelMediaKind | null = mimeType.startsWith('video/')
      ? 'video'
      : mimeType.startsWith('image/')
        ? 'image'
        : null
    if (!kind) {
      return Response.json(
        { error: 'Only image and video media can be published to social networks.' },
        { status: 415 },
      )
    }

    source = {
      kind,
      url: absoluteUrl(mediaDoc.url),
      caption: captionOverride ?? '',
      duration: typeof mediaDoc.duration === 'number' ? mediaDoc.duration : null,
      aspectRatio: null,
      width: typeof mediaDoc.width === 'number' ? mediaDoc.width : null,
      height: typeof mediaDoc.height === 'number' ? mediaDoc.height : null,
      filename: typeof mediaDoc.filename === 'string' ? mediaDoc.filename : null,
      mimeType,
    }
  }

  const publicCheck = checkPublicVideoUrl(source.url)
  const localUploadChannel = isChannel(target) && channelUploadsMediaFile(target)
  if (localUploadChannel) {
    if (!source.url) {
      return Response.json({ error: 'The media is missing a file or URL.' }, { status: 422 })
    }
    if (!channelMediaUrlAllowed(source.url)) {
      return Response.json(
        {
          error:
            'The media must be stored in public/media, or reachable at a public HTTPS address, before publishing.',
        },
        { status: 422 },
      )
    }
  } else if (!publicCheck.ok) {
    const blobConfigured = Boolean(process.env.MEDIA_BLOB_READ_WRITE_TOKEN?.trim())
    let error = source.url
      ? 'The media must be reachable at a public HTTPS address before publishing.'
      : 'The media is missing a file or URL.'

    if (!blobConfigured && (publicCheck.reason === 'not_https' || publicCheck.reason === 'local')) {
      error =
        'این فایل روی فضای محلی ذخیره شده و برای اینستاگرام یا واتساپ باید از اینترنت قابل دسترسی باشد. مقدار MEDIA_BLOB_READ_WRITE_TOKEN را از تنظیمات Vercel در فایل .env.local قرار دهید، سپس سرور pnpm dev را مجدداً اجرا و ویدیو را دوباره آپلود کنید.'
    }

    return Response.json({ error }, { status: 422 })
  }

  if (target === 'instagram-story') {
    if (source.kind === 'video') {
      const eligibility = storyEligibility({
        videoUrl: source.url,
        duration: source.duration,
        aspectRatio: source.aspectRatio,
      })
      if (!eligibility.eligible) {
        const reason = eligibility.reasons.includes('too_long')
          ? 'Instagram stories support videos up to 60 seconds.'
          : eligibility.reasons.includes('video_not_public')
            ? 'The video must be reachable at a public HTTPS address before Instagram can fetch it.'
            : eligibility.reasons.includes('not_vertical')
              ? 'Instagram stories require a 9:16 vertical video.'
              : 'The video is missing a file, duration or public URL.'
        return Response.json({ error: reason, reasons: eligibility.reasons }, { status: 422 })
      }
    }
  } else if (target === 'instagram-post') {
    const eligibility = postEligibility({
      mediaUrl: source.url,
      mediaType: source.kind,
      duration: source.duration,
      width: source.width,
      height: source.height,
      aspectRatio: source.aspectRatio,
    })
    if (!eligibility.eligible) {
      const reason = eligibility.reasons.includes('too_long')
        ? 'Instagram posts/Reels support videos up to ' +
          INSTAGRAM_POST_MAX_SECONDS +
          ' seconds.'
        : eligibility.reasons.includes('bad_aspect_ratio')
          ? 'Instagram feed images must be between 4:5 and 1.91:1.'
          : 'The media must be reachable at a public HTTPS address before Instagram can fetch it.'
      return Response.json({ error: reason, reasons: eligibility.reasons }, { status: 422 })
    }
  }

  if (isChannel(target)) {
    if (!channelConfigured(target)) {
      return Response.json(
        { error: 'This channel is not configured in the environment.' },
        { status: 503 },
      )
    }
  } else if (!instagramConfigured()) {
    return Response.json(
      {
        error:
          'Instagram is not configured. Set INSTAGRAM_ACCESS_TOKEN and INSTAGRAM_BUSINESS_ACCOUNT_ID first.',
      },
      { status: 503 },
    )
  }

  const now = new Date().toISOString()
  const video = source.video

  if (isChannel(target)) {
    const deliveries =
      video &&
      video.channelDeliveries &&
      typeof video.channelDeliveries === 'object' &&
      !Array.isArray(video.channelDeliveries)
        ? { ...(video.channelDeliveries as Record<string, unknown>) }
        : {}

    if (video) {
      await payload.update({
        collection: 'videos',
        id: video.id as string | number,
        overrideAccess: true,
        data: {
          channelDeliveries: {
            ...deliveries,
            [target]: { status: 'publishing', lastAttemptAt: now },
          },
        } as never,
      })
    }

    const result = await publishToChannel(target, {
      url: source.url,
      kind: source.kind,
      caption: source.caption,
      filename: source.filename,
      mimeType: source.mimeType,
      duration: source.duration,
    })

    if (video) {
      await payload.update({
        collection: 'videos',
        id: video.id as string | number,
        overrideAccess: true,
        data: {
          channelDeliveries: {
            ...deliveries,
            [target]: result.published
              ? {
                  status: 'sent',
                  messageId: result.messageId || null,
                  lastAttemptAt: now,
                  publishedAt: new Date().toISOString(),
                  error: null,
                }
              : {
                  status: 'failed',
                  lastAttemptAt: now,
                  error: result.reason.slice(0, 500),
                },
          },
        } as never,
      })
    }

    if (result.published) {
      return Response.json({ published: true, messageId: result.messageId || null })
    }
    return Response.json({ published: false, error: result.reason }, { status: 502 })
  }

  const instagramTarget: InstagramTarget = target === 'instagram-post' ? 'post' : 'story'
  const statusFields =
    target === 'instagram-post'
      ? { statusKey: 'postStatus', errorKey: 'postError' }
      : { statusKey: 'storyStatus', errorKey: 'storyError' }

  if (video) {
    await payload.update({
      collection: 'videos',
      id: video.id as string | number,
      overrideAccess: true,
      data: {
        [statusFields.statusKey]: 'publishing',
        ...(target === 'instagram-post'
          ? { postLastAttemptAt: now }
          : { storyLastAttemptAt: now }),
        [statusFields.errorKey]: null,
      } as never,
    })
  }

  const result = await publishInstagramMedia({
    target: instagramTarget,
    mediaType: source.kind,
    url: source.url,
    caption: source.caption,
  })

  if (video) {
    if (result.published) {
      await payload.update({
        collection: 'videos',
        id: video.id as string | number,
        overrideAccess: true,
        data: {
          [statusFields.statusKey]: 'sent',
          ...(target === 'instagram-post'
            ? {
                postMediaId: result.mediaId,
                postPublishedAt: new Date().toISOString(),
                postLastAttemptAt: now,
                postError: null,
              }
            : {
                storyMediaId: result.mediaId,
                storyPublishedAt: new Date().toISOString(),
                storyLastAttemptAt: now,
                storyError: null,
              }),
        } as never,
      })
    } else {
      await payload.update({
        collection: 'videos',
        id: video.id as string | number,
        overrideAccess: true,
        data: {
          [statusFields.statusKey]: 'failed',
          ...(target === 'instagram-post'
            ? { postLastAttemptAt: now, postError: result.reason.slice(0, 500) }
            : { storyLastAttemptAt: now, storyError: result.reason.slice(0, 500) }),
        } as never,
      })
    }
  }

  if (result.published) {
    return Response.json({ published: true, mediaId: result.mediaId })
  }
  return Response.json({ published: false, error: result.reason }, { status: 502 })
}

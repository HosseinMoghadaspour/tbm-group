const DEFAULT_API_VERSION = 'v21.0'

/** Instagram rejects story videos longer than 60 seconds. */
export const INSTAGRAM_STORY_MAX_SECONDS = 60

/** Instagram Reels accept videos up to 15 minutes. */
export const INSTAGRAM_POST_MAX_SECONDS = 900

export type InstagramMediaKind = 'video' | 'image'
export type InstagramTarget = 'story' | 'post'

const apiVersion = () => process.env.INSTAGRAM_API_VERSION?.trim() || DEFAULT_API_VERSION

const credentials = () => ({
  token: process.env.INSTAGRAM_ACCESS_TOKEN?.trim() || '',
  userId: process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID?.trim() || '',
})

export const instagramConfigured = (): boolean => {
  const { token, userId } = credentials()
  return Boolean(token && userId)
}

export const instagramApiVersion = () => apiVersion()

type GraphError = {
  error?: {
    message?: string
    type?: string
    code?: number
    error_user_msg?: string
  }
}

const graphError = (body: unknown, fallback: string): string => {
  const parsed = body as GraphError
  return (
    parsed?.error?.error_user_msg ||
    parsed?.error?.message ||
    (typeof fallback === 'string' ? fallback : 'Instagram request failed.')
  )
}

export type PublicVideoCheck =
  | { ok: true; url: string }
  | { ok: false; reason: 'missing' | 'not_https' | 'local' | 'invalid' }

/**
 * Instagram fetches the media itself, so the URL must be a public HTTPS
 * address. Localhost and plain HTTP are rejected before any API call.
 */
export function checkPublicVideoUrl(value?: string | null): PublicVideoCheck {
  const raw = value?.trim()
  if (!raw) return { ok: false, reason: 'missing' }

  let url: URL
  try {
    url = new URL(raw)
  } catch {
    return { ok: false, reason: 'invalid' }
  }

  if (url.protocol !== 'https:') return { ok: false, reason: 'not_https' }
  if (/(?:^|\.)(?:localhost|127\.0\.0\.1)$/i.test(url.hostname)) {
    return { ok: false, reason: 'local' }
  }

  return { ok: true, url: url.toString() }
}

/** Alias used for image URLs; Instagram applies the same public HTTPS rule. */
export const checkPublicMediaUrl = checkPublicVideoUrl

export type StoryEligibility = {
  eligible: boolean
  reasons: string[]
}

export function storyEligibility(input: {
  videoUrl?: string | null
  duration?: number | null
  aspectRatio?: string | null
}): StoryEligibility {
  const reasons: string[] = []
  const check = checkPublicVideoUrl(input.videoUrl)
  if (!check.ok) reasons.push(check.reason === 'missing' ? 'missing_video' : 'video_not_public')

  if (!input.duration || input.duration <= 0) reasons.push('missing_duration')
  else if (input.duration > INSTAGRAM_STORY_MAX_SECONDS) reasons.push('too_long')

  if (input.aspectRatio && input.aspectRatio !== '9:16') reasons.push('not_vertical')

  return { eligible: reasons.length === 0, reasons }
}

/**
 * Feed post (image or Reels video) checks. Images are validated against the
 * 4:5–1.91:1 feed ratio when their dimensions are known.
 */
export function postEligibility(input: {
  mediaUrl?: string | null
  mediaType: InstagramMediaKind
  duration?: number | null
  width?: number | null
  height?: number | null
  aspectRatio?: string | null
}): StoryEligibility {
  const reasons: string[] = []
  const check = checkPublicVideoUrl(input.mediaUrl)
  if (!check.ok) reasons.push(check.reason === 'missing' ? 'missing_video' : 'video_not_public')

  if (input.mediaType === 'video') {
    if (input.duration && input.duration > INSTAGRAM_POST_MAX_SECONDS) reasons.push('too_long')
  } else if (input.width && input.height && input.width > 0 && input.height > 0) {
    const ratio = input.width / input.height
    if (ratio < 0.8 || ratio > 1.91) reasons.push('bad_aspect_ratio')
  }

  return { eligible: reasons.length === 0, reasons }
}

export type InstagramPublishResult =
  | { published: true; mediaId: string }
  | { published: false; reason: string }

const request = async (url: string, init?: RequestInit): Promise<Response> =>
  fetch(url, { ...init, signal: AbortSignal.timeout(30000) })

const pollContainer = async (containerId: string, token: string): Promise<string | null> => {
  const base = 'https://graph.facebook.com/' + apiVersion()
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const response = await request(
      base + '/' + containerId + '?fields=status_code,status&access_token=' + encodeURIComponent(token),
    )
    const body = (await response.json().catch(() => ({}))) as {
      status_code?: string
      status?: string
      error?: GraphError['error']
    }

    if (!response.ok) return graphError(body, 'Could not read the Instagram upload status.')

    const status = body.status_code || ''
    if (status === 'FINISHED' || status === 'PUBLISHED') return null
    if (status === 'ERROR' || status === 'EXPIRED') {
      return body.status || 'Instagram could not process the media.'
    }

    await new Promise((resolve) => setTimeout(resolve, 3500))
  }

  return 'Instagram did not finish processing the media in time.'
}

/**
 * Publishes an image or video as an Instagram story or feed post (Reels for
 * video, single image for photos) through the Content Publishing API.
 * Requires a professional Instagram account linked to a Facebook Page and a
 * token with instagram_content_publish permission.
 */
export async function publishInstagramMedia(input: {
  target: InstagramTarget
  mediaType: InstagramMediaKind
  url: string
  caption?: string | null
}): Promise<InstagramPublishResult> {
  const { token, userId } = credentials()
  if (!token || !userId) {
    return { published: false, reason: 'Instagram is not configured.' }
  }

  const check = checkPublicVideoUrl(input.url)
  if (!check.ok) {
    return { published: false, reason: 'The media URL is not publicly reachable over HTTPS.' }
  }

  const base = 'https://graph.facebook.com/' + apiVersion()

  try {
    const containerParams: Record<string, string> = { access_token: token }
    if (input.target === 'story') {
      containerParams.media_type = 'STORIES'
      containerParams[input.mediaType === 'video' ? 'video_url' : 'image_url'] = check.url
    } else if (input.mediaType === 'image') {
      containerParams.media_type = 'IMAGE'
      containerParams.image_url = check.url
      if (input.caption) containerParams.caption = input.caption.slice(0, 2200)
    } else {
      containerParams.media_type = 'REELS'
      containerParams.video_url = check.url
      if (input.caption) containerParams.caption = input.caption.slice(0, 2200)
    }

    const containerResponse = await request(base + '/' + userId + '/media', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(containerParams),
    })

    const containerBody = (await containerResponse.json().catch(() => ({}))) as {
      id?: string
      error?: GraphError['error']
    }

    if (!containerResponse.ok || !containerBody.id) {
      return {
        published: false,
        reason: graphError(
          containerBody,
          input.target === 'story'
            ? 'Instagram rejected the story container.'
            : 'Instagram rejected the post container.',
        ),
      }
    }

    const pollError = await pollContainer(containerBody.id, token)
    if (pollError) return { published: false, reason: pollError }

    const publishResponse = await request(base + '/' + userId + '/media_publish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        creation_id: containerBody.id,
        access_token: token,
      }),
    })

    const publishBody = (await publishResponse.json().catch(() => ({}))) as {
      id?: string
      error?: GraphError['error']
    }

    if (!publishResponse.ok || !publishBody.id) {
      return {
        published: false,
        reason: graphError(
          publishBody,
          input.target === 'story'
            ? 'Instagram could not publish the story.'
            : 'Instagram could not publish the post.',
        ),
      }
    }

    return { published: true, mediaId: publishBody.id }
  } catch (error) {
    return {
      published: false,
      reason: error instanceof Error ? error.message : 'Instagram request failed.',
    }
  }
}

/**
 * Publishes a video as an Instagram story through the Content Publishing API.
 * Requires a professional Instagram account linked to a Facebook Page and a
 * token with instagram_content_publish permission.
 */
export async function publishInstagramStory(videoUrl: string): Promise<InstagramPublishResult> {
  return publishInstagramMedia({ target: 'story', mediaType: 'video', url: videoUrl })
}

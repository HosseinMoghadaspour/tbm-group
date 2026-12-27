export type HeyGenAvatarOption = {
  id: string
  name: string
  gender?: string
  previewImageUrl?: string
  premium?: boolean
}

export type HeyGenVideoStatus = {
  status: 'waiting' | 'processing' | 'completed' | 'failed' | 'unknown'
  videoUrl: string | null
  thumbnailUrl: string | null
  duration: number | null
  error: string | null
}

const baseUrl = (): string =>
  (process.env.HEYGEN_BASE_URL?.trim() || 'https://api.heygen.com').replace(/\/+$/, '')

function apiHeaders(apiKey: string): Record<string, string> {
  return {
    'X-Api-Key': apiKey,
    'Content-Type': 'application/json',
    Accept: 'application/json',
  }
}

async function readJson(response: Response): Promise<Record<string, unknown>> {
  const text = await response.text()
  if (!text) return {}
  try {
    const parsed = JSON.parse(text) as unknown
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : { message: text }
  } catch {
    return { message: text }
  }
}

function extractError(json: Record<string, unknown>): string {
  for (const candidate of [json.error, json.detail, json.message]) {
    if (typeof candidate === 'string' && candidate.trim()) return candidate.trim()
    if (candidate && typeof candidate === 'object') {
      const message = (candidate as { message?: unknown }).message
      if (typeof message === 'string' && message.trim()) return message.trim()
    }
  }
  return ''
}

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' ? (value as Record<string, unknown>) : {}

/**
 * Creates a single talking-avatar video in HeyGen using an external audio URL
 * (the ElevenLabs voiceover). The clip is sized for vertical Instagram video.
 */
export async function createHeyGenVideo(input: {
  apiKey: string
  avatarId: string
  audioUrl: string
  title: string
  backgroundColor?: string
}): Promise<string> {
  const response = await fetch(baseUrl() + '/v2/video/generate', {
    method: 'POST',
    headers: apiHeaders(input.apiKey),
    body: JSON.stringify({
      title: input.title.slice(0, 100),
      video_inputs: [
        {
          character: {
            type: 'avatar',
            avatar_id: input.avatarId,
            avatar_style: 'normal',
          },
          voice: {
            type: 'audio',
            audio_url: input.audioUrl,
          },
          background: {
            type: 'color',
            value: input.backgroundColor || '#061729',
          },
        },
      ],
      dimension: { width: 1080, height: 1920 },
    }),
    signal: AbortSignal.timeout(60_000),
  })
  const json = await readJson(response)
  if (!response.ok) {
    const detail = extractError(json)
    throw new Error(
      'ساخت ویدیوی HeyGen ناموفق بود (HTTP ' + response.status + (detail ? ': ' + detail.slice(0, 250) : '') + ')',
    )
  }
  const error = extractError(json)
  const data = asRecord(json.data)
  const videoId = typeof data.video_id === 'string' ? data.video_id : ''
  if (!videoId) {
    throw new Error('HeyGen شناسهٔ ویدیو برنگرداند' + (error ? ': ' + error.slice(0, 250) : '.'))
  }
  return videoId
}

export async function getHeyGenVideoStatus(input: {
  apiKey: string
  videoId: string
}): Promise<HeyGenVideoStatus> {
  const response = await fetch(
    baseUrl() + '/v1/video_status.get?video_id=' + encodeURIComponent(input.videoId),
    {
      headers: apiHeaders(input.apiKey),
      signal: AbortSignal.timeout(30_000),
    },
  )
  const json = await readJson(response)
  if (!response.ok) {
    const detail = extractError(json)
    throw new Error(
      'وضعیت ویدیوی HeyGen دریافت نشد (HTTP ' +
        response.status +
        (detail ? ': ' + detail.slice(0, 250) : '') +
        ')',
    )
  }
  const data = asRecord(json.data)
  const rawStatus = typeof data.status === 'string' ? data.status.toLowerCase() : ''
  const status: HeyGenVideoStatus['status'] =
    rawStatus === 'completed'
      ? 'completed'
      : rawStatus === 'failed' || rawStatus === 'error'
        ? 'failed'
        : rawStatus === 'waiting'
          ? 'waiting'
          : rawStatus === 'processing'
            ? 'processing'
            : 'unknown'
  return {
    status,
    videoUrl: typeof data.video_url === 'string' && data.video_url ? data.video_url : null,
    thumbnailUrl: typeof data.thumbnail_url === 'string' && data.thumbnail_url ? data.thumbnail_url : null,
    duration: typeof data.duration === 'number' && Number.isFinite(data.duration) ? data.duration : null,
    error: typeof data.error === 'string' && data.error ? data.error : extractError(json) || null,
  }
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function waitForHeyGenVideo(input: {
  apiKey: string
  videoId: string
  timeoutMs?: number
  pollMs?: number
}): Promise<{ videoUrl: string; duration: number | null }> {
  const timeoutMs = Math.max(15_000, input.timeoutMs ?? 150_000)
  const pollMs = Math.max(2_000, input.pollMs ?? 4_000)
  const deadline = Date.now() + timeoutMs

  while (Date.now() < deadline) {
    const status = await getHeyGenVideoStatus({ apiKey: input.apiKey, videoId: input.videoId })
    if (status.status === 'completed' && status.videoUrl) {
      return { videoUrl: status.videoUrl, duration: status.duration }
    }
    if (status.status === 'failed') {
      throw new Error('HeyGen ساخت ویدیو را ناموفق اعلام کرد' + (status.error ? ': ' + status.error.slice(0, 250) : '.'))
    }
    await sleep(pollMs)
  }
  throw new Error('زمان انتظار برای آماده‌شدن ویدیوی HeyGen تمام شد.')
}

export async function downloadHeyGenVideo(url: string): Promise<Buffer> {
  const response = await fetch(url, { signal: AbortSignal.timeout(120_000) })
  if (!response.ok) {
    throw new Error('دریافت فایل ویدیوی HeyGen ناموفق بود (HTTP ' + response.status + ').')
  }
  const buffer = Buffer.from(await response.arrayBuffer())
  if (buffer.byteLength < 1000) throw new Error('فایل ویدیوی HeyGen خالی بود.')
  return buffer
}

export async function listHeyGenAvatars(apiKey: string): Promise<HeyGenAvatarOption[]> {
  const response = await fetch(baseUrl() + '/v2/avatars', {
    headers: apiHeaders(apiKey),
    signal: AbortSignal.timeout(30_000),
  })
  const json = await readJson(response)
  if (!response.ok) {
    const detail = extractError(json)
    throw new Error(
      'دریافت آواتارهای HeyGen ناموفق بود (HTTP ' +
        response.status +
        (detail ? ': ' + detail.slice(0, 200) : '') +
        ')',
    )
  }
  const data = asRecord(json.data)
  const avatars = Array.isArray(data.avatars) ? data.avatars : []
  const talkingPhotos = Array.isArray(data.talking_photos) ? data.talking_photos : []
  return [...avatars, ...talkingPhotos]
    .map((entry) => {
      const avatar = asRecord(entry)
      return {
        id: String(avatar.avatar_id || avatar.talking_photo_id || ''),
        name: String(avatar.avatar_name || avatar.avatar_id || avatar.talking_photo_id || 'Avatar'),
        gender: typeof avatar.gender === 'string' ? avatar.gender : undefined,
        previewImageUrl:
          typeof avatar.preview_image_url === 'string'
            ? avatar.preview_image_url
            : typeof avatar.preview_talking_photo_url === 'string'
              ? avatar.preview_talking_photo_url
              : undefined,
        premium: typeof avatar.premium === 'boolean' ? avatar.premium : undefined,
      }
    })
    .filter((avatar) => Boolean(avatar.id))
    .slice(0, 300)
}

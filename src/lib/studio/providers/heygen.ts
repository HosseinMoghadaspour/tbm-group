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

export type HeyGenVoiceOption = {
  id: string
  name: string
  language?: string
  gender?: string
  previewUrl?: string
}

export type HeyGenEngineSettings = {
  engine_type: string
  model?: string
}

export type HeyGenVoiceInput =
  | { type: 'audio'; audioUrl: string }
  | {
      type: 'text'
      text: string
      voiceId: string
      engineSettings?: HeyGenEngineSettings | null
      speed?: number
    }

export class HeyGenApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
    this.name = 'HeyGenApiError'
  }
}

function providerErrorMessage(action: string, status: number, detail: string): string {
  if (status === 402) {
    return 'اعتبار حساب HeyGen برای ساخت ویدیوی آواتار کافی نیست. حساب HeyGen را شارژ کنید؛ در صورت امکان خروجی اسلایدی جایگزین ساخته می‌شود.' +
      (detail ? ' (' + detail.slice(0, 180) + ')' : '')
  }
  return action + ' (HTTP ' + status + (detail ? ': ' + detail.slice(0, 250) : '') + ')'
}
const baseUrl = (): string =>
  (process.env.HEYGEN_BASE_URL?.trim() || 'https://api.heygen.com').replace(/\/+$/, '')

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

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
  for (const candidate of [json.error, json.detail, json.message, json.failure_message]) {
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

function cleanSpeechText(text: string): string {
  return text
    .replace(/[*_`#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Creates a single talking-avatar video in HeyGen (v3 API). The voice can be
 * either an external audio URL (for example ElevenLabs) or HeyGen's own
 * built-in text-to-speech voice. The clip is sized for vertical Instagram video.
 */
export async function createHeyGenVideo(input: {
  apiKey: string
  avatarId: string
  voice: HeyGenVoiceInput
  title: string
  backgroundColor?: string
}): Promise<string> {
  const baseBody: Record<string, unknown> = {
    type: 'avatar',
    avatar_id: input.avatarId,
    title: input.title.slice(0, 100),
    aspect_ratio: '9:16',
    resolution: '1080p',
    background: {
      type: 'color',
      value: input.backgroundColor || '#061729',
    },
  }

  const buildBody = (includeEngineSettings: boolean): Record<string, unknown> => {
    if (input.voice.type === 'audio') {
      return { ...baseBody, audio_url: input.voice.audioUrl }
    }
    const voiceSettings: Record<string, unknown> = { speed: input.voice.speed ?? 1 }
    if (includeEngineSettings && input.voice.engineSettings) {
      voiceSettings.engine_settings = {
        engine_type: input.voice.engineSettings.engine_type,
        ...(input.voice.engineSettings.model ? { model: input.voice.engineSettings.model } : {}),
      }
    }
    return {
      ...baseBody,
      script: cleanSpeechText(input.voice.text).slice(0, 10000),
      voice_id: input.voice.voiceId,
      voice_settings: voiceSettings,
    }
  }

  const post = async (includeEngineSettings: boolean) => {
    const response = await fetch(baseUrl() + '/v3/videos', {
      method: 'POST',
      headers: apiHeaders(input.apiKey),
      body: JSON.stringify(buildBody(includeEngineSettings)),
      signal: AbortSignal.timeout(60_000),
    })
    const json = await readJson(response)
    return { response, json }
  }

  let { response, json } = await post(true)
  if (
    !response.ok &&
    input.voice.type === 'text' &&
    input.voice.engineSettings &&
    (response.status === 400 || response.status === 422)
  ) {
    // The chosen voice may not be compatible with the engine settings from the
    // capabilities list. Retry once and let HeyGen pick the voice's own engine.
    const fallback = await post(false)
    response = fallback.response
    json = fallback.json
  }

  if (!response.ok) {
    const detail = extractError(json)
    throw new HeyGenApiError(
      response.status,
      providerErrorMessage('ساخت ویدیوی HeyGen ناموفق بود', response.status, detail),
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
  const response = await fetch(baseUrl() + '/v3/videos/' + encodeURIComponent(input.videoId), {
    headers: apiHeaders(input.apiKey),
    signal: AbortSignal.timeout(30_000),
  })
  const json = await readJson(response)
  if (!response.ok) {
    const detail = extractError(json)
    throw new HeyGenApiError(
      response.status,
      providerErrorMessage('وضعیت ویدیوی HeyGen دریافت نشد', response.status, detail),
    )
  }
  const data = asRecord(json.data)
  const rawStatus = typeof data.status === 'string' ? data.status.toLowerCase() : ''
  const status: HeyGenVideoStatus['status'] =
    rawStatus === 'completed'
      ? 'completed'
      : rawStatus === 'failed' || rawStatus === 'cancelled' || rawStatus === 'error'
        ? 'failed'
        : rawStatus === 'pending' || rawStatus === 'waiting'
          ? 'waiting'
          : rawStatus === 'processing'
            ? 'processing'
            : 'unknown'
  const failureMessage = typeof data.failure_message === 'string' ? data.failure_message.trim() : ''
  const failureCode = typeof data.failure_code === 'string' ? data.failure_code.trim() : ''
  const statusError =
    [failureMessage, failureCode ? '(' + failureCode + ')' : ''].filter(Boolean).join(' ') ||
    extractError(json) ||
    null
  return {
    status,
    videoUrl: typeof data.video_url === 'string' && data.video_url ? data.video_url : null,
    thumbnailUrl: typeof data.thumbnail_url === 'string' && data.thumbnail_url ? data.thumbnail_url : null,
    duration: typeof data.duration === 'number' && Number.isFinite(data.duration) ? data.duration : null,
    error: statusError,
  }
}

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
  const avatars: HeyGenAvatarOption[] = []
  const seen = new Set<string>()
  let token = ''
  for (let page = 0; page < 4; page += 1) {
    const params = new URLSearchParams({ limit: '50' })
    if (token) params.set('token', token)
    const response = await fetch(baseUrl() + '/v3/avatars/looks?' + params.toString(), {
      headers: apiHeaders(apiKey),
      signal: AbortSignal.timeout(30_000),
    })
    const json = await readJson(response)
    if (!response.ok) {
      const detail = extractError(json)
      throw new HeyGenApiError(
        response.status,
        providerErrorMessage('دریافت آواتارهای HeyGen ناموفق بود', response.status, detail),
      )
    }
    const data = asRecord(json.data)
    const items = Array.isArray(data.items) ? data.items : []
    for (const entry of items) {
      const look = asRecord(entry)
      const status = typeof look.status === 'string' ? look.status : ''
      if (status && status !== 'completed') continue
      const id = typeof look.id === 'string' ? look.id : ''
      if (!id || seen.has(id)) continue
      seen.add(id)
      avatars.push({
        id,
        name: String(look.name || id),
        gender: typeof look.gender === 'string' ? look.gender : undefined,
        previewImageUrl:
          typeof look.preview_image_url === 'string' ? look.preview_image_url : undefined,
        premium: false,
      })
    }
    const nextToken = typeof data.next_token === 'string' ? data.next_token : ''
    if (!data.has_more || !nextToken) break
    token = nextToken
  }
  return avatars.slice(0, 300)
}

async function fetchHeyGenVoices(
  apiKey: string,
  query: { type: 'public' | 'private'; language?: string; limit?: number },
): Promise<HeyGenVoiceOption[]> {
  const params = new URLSearchParams({ type: query.type, limit: String(query.limit ?? 50) })
  if (query.language) params.set('language', query.language)
  const response = await fetch(baseUrl() + '/v3/models/audio/voices?' + params.toString(), {
    headers: apiHeaders(apiKey),
    signal: AbortSignal.timeout(30_000),
  })
  const json = await readJson(response)
  if (!response.ok) {
    const detail = extractError(json)
    throw new HeyGenApiError(
      response.status,
      providerErrorMessage('دریافت صداهای HeyGen ناموفق بود', response.status, detail),
    )
  }
  const data = asRecord(json.data)
  const items = Array.isArray(data.items) ? data.items : []
  const voices: HeyGenVoiceOption[] = []
  for (const entry of items) {
    const voice = asRecord(entry)
    const id = String(voice.voice_id || voice.id || '')
    if (!id) continue
    const status = typeof voice.status === 'string' ? voice.status.toUpperCase() : ''
    if (status && status !== 'ACTIVE') continue
    voices.push({
      id,
      name: String(voice.name || id),
      language:
        typeof voice.language === 'string' && voice.language
          ? voice.language
          : typeof voice.locale === 'string'
            ? voice.locale
            : undefined,
      gender: typeof voice.gender === 'string' ? voice.gender : undefined,
      previewUrl:
        typeof voice.preview_audio_url === 'string'
          ? voice.preview_audio_url
          : typeof voice.preview_url === 'string'
            ? voice.preview_url
            : undefined,
    })
  }
  return voices
}

function matchesLocaleLanguage(language: string | undefined, code: 'fa' | 'ar' | 'en'): boolean {
  const value = (language || '').toLowerCase().trim()
  if (!value) return false
  if (value === code || value.startsWith(code + '-') || value.startsWith(code + '_')) return true
  if (code === 'fa') return value.includes('persian') || value.includes('farsi')
  if (code === 'ar') return value.includes('arabic')
  return value.includes('english')
}

export async function listHeyGenVoices(apiKey: string): Promise<HeyGenVoiceOption[]> {
  const settled = await Promise.allSettled([
    fetchHeyGenVoices(apiKey, { type: 'public', language: 'fa', limit: 50 }),
    fetchHeyGenVoices(apiKey, { type: 'public', language: 'ar', limit: 50 }),
    fetchHeyGenVoices(apiKey, { type: 'public', language: 'en', limit: 50 }),
    fetchHeyGenVoices(apiKey, { type: 'private', limit: 50 }),
  ])
  const merged: HeyGenVoiceOption[] = []
  const seen = new Set<string>()
  let firstError: unknown = null
  for (const result of settled) {
    if (result.status === 'fulfilled') {
      for (const voice of result.value) {
        if (seen.has(voice.id)) continue
        seen.add(voice.id)
        merged.push(voice)
      }
    } else if (!firstError) {
      firstError = result.reason
    }
  }
  if (!merged.length && firstError) throw firstError
  return merged.slice(0, 300)
}

const voicePickCache = new Map<string, { promise: Promise<string | null>; expiresAt: number }>()

async function lookupHeyGenVoiceForLocale(apiKey: string, locale: string): Promise<string | null> {
  const language: 'fa' | 'ar' | 'en' = locale === 'en' ? 'en' : locale === 'ar' ? 'ar' : 'fa'
  try {
    const voices = await fetchHeyGenVoices(apiKey, { type: 'public', language, limit: 20 })
    if (voices.length) return voices[0].id
  } catch (error) {
    if (error instanceof HeyGenApiError && error.status === 402) throw error
    console.warn('[studio] HeyGen voice lookup by language failed:', error)
  }
  const fallback = await fetchHeyGenVoices(apiKey, { type: 'public', limit: 50 })
  const matched = fallback.find((voice) => matchesLocaleLanguage(voice.language, language))
  return (matched || fallback[0])?.id ?? null
}

export function pickHeyGenVoiceForLocale(apiKey: string, locale: string): Promise<string | null> {
  const language = locale === 'en' ? 'en' : locale === 'ar' ? 'ar' : 'fa'
  const cacheKey = apiKey + '|' + language
  const cached = voicePickCache.get(cacheKey)
  if (cached && cached.expiresAt > Date.now()) return cached.promise
  const promise = lookupHeyGenVoiceForLocale(apiKey, locale)
    .then((voiceId) => {
      if (!voiceId) voicePickCache.delete(cacheKey)
      return voiceId
    })
    .catch((error) => {
      voicePickCache.delete(cacheKey)
      throw error
    })
  voicePickCache.set(cacheKey, { promise, expiresAt: Date.now() + 10 * 60_000 })
  return promise
}

/**
 * Picks the voice engine/model for video text-to-speech from HeyGen's
 * capabilities endpoint. Returns null when capabilities are unavailable; the
 * caller then lets HeyGen choose the voice's saved engine.
 */
export async function resolveHeyGenEngineSettings(
  apiKey: string,
  locale: string,
): Promise<HeyGenEngineSettings | null> {
  try {
    const response = await fetch(baseUrl() + '/v3/videos/voice-capabilities', {
      headers: apiHeaders(apiKey),
      signal: AbortSignal.timeout(20_000),
    })
    if (!response.ok) {
      if (response.status === 402) {
        const json = await readJson(response)
        throw new HeyGenApiError(
          response.status,
          providerErrorMessage(
            'دریافت قابلیت‌های صدای HeyGen ناموفق بود',
            response.status,
            extractError(json),
          ),
        )
      }
      return null
    }
    const json = await readJson(response)
    const data = asRecord(json.data)
    const capabilities = Array.isArray(data.capabilities) ? data.capabilities.map(asRecord) : []
    const language: 'fa' | 'ar' | 'en' = locale === 'en' ? 'en' : locale === 'ar' ? 'ar' : 'fa'
    const rows = capabilities.filter((row) =>
      matchesLocaleLanguage(typeof row.language === 'string' ? row.language : '', language),
    )
    const ordered = [...rows.filter((row) => !row.locale), ...rows.filter((row) => row.locale)]
    for (const row of ordered) {
      const engines = Array.isArray(row.engines) ? row.engines.map(asRecord) : []
      const chosen = engines.find((engine) => engine.engine === 'heygen_voice') || engines[0]
      const engineType = chosen && typeof chosen.engine === 'string' ? chosen.engine : ''
      if (!engineType) continue
      const models =
        chosen && Array.isArray(chosen.models)
          ? chosen.models.filter((model): model is string => typeof model === 'string' && Boolean(model))
          : []
      const model = models.length
        ? models.includes('heygen-voice-1')
          ? 'heygen-voice-1'
          : models[0]
        : undefined
      return model ? { engine_type: engineType, model } : { engine_type: engineType }
    }
  } catch (error) {
    if (error instanceof HeyGenApiError && error.status === 402) throw error
    console.warn('[studio] HeyGen voice capability lookup failed:', error)
  }
  return null
}

/**
 * Converts text to speech with HeyGen's built-in voice engine and returns the
 * downloaded audio buffer. Returns null on failure so callers can continue
 * with another provider.
 */
export async function synthesizeHeyGenSpeech(input: {
  apiKey: string
  voiceId: string
  text: string
  language?: string
}): Promise<Buffer | null> {
  const text = cleanSpeechText(input.text)
  if (!text || !input.apiKey || !input.voiceId) return null
  const language =
    input.language === 'en' ? 'en' : input.language === 'ar' ? 'ar' : input.language === 'fa' ? 'fa' : undefined
  const body = {
    voice_id: input.voiceId,
    text: text.slice(0, 10000),
    ...(language ? { language } : {}),
    output_format: {
      encoding: 'mp3',
      sample_rate_hertz: 44100,
      bitrate_bps: 128000,
      num_channels: 1,
    },
  }
  const request = () =>
    fetch(baseUrl() + '/v3/models/audio/tts', {
      method: 'POST',
      headers: apiHeaders(input.apiKey),
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(90_000),
    })
  try {
    let response = await request()
    if (response.status === 429) {
      const retryAfter = Number(response.headers.get('retry-after'))
      const waitMs =
        Number.isFinite(retryAfter) && retryAfter > 0 ? Math.min(retryAfter * 1000, 8000) : 2000
      await sleep(waitMs)
      response = await request()
    }
    const json = await readJson(response)
    if (!response.ok) {
      const detail = extractError(json)
      if (response.status === 402) {
        throw new HeyGenApiError(
          response.status,
          providerErrorMessage('تولید صدای HeyGen ناموفق بود', response.status, detail),
        )
      }
      console.warn(
        '[studio] HeyGen TTS failed with HTTP ' + response.status + (detail ? ': ' + detail.slice(0, 300) : ''),
      )
      return null
    }
    const data = asRecord(json.data)
    const audioUrl = typeof data.audio_url === 'string' ? data.audio_url : ''
    if (!audioUrl) return null
    const download = await fetch(audioUrl, { signal: AbortSignal.timeout(60_000) })
    if (!download.ok) return null
    const buffer = Buffer.from(await download.arrayBuffer())
    return buffer.byteLength > 500 ? buffer : null
  } catch (error) {
    if (error instanceof HeyGenApiError && error.status === 402) throw error
    console.warn('[studio] HeyGen TTS request failed:', error)
    return null
  }
}

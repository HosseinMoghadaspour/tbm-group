import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { Payload } from 'payload'
import sharp from 'sharp'

import { generateText, isAiConfigured } from '@/lib/ai/provider'
import { getEffectiveOpenAiKey, getOpenAiBaseUrl } from '@/lib/ai/credentials'
import {
  PUBLISH_TARGETS,
  TARGET_FIELD_BY_TARGET,
  isPublishTarget,
} from '@/lib/marketing/targets'
import {
  buildStudioFilm,
  synthesizeOpenAiVoiceover,
  type BuiltFilm,
  type FilmScene,
} from '@/lib/studio/film'
import { synthesizeElevenLabsSpeech } from '@/lib/studio/providers/elevenlabs'
import {
  HeyGenApiError,
  createHeyGenVideo,
  downloadHeyGenVideo,
  pickHeyGenVoiceForLocale,
  resolveHeyGenEngineSettings,
  synthesizeHeyGenSpeech,
  waitForHeyGenVideo,
  type HeyGenEngineSettings,
} from '@/lib/studio/providers/heygen'
import {
  isElevenLabsConfigured,
  isHeyGenConfigured,
  loadVideoSettings,
  type EffectiveVideoSettings,
} from '@/lib/studio/videoSettings'

export const STUDIO_PREFIX = '[studio] '
export type StudioKind = 'article' | 'video'
type Locale = 'fa' | 'en' | 'ar'

export class StudioError extends Error {
  constructor(message: string, readonly statusCode = 502) {
    super(message)
    this.name = 'StudioError'
  }
}

const STUDIO_SYSTEM_PROMPT = `You are the content studio AI for TBM Industrial Group (tbmgroup.ir), an Iranian manufacturer of power electronics, voltage stabilizers, UPS/backup power, AVR parts, diesel generators, industrial electrical panels and solar solutions.

Non-negotiable rules:
- Never invent product models, prices, stock, delivery times, certifications, awards or engineering promises.
- Keep technical statements general and safe; for exact sizing or risky work, tell the reader to call TBM support.
- Always end articles and captions with a friendly invitation to call TBM support: 021 8870 0280 (Tehran) or 061 4232 9070 (Dezful).
- Write simple, clear, friendly Persian/English/Arabic for ordinary customers (not engineers only).
- Return ONLY valid JSON. No markdown, no code fences, no commentary.`

function extractJson(text: string): Record<string, unknown> {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/```$/, '').trim()
  const start = cleaned.indexOf('{')
  const end = cleaned.lastIndexOf('}')
  if (start === -1 || end <= start) throw new StudioError('پاسخ هوش مصنوعی قابل خواندن نبود. دوباره تلاش کنید.')
  try {
    return JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>
  } catch {
    throw new StudioError('پاسخ هوش مصنوعی معتبر نبود. دوباره تلاش کنید.')
  }
}

const asText = (value: unknown, max = 4000): string =>
  typeof value === 'string' ? value.trim().slice(0, max) : ''

const normalizeDestinations = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [...PUBLISH_TARGETS]
  const selected = value.filter(isPublishTarget)
  return Array.from(new Set(selected))
}

function normalizePrompt(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase()
}

export function promptHash(kind: StudioKind, prompt: string): string {
  return createHash('sha256').update(kind + ':' + normalizePrompt(prompt)).digest('hex').slice(0, 32)
}

function slugify(value: string): string {
  const normalized = value
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70)
  return normalized || 'tbm-guide'
}

const textNode = (text: string) => ({
  type: 'text',
  detail: 0,
  format: 0,
  mode: 'normal',
  style: '',
  text,
  version: 1,
})

function paragraph(text: string, direction: 'rtl' | 'ltr') {
  return {
    type: 'paragraph',
    children: [textNode(text)],
    direction,
    format: '',
    indent: 0,
    textFormat: 0,
    version: 1,
  }
}

function heading(text: string, direction: 'rtl' | 'ltr', tag: 'h2' | 'h3' = 'h2') {
  return {
    type: 'heading',
    children: [textNode(text)],
    direction,
    format: '',
    indent: 0,
    tag,
    version: 1,
  }
}

function buildLexicalContent(
  intro: string,
  sections: { heading: string; body: string }[],
  conclusion: string,
  locale: Locale,
) {
  const direction = locale === 'en' ? 'ltr' : 'rtl'
  const children: Record<string, unknown>[] = []
  if (intro) children.push(paragraph(intro, direction))
  for (const section of sections) {
    if (section.heading) children.push(heading(section.heading, direction))
    if (section.body) children.push(paragraph(section.body, direction))
  }
  if (conclusion) children.push(paragraph(conclusion, direction))
  if (!children.length) children.push(paragraph(' ', direction))
  return {
    root: {
      type: 'root',
      children,
      direction,
      format: '',
      indent: 0,
      version: 1,
    },
  }
}

async function generateImageBuffer(prompt: string, orientation: 'landscape' | 'portrait'): Promise<Buffer | null> {
  const apiKey = await getEffectiveOpenAiKey()
  if (!apiKey) return null
  try {
    const response = await fetch(getOpenAiBaseUrl() + '/images/generations', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.CONTENT_IMAGE_MODEL?.trim() || 'gpt-image-1',
        prompt:
          prompt +
          ' Professional industrial photography style matching a dark navy and gold brand. No text, no letters, no logo, no watermark.',
        size: orientation === 'portrait' ? '1024x1536' : '1536x1024',
        quality: 'medium',
        output_format: 'png',
        n: 1,
      }),
      signal: AbortSignal.timeout(120_000),
    })
    if (!response.ok) return null
    const json = (await response.json()) as { data?: { b64_json?: string; url?: string }[] }
    const entry = json.data?.[0]
    let original: Buffer | null = null
    if (entry?.b64_json) original = Buffer.from(entry.b64_json, 'base64')
    else if (entry?.url) {
      const download = await fetch(entry.url, { signal: AbortSignal.timeout(60_000) })
      if (download.ok) original = Buffer.from(await download.arrayBuffer())
    }
    if (!original || original.byteLength < 1000) return null
    const resized =
      orientation === 'portrait'
        ? sharp(original).rotate().resize({ width: 1080, height: 1920, fit: 'cover', position: 'attention' })
        : sharp(original).rotate().resize({ width: 1600, height: 900, fit: 'cover', position: 'attention' })
    return await resized.webp({ quality: 84, effort: 4 }).toBuffer()
  } catch {
    return null
  }
}

type SavedMedia = { id: string | number; url: string | null }

async function saveMediaDocFromBuffer(
  payload: Payload,
  buffer: Buffer,
  filename: string,
  alt: string,
  mimetype = 'image/webp',
): Promise<SavedMedia | null> {
  try {
    const media = (await payload.create({
      collection: 'media',
      data: { alt } as never,
      file: {
        data: buffer,
        mimetype,
        name: filename,
        size: buffer.length,
      },
      overrideAccess: true,
    })) as unknown as { id: string | number; url?: string | null }
    return {
      id: media.id,
      url: typeof media.url === 'string' && media.url ? media.url : null,
    }
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Studio media upload failed; continuing without file.' })
    return null
  }
}

async function saveMediaFromBuffer(
  payload: Payload,
  buffer: Buffer,
  filename: string,
  alt: string,
  mimetype = 'image/webp',
) {
  return (await saveMediaDocFromBuffer(payload, buffer, filename, alt, mimetype))?.id ?? null
}

function getPublicBaseUrl(): string | null {
  const isPublicHttps = (value: string) =>
    /^https:\/\//i.test(value) && !/^https:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(value)
  const explicit = process.env.VIDEO_PUBLIC_BASE_URL?.trim().replace(/\/+$/, '')
  if (explicit && isPublicHttps(explicit)) return explicit
  const candidates = [
    process.env.NEXT_PUBLIC_SERVER_URL?.trim(),
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL.trim().replace(/^https?:\/\//i, '')
      : '',
    process.env.VERCEL_URL ? 'https://' + process.env.VERCEL_URL.trim().replace(/^https?:\/\//i, '') : '',
  ]
  for (const candidate of candidates) {
    if (!candidate) continue
    const normalized = candidate.replace(/\/+$/, '')
    if (isPublicHttps(normalized)) return normalized
  }
  return null
}

function toPublicMediaUrl(url: string | null | undefined, baseUrl: string): string | null {
  if (!url) return null
  if (/^https:\/\//i.test(url)) return url
  if (/^http:\/\//i.test(url)) return null
  try {
    const resolved = new URL(url, baseUrl + '/')
    return resolved.protocol === 'https:' ? resolved.toString() : null
  } catch {
    return null
  }
}

async function readMediaBuffer(payload: Payload, id: unknown): Promise<Buffer | null> {
  if (typeof id !== 'number' && typeof id !== 'string') return null
  try {
    const media = (await payload.findByID({
      collection: 'media',
      id: id as string | number,
      depth: 0,
      overrideAccess: true,
      disableErrors: true,
    })) as { url?: string | null; filename?: string | null } | null
    if (!media) return null
    if (media.filename) {
      try {
        const local = await readFile(path.resolve(process.cwd(), 'public', 'media', media.filename))
        if (local.byteLength) return local
      } catch {
        // Media is stored remotely; fall through to its URL.
      }
    }
    if (media.url) {
      const absoluteUrl = /^https?:/i.test(media.url)
        ? media.url
        : new URL(media.url, process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').toString()
      const response = await fetch(absoluteUrl, { signal: AbortSignal.timeout(30_000) })
      if (response.ok) {
        const buffer = Buffer.from(await response.arrayBuffer())
        if (buffer.byteLength) return buffer
      }
    }
  } catch {
    // Cover image is optional for film rendering.
  }
  return null
}

type VoiceProvider = 'elevenlabs' | 'heygen' | 'openai'

type VideoFilmInput = {
  title: string
  hook: string
  cta: string
  scenes: FilmScene[]
  coverBuffer: Buffer | null
  locale: string
  hash: string
}

type RenderedVideoFilm = {
  film: BuiltFilm
  engine: 'heygen' | 'slideshow'
  voiceEngine: VoiceProvider | 'none'
  providerError: string | null
}

const normalizeLine = (value: string): string => value.replace(/\s+/g, ' ').trim()

async function synthesizeVoiceWithSettings(
  text: string,
  settings: EffectiveVideoSettings,
  locale: string,
): Promise<{ buffer: Buffer; provider: VoiceProvider } | null> {
  const cleaned = normalizeLine(text)
  if (!cleaned) return null
  if (isElevenLabsConfigured(settings)) {
    const eleven = await synthesizeElevenLabsSpeech({
      apiKey: settings.elevenlabsApiKey,
      voiceId: settings.elevenlabsVoiceId,
      modelId: settings.elevenlabsModelId,
      text: cleaned,
    })
    if (eleven) return { buffer: eleven, provider: 'elevenlabs' }
  }
  if (settings.heygenApiKey) {
    try {
      const voiceId = await resolveHeyGenVoiceId(settings, locale)
      const heygen = await synthesizeHeyGenSpeech({
        apiKey: settings.heygenApiKey,
        voiceId,
        text: cleaned,
        language: locale,
      })
      if (heygen) return { buffer: heygen, provider: 'heygen' }
    } catch (error) {
      if (isHeyGenCreditError(error)) throw error
      console.warn('[studio] HeyGen voiceover failed; trying OpenAI voice:', error)
    }
  }
  const openai = await synthesizeOpenAiVoiceover(cleaned)
  if (openai) return { buffer: openai, provider: 'openai' }
  return null
}

function buildVoiceoverScript(input: VideoFilmInput): string {
  const parts = input.scenes
    .map((scene) => normalizeLine(scene.voiceover || scene.onScreenText))
    .filter(Boolean)
  const hook = normalizeLine(input.hook)
  if (hook && !parts.some((part) => part.toLowerCase().includes(hook.toLowerCase()))) {
    parts.unshift(hook)
  }
  let script = parts.join(' ')
  const cta = normalizeLine(input.cta)
  if (cta && !script.toLowerCase().includes(cta.toLowerCase().slice(0, 24))) {
    script = script ? script + ' ' + cta : cta
  }
  return script.slice(0, 4500)
}

function errorText(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message.slice(0, 300) : fallback
}

function isHeyGenCreditError(error: unknown): error is HeyGenApiError {
  return error instanceof HeyGenApiError && error.status === 402
}


async function resolveHeyGenVoiceId(
  settings: EffectiveVideoSettings,
  locale: string,
): Promise<string> {
  if (settings.heygenVoiceId) return settings.heygenVoiceId
  const voiceId = await pickHeyGenVoiceForLocale(settings.heygenApiKey, locale)
  if (!voiceId) {
    throw new Error('حساب HeyGen صدای گوینده‌ای برنگرداند؛ در «تنظیمات ویدیو» یک شناسهٔ صدای HeyGen ثبت کنید.')
  }
  return voiceId
}

async function uploadHeyGenAudio(
  payload: Payload,
  input: VideoFilmInput,
  buffer: Buffer,
): Promise<{ audioDocId: string | number; audioUrl: string }> {
  const audioDoc = await saveMediaDocFromBuffer(
    payload,
    buffer,
    `studio-voice-${input.hash}.mp3`,
    input.title,
    'audio/mpeg',
  )
  const rawAudioUrl = audioDoc?.url || ''
  const baseUrl = getPublicBaseUrl()
  const audioUrl = /^https:\/\//i.test(rawAudioUrl)
    ? rawAudioUrl
    : baseUrl
      ? toPublicMediaUrl(rawAudioUrl, baseUrl)
      : null
  if (!audioDoc || !audioUrl) {
    if (audioDoc) {
      await payload
        .delete({ collection: 'media', id: audioDoc.id, overrideAccess: true })
        .catch(() => {})
    }
    throw new Error(
      'آدرس عمومی HTTPS فایل صدا برای HeyGen ساخته نشد. NEXT_PUBLIC_SERVER_URL یا VIDEO_PUBLIC_BASE_URL را تنظیم کنید.',
    )
  }
  return { audioDocId: audioDoc.id, audioUrl }
}

async function runHeyGenFilmAttempt(
  payload: Payload,
  input: VideoFilmInput,
  settings: EffectiveVideoSettings,
  voice:
    | { audioUrl: string; audioDocId: string | number }
    | { text: string; voiceId: string; engineSettings?: HeyGenEngineSettings | null },
  voiceEngine: VoiceProvider,
  deadline: number,
): Promise<{ film: BuiltFilm; voiceEngine: VoiceProvider; videoId: string }> {
  const audioDocId = 'audioDocId' in voice ? voice.audioDocId : null
  try {
    const videoId = await createHeyGenVideo({
      apiKey: settings.heygenApiKey,
      avatarId: settings.heygenAvatarId,
      voice:
        'audioUrl' in voice
          ? { type: 'audio', audioUrl: voice.audioUrl }
          : {
              type: 'text',
              text: voice.text,
              voiceId: voice.voiceId,
              engineSettings: voice.engineSettings,
            },
      title: input.title,
      backgroundColor: settings.heygenBackgroundColor,
    })
    const perAttemptTimeout = Number(process.env.HEYGEN_WAIT_TIMEOUT_MS) || 150_000
    const timeoutMs = Math.max(15_000, Math.min(perAttemptTimeout, deadline - Date.now()))
    const status = await waitForHeyGenVideo({
      apiKey: settings.heygenApiKey,
      videoId,
      timeoutMs,
      pollMs: Number(process.env.HEYGEN_POLL_INTERVAL_MS) || 4_000,
    })
    const videoBuffer = await downloadHeyGenVideo(status.videoUrl)
    const film = await buildStudioFilm({
      title: input.title,
      hook: input.hook,
      cta: input.cta,
      scenes: input.scenes,
      coverBuffer: input.coverBuffer,
      locale: input.locale,
      avatarVideo: { buffer: videoBuffer, duration: status.duration },
      generateSceneImage: async () => null,
      synthesizeVoice: async () => null,
    })
    return { film, voiceEngine, videoId }
  } catch (error) {
    if (audioDocId !== null) {
      await payload
        .delete({ collection: 'media', id: audioDocId, overrideAccess: true })
        .catch(() => {})
    }
    throw error
  }
}

async function buildHeyGenFilm(
  payload: Payload,
  input: VideoFilmInput,
  settings: EffectiveVideoSettings,
): Promise<{ film: BuiltFilm; voiceEngine: VoiceProvider; videoId: string } | null> {
  if (!isHeyGenConfigured(settings)) return null

  const script = buildVoiceoverScript(input)
  if (!script) throw new Error('متن گویندگی برای HeyGen خالی بود.')

  const failures: string[] = []
  const totalBudgetMs = Math.max(30_000, Number(process.env.HEYGEN_TOTAL_TIMEOUT_MS) || 240_000)
  const deadline = Date.now() + totalBudgetMs

  // 1) ElevenLabs voice is optional: use it only when configured and working.
  if (isElevenLabsConfigured(settings)) {
    try {
      const eleven = await synthesizeElevenLabsSpeech({
        apiKey: settings.elevenlabsApiKey,
        voiceId: settings.elevenlabsVoiceId,
        modelId: settings.elevenlabsModelId,
        text: script,
      })
      if (eleven) {
        const audio = await uploadHeyGenAudio(payload, input, eleven)
        return await runHeyGenFilmAttempt(
          payload,
          input,
          settings,
          { audioUrl: audio.audioUrl, audioDocId: audio.audioDocId },
          'elevenlabs',
          deadline,
        )
      }
      failures.push('ElevenLabs صدا تولید نکرد')
    } catch (error) {
      if (isHeyGenCreditError(error)) throw error
      failures.push(errorText(error, 'مسیر صدای ElevenLabs ناموفق بود'))
      payload.logger.warn({
        err: error,
        msg: 'Studio ElevenLabs voice failed; continuing with HeyGen built-in voice.',
      })
    }
  }

  // 2) HeyGen built-in voice: the whole video is produced by HeyGen alone
  //    (no ElevenLabs account, no external audio file, no public audio URL).
  try {
    const voiceId = await resolveHeyGenVoiceId(settings, input.locale)
    const engineSettings = await resolveHeyGenEngineSettings(settings.heygenApiKey, input.locale)
    return await runHeyGenFilmAttempt(
      payload,
      input,
      settings,
      { text: script, voiceId, engineSettings },
      'heygen',
      deadline,
    )
  } catch (error) {
    if (isHeyGenCreditError(error)) throw error
    failures.push(errorText(error, 'صدای داخلی HeyGen ناموفق بود'))
    payload.logger.warn({
      err: error,
      msg: 'Studio HeyGen built-in voice failed; trying OpenAI voice as a last resort.',
    })
  }

  // 3) OpenAI voice is an optional last resort for the HeyGen avatar video.
  const openai = await synthesizeOpenAiVoiceover(script)
  if (openai) {
    try {
      const audio = await uploadHeyGenAudio(payload, input, openai)
      return await runHeyGenFilmAttempt(
        payload,
        input,
        settings,
        { audioUrl: audio.audioUrl, audioDocId: audio.audioDocId },
        'openai',
        deadline,
      )
    } catch (error) {
      if (isHeyGenCreditError(error)) throw error
      failures.push(errorText(error, 'مسیر صدای OpenAI ناموفق بود'))
    }
  } else {
    failures.push('صدای OpenAI در دسترس نبود')
  }

  throw new Error(
    'ساخت ویدیوی HeyGen ممکن نشد' + (failures.length ? ': ' + failures.join(' | ').slice(0, 250) : '.'),
  )
}

async function renderVideoWithProviders(
  payload: Payload,
  input: VideoFilmInput,
  settings: EffectiveVideoSettings,
): Promise<RenderedVideoFilm> {
  let providerError: string | null = null
  let providerErrorStatus: number | null = null
  try {
    const heygen = await buildHeyGenFilm(payload, input, settings)
    if (heygen) {
      return {
        film: heygen.film,
        engine: 'heygen',
        voiceEngine: heygen.voiceEngine,
        providerError: null,
      }
    }
  } catch (error) {
    providerError = error instanceof Error ? error.message.slice(0, 300) : 'ساخت ویدیوی HeyGen ناموفق بود.'
    providerErrorStatus = error instanceof HeyGenApiError ? error.status : null
    payload.logger.error({ err: error, msg: 'Studio HeyGen film failed; falling back to slideshow.' })
  }

  const voiceState: { provider: VoiceProvider | null } = { provider: null }
  const synthesize = async (text: string) => {
    const result = await synthesizeVoiceWithSettings(text, settings, input.locale)
    if (!result) return null
    voiceState.provider = result.provider
    return result.buffer
  }

  let film: BuiltFilm
  try {
    film = await buildStudioFilm({
      title: input.title,
      hook: input.hook,
      cta: input.cta,
      scenes: input.scenes,
      coverBuffer: input.coverBuffer,
      locale: input.locale,
      generateSceneImage: (scenePrompt) => generateImageBuffer(scenePrompt, 'portrait'),
      synthesizeVoice: synthesize,
    })
  } catch (error) {
    if (providerErrorStatus === 402 && providerError) {
      throw new StudioError(
        providerError + '؛ ساخت خروجی اسلایدی جایگزین نیز ناموفق بود: ' + errorText(error, 'خطای نامشخص'),
        402,
      )
    }
    throw error
  }
  return {
    film,
    engine: 'slideshow',
    voiceEngine: voiceState.provider || 'none',
    providerError,
  }
}

async function askAi(
  system: string,
  prompt: string,
): Promise<{ raw: Record<string, unknown>; model: string }> {
  if (!(await isAiConfigured('chat'))) {
    throw new StudioError('کلید هوش مصنوعی ChatGPT (OpenAI) تنظیم نشده است.')
  }
  const { text, model } = await generateText({
    system,
    prompt,
    maxTokens: 4500,
    task: 'chat',
  })
  return { raw: extractJson(text), model }
}

type GenerationDoc = {
  id: string | number
  target?: string | null
  targetId?: string | null
  targetLabel?: string | null
  locale?: string | null
  instructions?: string | null
  generated?: Record<string, unknown> | null
  status?: string | null
  scheduledAt?: string | null
  appliedAt?: string | null
  error?: string | null
  createdAt?: string | null
}

async function listStudioDocs(payload: Payload): Promise<GenerationDoc[]> {
  const result = await payload.find({
    collection: 'ai-generations',
    where: { targetLabel: { like: STUDIO_PREFIX.trim() } },
    sort: '-createdAt',
    limit: 120,
    depth: 0,
    overrideAccess: true,
  })
  return (result.docs as unknown as GenerationDoc[]).filter((doc) =>
    typeof doc.targetLabel === 'string' && doc.targetLabel.startsWith(STUDIO_PREFIX),
  )
}

export async function listStudioItems(payload: Payload) {
  const docs = (await listStudioDocs(payload)).filter(
    (doc) => doc.status !== 'discarded' && doc.status !== 'failed',
  )
  const items = []
  for (const doc of docs) {
    const generated = (doc.generated || {}) as Record<string, unknown>
    const kind: StudioKind = generated.studioKind === 'video' ? 'video' : 'article'
    let postInfo: { status?: string | null; slug?: string | null } = {}
    let coverUrl: string | null = null
    let videoUrl: string | null = null
    let videoMimeType: string | null = null
    if (kind === 'article' && doc.targetId) {
      try {
        const post = await payload.findByID({
          collection: 'posts',
          id: doc.targetId,
          depth: 0,
          overrideAccess: true,
          disableErrors: true,
        })
        if (post) postInfo = { status: (post as { _status?: string })._status, slug: post.slug }
      } catch {
        // Draft post may have been removed; the studio item still shows its status.
      }
    }
    if (typeof generated.coverId === 'number' || typeof generated.coverId === 'string') {
      try {
        const media = (await payload.findByID({
          collection: 'media',
          id: generated.coverId as string | number,
          depth: 0,
          overrideAccess: true,
          disableErrors: true,
        })) as { url?: string | null; sizes?: Record<string, { url?: string | null }> } | null
        coverUrl = media?.sizes?.large?.url || media?.url || null
      } catch {
        coverUrl = null
      }
    }
    if (typeof generated.videoMediaId === 'number' || typeof generated.videoMediaId === 'string') {
      try {
        const media = (await payload.findByID({
          collection: 'media',
          id: generated.videoMediaId as string | number,
          depth: 0,
          overrideAccess: true,
          disableErrors: true,
        })) as { url?: string | null; mimeType?: string | null } | null
        videoUrl = media?.url || null
        videoMimeType = typeof media?.mimeType === 'string' ? media.mimeType : null
      } catch {
        videoUrl = null
        videoMimeType = null
      }
    }
    items.push({
      id: String(doc.id),
      kind,
      status: doc.status || 'pending',
      prompt: generated.prompt || doc.instructions || '',
      locale: doc.locale || 'fa',
      title: generated.title || doc.targetLabel?.replace(STUDIO_PREFIX, '') || 'بدون عنوان',
      data: generated,
      coverUrl,
      videoUrl,
      videoMimeType,
      videoDuration: typeof generated.videoDuration === 'number' ? generated.videoDuration : null,
      videoRecordId:
        typeof generated.videoRecordId === 'number' || typeof generated.videoRecordId === 'string'
          ? String(generated.videoRecordId)
          : null,
      postId: doc.targetId || null,
      postStatus: postInfo.status || null,
      postSlug: postInfo.slug || null,
      scheduledAt: doc.scheduledAt || null,
      appliedAt: doc.appliedAt || null,
      error: doc.error || null,
      createdAt: doc.createdAt || new Date().toISOString(),
    })
  }
  return items
}

export async function generateArticleItem(
  payload: Payload,
  input: { prompt: string; locale: Locale; userId?: string | number },
) {
  const prompt = input.prompt.trim()
  const hash = promptHash('article', prompt)
  const existing = (await listStudioDocs(payload)).find((doc) => {
    const generated = (doc.generated || {}) as Record<string, unknown>
    return generated.studioKind !== 'video' && generated.promptHash === hash && doc.status !== 'discarded'
  })
  if (existing) return { duplicate: true, item: (await listStudioItems(payload)).find((item) => item.id === String(existing.id)) }

  const recent = await payload.find({
    collection: 'posts',
    limit: 20,
    sort: '-createdAt',
    depth: 0,
    overrideAccess: true,
    locale: input.locale,
  })
  const recentTitles = (recent.docs as unknown as { title?: string }[])
    .map((post) => post.title)
    .filter(Boolean)
    .slice(0, 15)

  const localeLabel = input.locale === 'en' ? 'English' : input.locale === 'ar' ? 'Arabic' : 'Persian (Farsi)'
  const userPrompt = `Write a complete website article in ${localeLabel}.
Topic / instruction from the admin: ${prompt}

Existing recent article titles — do NOT repeat these topics or produce near-duplicates: ${recentTitles.join(' | ') || 'none'}

Return exactly this JSON shape:
{
  "title": "clear customer-friendly title",
  "slug": "english-short-slug-with-hyphens",
  "excerpt": "1-2 sentence summary",
  "metaTitle": "SEO title up to 70 chars",
  "metaDescription": "SEO description up to 160 chars",
  "introduction": "opening paragraph",
  "sections": [{"heading": "section heading", "body": "paragraph (100-180 words)"}],
  "conclusion": "closing paragraph inviting the reader to call TBM support",
  "coverPrompt": "English description of a fitting industrial cover photo"
}
Use 4 to 6 sections. Simple, practical language for customers.`

  const { raw, model: usedModel } = await askAi(STUDIO_SYSTEM_PROMPT, userPrompt)
  const title = asText(raw.title, 160) || prompt.slice(0, 80)
  const slugBase = slugify(asText(raw.slug, 90) || title)
  const sections = Array.isArray(raw.sections)
    ? (raw.sections as Record<string, unknown>[])
        .map((section) => ({
          heading: asText(section?.heading, 200),
          body: asText(section?.body, 4000),
        }))
        .filter((section) => section.heading || section.body)
    : []
  if (!sections.length) throw new StudioError('مقاله تولید شد اما بخش‌های آن خالی بود. دوباره تلاش کنید.')

  const coverBuffer = await generateImageBuffer(asText(raw.coverPrompt, 600) || title, 'landscape')
  const coverId = coverBuffer
    ? await saveMediaFromBuffer(payload, coverBuffer, `studio-article-${hash}.webp`, title)
    : null

  const existingSlugs = await payload.find({
    collection: 'posts',
    where: { slug: { equals: slugBase } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const slug = existingSlugs.docs.length ? slugBase + '-' + hash.slice(0, 6) : slugBase

  const content = buildLexicalContent(
    asText(raw.introduction, 2000),
    sections,
    asText(raw.conclusion, 2000),
    input.locale,
  )

  const post = await payload.create({
    collection: 'posts',
    locale: input.locale,
    depth: 0,
    overrideAccess: true,
    data: {
      title,
      slug,
      _status: 'draft',
      content,
      heroImage: coverId || null,
      meta: {
        title: asText(raw.metaTitle, 120) || title,
        description: asText(raw.metaDescription, 300) || asText(raw.excerpt, 300),
        image: coverId || null,
      },
    } as never,
  })

  const generated = {
    studio: true,
    studioKind: 'article',
    prompt,
    promptHash: hash,
    title,
    slug,
    excerpt: asText(raw.excerpt, 500),
    metaTitle: asText(raw.metaTitle, 120),
    metaDescription: asText(raw.metaDescription, 300),
    sections,
    coverId,
  }

  const doc = await payload.create({
    collection: 'ai-generations',
    overrideAccess: true,
    data: {
      target: 'posts',
      targetId: String(post.id),
      targetLabel: STUDIO_PREFIX + title,
      locale: input.locale,
      instructions: prompt,
      generated,
      status: 'pending',
      model: usedModel,
    } as never,
  })

  payload.logger.info({ docId: doc.id, postId: post.id, msg: 'Studio article draft generated.' })
  return { duplicate: false, item: (await listStudioItems(payload)).find((item) => item.id === String(doc.id)) }
}

export async function generateVideoItem(
  payload: Payload,
  input: { prompt: string; locale: Locale; destinations?: unknown },
) {
  const prompt = input.prompt.trim()
  const videoSettings = await loadVideoSettings(payload)
  const baseInstructions = videoSettings.baseInstructions
  const defaultCta = videoSettings.defaultCta
  const hash = promptHash('video', prompt + '\n\n' + baseInstructions + '\n' + defaultCta)
  const existing = (await listStudioDocs(payload)).find((doc) => {
    const generated = (doc.generated || {}) as Record<string, unknown>
    return generated.studioKind === 'video' && generated.promptHash === hash && doc.status !== 'discarded'
  })
  if (existing) return { duplicate: true, item: (await listStudioItems(payload)).find((item) => item.id === String(existing.id)) }

  const localeLabel = input.locale === 'en' ? 'English' : input.locale === 'ar' ? 'Arabic' : 'Persian (Farsi)'
  const userPrompt = `Create a short vertical Instagram video plan (9:16, about 30-45 seconds) in ${localeLabel}.
Topic from the admin (the only new input): ${prompt}

Standing base instructions for every TBM video (always follow these):
${baseInstructions}

Standing default call to action (use it in the final scene and caption unless the topic clearly needs a more specific one):
${defaultCta}

Return exactly this JSON shape:
{
  "title": "short internal title",
  "caption": "Instagram caption (2-4 short lines) ending with a clear invitation to call TBM support 021 8870 0280",
  "hashtags": ["#tag1", "#tag2"],
  "hook": "first 3-second attention line",
  "scenes": [{"duration": 6, "onScreenText": "short bold text on the video", "voiceover": "one simple sentence", "visualPrompt": "English description of the shot"}],
  "cta": "final call to action mentioning the phone number",
  "coverPrompt": "English description of a vertical poster image"
}
Use 5 to 7 scenes with simple, friendly wording.`

  const { raw, model: usedModel } = await askAi(STUDIO_SYSTEM_PROMPT, userPrompt)
  const title = asText(raw.title, 160) || prompt.slice(0, 80)
  const hook = asText(raw.hook, 400)
  const cta = asText(raw.cta, 600) || defaultCta
  const scenes = Array.isArray(raw.scenes)
    ? (raw.scenes as Record<string, unknown>[]).map((scene) => ({
        duration: Number(scene?.duration) || 5,
        onScreenText: asText(scene?.onScreenText, 200),
        voiceover: asText(scene?.voiceover, 400),
        visualPrompt: asText(scene?.visualPrompt, 600),
      }))
    : []
  const hashtags = Array.isArray(raw.hashtags)
    ? (raw.hashtags as unknown[]).map((tag) => asText(tag, 60)).filter(Boolean)
    : []

  const coverBuffer = await generateImageBuffer(asText(raw.coverPrompt, 600) || title, 'portrait')
  const coverId = coverBuffer
    ? await saveMediaFromBuffer(payload, coverBuffer, `studio-video-${hash}.webp`, title)
    : null

  let videoMediaId: string | number | null = null
  let videoDuration = scenes.reduce((sum, scene) => sum + (Number(scene.duration) || 5), 0)
  let videoError: string | null = null
  let videoHasVoiceover = false
  let videoEngine: string | null = null
  let videoVoiceEngine: string | null = null
  let videoProviderError: string | null = null
  try {
    const rendered = await renderVideoWithProviders(
      payload,
      {
        title,
        hook,
        cta,
        scenes: scenes as FilmScene[],
        coverBuffer,
        locale: input.locale,
        hash,
      },
      videoSettings,
    )
    videoEngine = rendered.engine
    videoVoiceEngine = rendered.voiceEngine
    videoProviderError = rendered.providerError
    const film = rendered.film
    videoDuration = film.duration
    videoHasVoiceover = film.hasAudio
    const savedVideoId = await saveMediaFromBuffer(
      payload,
      film.buffer,
      `studio-video-${hash}.mp4`,
      title,
      'video/mp4',
    )
    if (savedVideoId) {
      videoMediaId = savedVideoId
    } else {
      videoError = 'ذخیره فایل فیلم ناموفق بود؛ دوباره تلاش کنید.'
    }
  } catch (error) {
    videoError = error instanceof Error ? error.message.slice(0, 300) : 'ساخت فیلم ناموفق بود.'
    payload.logger.error({ err: error, msg: 'Studio video film build failed.' })
  }

  const generated = {
    studio: true,
    studioKind: 'video',
    prompt,
    promptHash: hash,
    title,
    caption: asText(raw.caption, 2000),
    hashtags,
    hook,
    scenes,
    cta,
    coverId,
    videoMediaId,
    videoDuration,
    videoVoiceover: videoHasVoiceover,
    videoEngine,
    videoVoiceEngine,
    videoProviderError,
    videoError,
    destinations: normalizeDestinations(input.destinations),
    published: false,
  }

  const doc = await payload.create({
    collection: 'ai-generations',
    overrideAccess: true,
    data: {
      target: 'videos',
      targetLabel: STUDIO_PREFIX + title,
      locale: input.locale,
      instructions: prompt,
      generated,
      status: 'pending',
      model: usedModel,
    } as never,
  })

  return { duplicate: false, item: (await listStudioItems(payload)).find((item) => item.id === String(doc.id)) }
}

function generatedScenes(value: unknown): FilmScene[] {
  if (!Array.isArray(value)) return []
  return (value as Record<string, unknown>[])
    .map((scene) => ({
      duration: Number(scene?.duration) || 5,
      onScreenText: asText(scene?.onScreenText, 300),
      voiceover: asText(scene?.voiceover, 600),
      visualPrompt: asText(scene?.visualPrompt, 800),
    }))
    .filter((scene) => scene.onScreenText || scene.voiceover || scene.visualPrompt)
}

async function ensureStudioFilm(
  payload: Payload,
  doc: GenerationDoc,
  generated: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  if (generated.videoMediaId) return generated
  const title = asText(generated.title, 160) || 'فیلم TBM'
  const coverBuffer = await readMediaBuffer(payload, generated.coverId)
  try {
    const settings = await loadVideoSettings(payload)
    const rendered = await renderVideoWithProviders(
      payload,
      {
        title,
        hook: asText(generated.hook, 400),
        cta: asText(generated.cta, 600) || settings.defaultCta,
        scenes: generatedScenes(generated.scenes),
        coverBuffer,
        locale: doc.locale || 'fa',
        hash: asText(generated.promptHash, 40) || String(doc.id),
      },
      settings,
    )
    const film = rendered.film
    const videoMediaId = await saveMediaFromBuffer(
      payload,
      film.buffer,
      `studio-video-${asText(generated.promptHash, 40) || doc.id}.mp4`,
      title,
      'video/mp4',
    )
    if (!videoMediaId) throw new StudioError('ذخیره فایل فیلم ناموفق بود.')
    const next = {
      ...generated,
      videoMediaId,
      videoDuration: film.duration,
      videoVoiceover: film.hasAudio,
      videoEngine: rendered.engine,
      videoVoiceEngine: rendered.voiceEngine,
      videoProviderError: rendered.providerError,
      videoError: null,
      filmBuiltAt: new Date().toISOString(),
    }
    await payload
      .update({
        collection: 'ai-generations',
        id: doc.id,
        overrideAccess: true,
        data: { generated: next, error: null } as never,
      })
      .catch(() => {})
    return next
  } catch (error) {
    if (error instanceof StudioError) throw error
    const message = error instanceof Error ? error.message.slice(0, 300) : 'ساخت فیلم ناموفق بود.'
    throw new StudioError('ساخت فیلم ممکن نشد: ' + message)
  }
}

async function uniqueVideoSlug(payload: Payload, title: string, hash: string): Promise<string> {
  const base = slugify(title)
  let candidate = base === 'tbm-guide' ? `studio-video-${hash.slice(0, 8) || Date.now().toString(36)}` : base
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const found = await payload.find({
      collection: 'videos',
      where: { slug: { equals: candidate } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    if (!found.docs.length) return candidate
    candidate = `${base === 'tbm-guide' ? 'studio-video' : base}-${hash.slice(0, 4 + attempt * 2) || Date.now().toString(36)}`
  }
  return `${base}-${Date.now().toString(36)}`
}

async function ensureStudioVideoRecord(
  payload: Payload,
  doc: GenerationDoc,
  generated: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  if (generated.videoRecordId) return generated
  if (!generated.videoMediaId) return generated
  const title = asText(generated.title, 160) || 'فیلم TBM'
  const hash = asText(generated.promptHash, 40) || String(doc.id)
  const slug = await uniqueVideoSlug(payload, title, hash)
  const hashtags = Array.isArray(generated.hashtags)
    ? (generated.hashtags as unknown[]).map((tag) => asText(tag, 60)).filter(Boolean)
    : []
  const caption = [asText(generated.caption, 2000), hashtags.join(' ')].filter(Boolean).join('\n\n').slice(0, 2200)
  const destinations = normalizeDestinations(generated.destinations)
  const has = (target: string) => destinations.includes(target)
  const scenes = generatedScenes(generated.scenes)
  const sceneDuration = scenes.reduce((sum, scene) => sum + (Number(scene.duration) || 5), 0)
  const duration = Math.max(
    3,
    Math.round(
      typeof generated.videoDuration === 'number' && generated.videoDuration > 0
        ? generated.videoDuration
        : sceneDuration || 15,
    ),
  )
  const isUpload = generated.source === 'upload'
  const aspectRatio =
    typeof generated.aspectRatio === 'string' &&
    ['9:16', '16:9', '1:1', '4:5'].includes(generated.aspectRatio)
      ? generated.aspectRatio
      : '9:16'
  const record = await payload.create({
    collection: 'videos',
    overrideAccess: true,
    data: {
      title,
      slug,
      description: (asText(generated.hook, 400) || caption || title).slice(0, 500),
      video: generated.videoMediaId,
      poster: generated.coverId || null,
      duration,
      aspectRatio,
      locale: doc.locale === 'en' || doc.locale === 'ar' ? doc.locale : 'fa',
      featured: false,
      publishedAt: new Date().toISOString(),
      _status: 'published',
      aiGenerated: !isUpload,
      aiTool: isUpload ? null : 'TBM Content Studio AI',
      instagramCaption: caption,
      postEnabled: has('instagram-post'),
      storyEnabled: has('instagram-story'),
      destinationEitaa: has('eitaa'),
      destinationTelegram: has('telegram'),
      destinationTelegramStory: has('telegram-story'),
      destinationBale: has('bale'),
      destinationWhatsapp: has('whatsapp'),
      destinationRubika: has('rubika'),
    } as never,
  })
  return {
    ...generated,
    videoRecordId: record.id,
    videoSlug: slug,
  }
}

export async function renderStudioVideo(payload: Payload, id: string) {
  const doc = (await payload.findByID({
    collection: 'ai-generations',
    id,
    depth: 0,
    overrideAccess: true,
  })) as unknown as GenerationDoc
  if (!doc) throw new StudioError('مورد موردنظر پیدا نشد.')
  const generated = (doc.generated || {}) as Record<string, unknown>
  if (generated.studioKind !== 'video') {
    throw new StudioError('ساخت فیلم فقط برای ویدیو مجاز است.')
  }
  let next = await ensureStudioFilm(payload, doc, generated)
  if (doc.status === 'applied') {
    next = await ensureStudioVideoRecord(payload, doc, next)
  }
  await payload.update({
    collection: 'ai-generations',
    id: doc.id,
    overrideAccess: true,
    data: { generated: next, error: null } as never,
  })
  return {
    ok: true,
    item: (await listStudioItems(payload)).find((item) => item.id === String(doc.id)) || null,
  }
}

async function publishArticlePost(payload: Payload, doc: GenerationDoc) {
  if (!doc.targetId) throw new StudioError('مقاله مرتبط پیدا نشد.')
  await payload.update({
    collection: 'posts',
    id: doc.targetId,
    depth: 0,
    overrideAccess: true,
    data: { _status: 'published', publishedAt: new Date().toISOString() } as never,
  })
}

export async function approveStudioItem(
  payload: Payload,
  input: { id: string; scheduledAt?: string | null },
) {
  const doc = (await payload.findByID({
    collection: 'ai-generations',
    id: input.id,
    depth: 0,
    overrideAccess: true,
  })) as unknown as GenerationDoc
  if (!doc) throw new StudioError('مورد موردنظر پیدا نشد.')
  const generated = (doc.generated || {}) as Record<string, unknown>
  if (generated.studioKind === 'video') {
    if (doc.status === 'applied') return { ok: true }
    const now = new Date().toISOString()
    let next = await ensureStudioFilm(payload, doc, generated)
    const future = Boolean(input.scheduledAt && new Date(input.scheduledAt).getTime() > Date.now())
    if (future) {
      await payload.update({
        collection: 'ai-generations',
        id: doc.id,
        overrideAccess: true,
        data: {
          status: 'scheduled',
          scheduledAt: input.scheduledAt,
          generated: { ...next, scheduleAt: input.scheduledAt },
        } as never,
      })
      return { ok: true, scheduled: true }
    }
    next = await ensureStudioVideoRecord(payload, doc, next)
    await payload.update({
      collection: 'ai-generations',
      id: doc.id,
      overrideAccess: true,
      data: {
        status: 'applied',
        appliedAt: now,
        error: null,
        generated: { ...next, approvedAt: now, scheduleAt: null },
      } as never,
    })
    return { ok: true, videoRecordId: next.videoRecordId || null }
  }

  if (doc.status === 'applied') return { ok: true }
  const future = input.scheduledAt && new Date(input.scheduledAt).getTime() > Date.now() + 60_000
  if (future) {
    await payload.update({
      collection: 'ai-generations',
      id: doc.id,
      overrideAccess: true,
      data: { status: 'scheduled', scheduledAt: input.scheduledAt } as never,
    })
    return { ok: true, scheduled: true }
  }
  await publishArticlePost(payload, doc)
  await payload.update({
    collection: 'ai-generations',
    id: doc.id,
    overrideAccess: true,
    data: { status: 'applied', appliedAt: new Date().toISOString() } as never,
  })
  return { ok: true }
}

export async function updateStudioItemTargets(
  payload: Payload,
  input: { id: string; destinations: unknown },
) {
  const doc = (await payload.findByID({
    collection: 'ai-generations',
    id: input.id,
    depth: 0,
    overrideAccess: true,
  })) as unknown as GenerationDoc
  if (!doc) throw new StudioError('مورد موردنظر پیدا نشد.')
  const generated = (doc.generated || {}) as Record<string, unknown>
  if (generated.studioKind !== 'video') {
    throw new StudioError('انتخاب مقصد فقط برای ویدیو مجاز است.')
  }
  const destinations = normalizeDestinations(input.destinations)
  await payload.update({
    collection: 'ai-generations',
    id: doc.id,
    overrideAccess: true,
    data: { generated: { ...generated, destinations } } as never,
  })
  // Keep the published video record's destination checkboxes in sync so
  // publishing to a newly ticked destination is allowed immediately.
  const videoRecordId = generated.videoRecordId
  if (
    doc.status === 'applied' &&
    (typeof videoRecordId === 'string' || typeof videoRecordId === 'number')
  ) {
    const video = await payload
      .findByID({
        collection: 'videos',
        id: videoRecordId,
        depth: 0,
        overrideAccess: true,
        disableErrors: true,
      })
      .catch(() => null)
    if (video) {
      const targetFields: Record<string, boolean> = {}
      for (const target of PUBLISH_TARGETS) {
        targetFields[TARGET_FIELD_BY_TARGET[target]] = destinations.includes(target)
      }
      await payload.update({
        collection: 'videos',
        id: videoRecordId,
        overrideAccess: true,
        data: targetFields as never,
      })
    }
  }
  return { ok: true, destinations }
}

export async function createUploadedVideoItem(
  payload: Payload,
  input: {
    title: string
    caption?: string
    mediaId?: string | number | null
    duration?: number
    aspectRatio?: string
    destinations?: unknown
    locale?: string
  },
) {
  const title = asText(input.title, 160)
  if (!title) throw new StudioError('عنوان را وارد کنید.')
  const caption = asText(input.caption, 2000)
  if (
    input.mediaId === undefined ||
    input.mediaId === null ||
    String(input.mediaId).trim() === ''
  ) {
    throw new StudioError('فایل ویدیو یا عکس آپلود نشده است.')
  }
  const media = (await payload
    .findByID({
      collection: 'media',
      id: input.mediaId,
      depth: 0,
      overrideAccess: true,
      disableErrors: true,
    })
    .catch(() => null)) as { id: string | number; mimeType?: string | null } | null
  if (!media) throw new StudioError('فایل آپلودشده پیدا نشد.')
  const mimeType = typeof media.mimeType === 'string' ? media.mimeType : ''
  const mediaKind = mimeType.startsWith('image/')
    ? 'image'
    : mimeType.startsWith('video/')
      ? 'video'
      : null
  if (!mediaKind) {
    throw new StudioError('فایل انتخاب‌شده باید ویدیو یا عکس باشد.')
  }
  const duration = mediaKind === 'video' ? Math.round(Number(input.duration) || 0) : 0
  if (mediaKind === 'video') {
    if (!Number.isFinite(duration) || duration < 1) {
      throw new StudioError('مدت‌زمان ویدیو مشخص نشد؛ فایل دیگری انتخاب کنید.')
    }
    if (duration > 600) {
      throw new StudioError('مدت‌زمان ویدیو باید حداکثر ۱۰ دقیقه (۶۰۰ ثانیه) باشد.')
    }
  }
  const aspectRatio =
    typeof input.aspectRatio === 'string' && ['9:16', '16:9', '1:1', '4:5'].includes(input.aspectRatio)
      ? input.aspectRatio
      : '9:16'
  const destinations = normalizeDestinations(input.destinations)
  const locale = input.locale === 'en' || input.locale === 'ar' ? input.locale : 'fa'
  const generated = {
    studio: true,
    studioKind: 'video',
    source: 'upload',
    prompt: title,
    title,
    caption,
    hashtags: [],
    hook: '',
    scenes: [],
    cta: '',
    coverId: null,
    videoMediaId: media.id,
    mediaKind,
    videoDuration: duration,
    videoVoiceover: false,
    videoEngine: 'upload',
    videoVoiceEngine: null,
    videoProviderError: null,
    videoError: null,
    destinations,
    published: false,
    aspectRatio,
    uploadedAt: new Date().toISOString(),
  }
  const doc = await payload.create({
    collection: 'ai-generations',
    overrideAccess: true,
    data: {
      target: 'videos',
      targetLabel: STUDIO_PREFIX + title,
      locale,
      instructions: title,
      generated,
      status: 'pending',
    } as never,
  })
  try {
    await approveStudioItem(payload, { id: String(doc.id) })
  } catch (error) {
    await payload
      .delete({ collection: 'ai-generations', id: doc.id, overrideAccess: true })
      .catch(() => {})
    throw error
  }
  return {
    ok: true,
    item: (await listStudioItems(payload)).find((entry) => entry.id === String(doc.id)) || null,
  }
}

export async function rejectStudioItem(payload: Payload, id: string) {
  const doc = (await payload.findByID({
    collection: 'ai-generations',
    id,
    depth: 0,
    overrideAccess: true,
  })) as unknown as GenerationDoc
  if (!doc) throw new StudioError('مورد موردنظر پیدا نشد.')
  const generated = (doc.generated || {}) as Record<string, unknown>
  if (generated.studioKind !== 'video' && doc.targetId) {
    try {
      const post = (await payload.findByID({
        collection: 'posts',
        id: doc.targetId,
        depth: 0,
        overrideAccess: true,
        disableErrors: true,
      })) as { _status?: string } | null
      if (post && post._status !== 'published') {
        await payload.delete({ collection: 'posts', id: doc.targetId, overrideAccess: true })
      }
    } catch {
      // Ignore missing draft post.
    }
  }
  await payload.update({
    collection: 'ai-generations',
    id,
    overrideAccess: true,
    data: { status: 'discarded' } as never,
  })
  return { ok: true }
}

async function deleteMediaIfExists(payload: Payload, id: unknown) {
  if (typeof id !== 'number' && typeof id !== 'string') return
  try {
    await payload.delete({ collection: 'media', id, overrideAccess: true })
  } catch {
    // Media may already be deleted.
  }
}

export async function deleteStudioItem(payload: Payload, id: string) {
  const doc = (await payload.findByID({
    collection: 'ai-generations',
    id,
    depth: 0,
    overrideAccess: true,
    disableErrors: true,
  })) as unknown as GenerationDoc | null
  if (!doc) throw new StudioError('مورد موردنظر پیدا نشد.')
  if (typeof doc.targetLabel !== 'string' || !doc.targetLabel.startsWith(STUDIO_PREFIX)) {
    throw new StudioError('حذف فقط برای موارد استودیو محتوا مجاز است.')
  }
  if (doc.status !== 'applied') {
    throw new StudioError('فقط موارد تاییدشده و منتشرشده قابل حذف هستند.')
  }
  const generated = (doc.generated || {}) as Record<string, unknown>
  if (generated.studioKind === 'video') {
    if (typeof generated.videoRecordId === 'string' || typeof generated.videoRecordId === 'number') {
      const video = await payload
        .findByID({
          collection: 'videos',
          id: generated.videoRecordId,
          depth: 0,
          overrideAccess: true,
          disableErrors: true,
        })
        .catch(() => null)
      if (video) {
        try {
          await payload.delete({
            collection: 'videos',
            id: generated.videoRecordId,
            overrideAccess: true,
          })
        } catch {
          throw new StudioError('حذف ویدیوی منتشرشده ممکن نشد؛ دوباره تلاش کنید.')
        }
      }
    }
    await deleteMediaIfExists(payload, generated.videoMediaId)
    await deleteMediaIfExists(payload, generated.coverId)
  } else {
    if (doc.targetId) {
      const post = await payload
        .findByID({
          collection: 'posts',
          id: doc.targetId,
          depth: 0,
          overrideAccess: true,
          disableErrors: true,
        })
        .catch(() => null)
      if (post) {
        try {
          await payload.delete({ collection: 'posts', id: doc.targetId, overrideAccess: true })
        } catch {
          throw new StudioError('حذف مقالهٔ منتشرشده ممکن نشد؛ دوباره تلاش کنید.')
        }
      }
    }
    await deleteMediaIfExists(payload, generated.coverId)
  }
  await payload.delete({ collection: 'ai-generations', id: doc.id, overrideAccess: true })
  return { ok: true }
}

export async function publishDueStudioItems(payload: Payload) {
  const now = new Date().toISOString()
  const due = await payload.find({
    collection: 'ai-generations',
    where: {
      and: [
        { status: { equals: 'scheduled' } },
        { scheduledAt: { less_than_equal: now } },
        { targetLabel: { like: STUDIO_PREFIX.trim() } },
      ],
    },
    limit: 20,
    depth: 0,
    overrideAccess: true,
  })
  let published = 0
  for (const raw of due.docs as unknown as GenerationDoc[]) {
    const generated = (raw.generated || {}) as Record<string, unknown>
    try {
      if (generated.studioKind === 'video') {
        let next = await ensureStudioFilm(payload, raw, generated)
        next = await ensureStudioVideoRecord(payload, raw, next)
        await payload.update({
          collection: 'ai-generations',
          id: raw.id,
          overrideAccess: true,
          data: { status: 'applied', appliedAt: now, error: null, generated: next } as never,
        })
      } else {
        await publishArticlePost(payload, raw)
        await payload.update({
          collection: 'ai-generations',
          id: raw.id,
          overrideAccess: true,
          data: { status: 'applied', appliedAt: now } as never,
        })
      }
      published += 1
    } catch (error) {
      await payload
        .update({
          collection: 'ai-generations',
          id: raw.id,
          overrideAccess: true,
          data: { error: error instanceof Error ? error.message.slice(0, 500) : 'Publish failed.' } as never,
        })
        .catch(() => {})
    }
  }
  return { published }
}

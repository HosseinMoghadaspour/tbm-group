import { spawn } from 'node:child_process'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import sharp from 'sharp'

import { checkPublicMediaUrl } from './instagram'

export type ChannelId =
  | 'whatsapp'
  | 'rubika'
  | 'bale'
  | 'eitaa'
  | 'telegram'
  | 'telegram-story'

export const CHANNEL_IDS: ChannelId[] = [
  'rubika',
  'bale',
  'eitaa',
  'telegram',
  'telegram-story',
  'whatsapp',
]

export const isChannelId = (value: unknown): value is ChannelId =>
  typeof value === 'string' && (CHANNEL_IDS as string[]).includes(value)

/** Comma-separated chat/channel ids allow sending a single video to several destinations. */
const splitIds = (value: string): string[] =>
  value
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)

const normalizeTelegramChatId = (value: string): string => {
  const trimmed = value.trim()
  if (/^-?\d+$/.test(trimmed) || trimmed.startsWith('@')) return trimmed
  const link = trimmed.match(/^(?:https?:\/\/)?(?:t\.me|telegram\.me)\/([A-Za-z0-9_]+)\/?$/i)
  if (link) return '@' + link[1]
  return '@' + trimmed
}

export type ChannelMediaKind = 'video' | 'image'

export type ChannelMedia = {
  url: string
  kind: ChannelMediaKind
  caption?: string | null
  filename?: string | null
  mimeType?: string | null
  duration?: number | null
}

export type ChannelPublishResult =
  | { published: true; messageId?: string }
  | { published: false; reason: string }

const env = (key: string) => process.env[key]?.trim() || ''

export const channelEnv = {
  rubika: () => ({ token: env('RUBIKA_BOT_TOKEN'), chatId: env('RUBIKA_CHANNEL_ID') }),
  bale: () => ({ token: env('BALE_BOT_TOKEN'), chatId: env('BALE_CHANNEL_ID') }),
  eitaa: () => ({ token: env('EITAA_API_TOKEN'), chatId: env('EITAA_CHANNEL_ID') }),
  telegram: () => ({
    token: env('TELEGRAM_BOT_TOKEN'),
    chatId: env('TELEGRAM_CHANNEL_ID') || env('TELEGRAM_CHAT_ID'),
  }),
  'telegram-story': () => {
    const rawPeriod = Number(env('TELEGRAM_STORY_ACTIVE_PERIOD') || 86400)
    const activePeriod = [21600, 43200, 86400, 172800].includes(rawPeriod) ? rawPeriod : 86400
    return {
      token: env('TELEGRAM_BOT_TOKEN'),
      businessConnectionId:
        env('TELEGRAM_BUSINESS_CONNECTION_ID') ||
        env('TELEGRAM_STORY_BUSINESS_CONNECTION_ID'),
      activePeriod,
    }
  },
  whatsapp: () => ({
    token: env('WHATSAPP_ACCESS_TOKEN'),
    phoneNumberId: env('WHATSAPP_PHONE_NUMBER_ID'),
    recipients: env('WHATSAPP_RECIPIENTS')
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean),
  }),
}

export function channelConfigured(id: ChannelId): boolean {
  if (id === 'rubika') {
    const { token, chatId } = channelEnv.rubika()
    return Boolean(token && chatId)
  }
  if (id === 'bale') {
    const { token, chatId } = channelEnv.bale()
    return Boolean(token && chatId)
  }
  if (id === 'eitaa') {
    const { token, chatId } = channelEnv.eitaa()
    return Boolean(token && chatId)
  }
  if (id === 'telegram') {
    const { token, chatId } = channelEnv.telegram()
    return Boolean(token && chatId)
  }
  if (id === 'telegram-story') {
    const { token, businessConnectionId } = channelEnv['telegram-story']()
    return Boolean(token && businessConnectionId)
  }
  const { token, phoneNumberId, recipients } = channelEnv.whatsapp()
  return Boolean(token && phoneNumberId && recipients.length > 0)
}

export function channelsConfigured(): Record<ChannelId, boolean> {
  return {
    rubika: channelConfigured('rubika'),
    bale: channelConfigured('bale'),
    eitaa: channelConfigured('eitaa'),
    telegram: channelConfigured('telegram'),
    'telegram-story': channelConfigured('telegram-story'),
    whatsapp: channelConfigured('whatsapp'),
  }
}

const jsonSafe = async (response: Response): Promise<Record<string, unknown>> => {
  const body = await response.json().catch(() => ({}))
  return body && typeof body === 'object' ? (body as Record<string, unknown>) : {}
}

const pickMessageId = (body: Record<string, unknown>): string | undefined => {
  const candidates = [
    body.message_id,
    body.messageId,
    (body.result as Record<string, unknown> | undefined)?.message_id,
    (body.result as Record<string, unknown> | undefined)?.messageId,
    (body.data as Record<string, unknown> | undefined)?.message_id,
    (body.data as Record<string, unknown> | undefined)?.messageId,
  ]
  const found = candidates.find((value) => typeof value === 'string' || typeof value === 'number')
  return found === undefined ? undefined : String(found)
}

const pickError = (body: Record<string, unknown>, fallback: string): string => {
  const candidates = [
    body.description,
    body.error,
    body.message,
    body.status_det,
    body.status,
    (body.result as Record<string, unknown> | undefined)?.message,
  ]
  const found = candidates.find((value) => typeof value === 'string' && value.trim())
  return typeof found === 'string' ? found : fallback
}

const MAX_IMAGE_DOWNLOAD_BYTES = 20 * 1024 * 1024
const MAX_VIDEO_DOWNLOAD_BYTES = 100 * 1024 * 1024
const MEDIA_REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308])

// Keep in sync with the Media collection staticDir. Local channels read the
// uploaded file directly from disk, so they do not need a public HTTPS URL.
const LOCAL_MEDIA_STATIC_DIR = path.resolve(process.cwd(), 'public/media')
const LOCAL_MEDIA_URL_PREFIXES = ['/api/media/file/', '/media/']
const LOOPBACK_HOSTNAMES = new Set(['localhost', '127.0.0.1', '::1', '[::1]'])
const MIME_TYPE_BY_EXTENSION: Record<string, string> = {
  gif: 'image/gif',
  jpeg: 'image/jpeg',
  jpg: 'image/jpeg',
  m4v: 'video/mp4',
  mov: 'video/quicktime',
  mp4: 'video/mp4',
  png: 'image/png',
  webm: 'video/webm',
  webp: 'image/webp',
}

/** WhatsApp sends a public link rather than uploading the file bytes. */
export const channelUploadsMediaFile = (id: ChannelId): boolean => id !== 'whatsapp'

function localServerConfigured(): boolean {
  const serverUrl = process.env.NEXT_PUBLIC_SERVER_URL?.trim() || 'https://tbmgroup.ir'
  try {
    const parsed = new URL(serverUrl)
    return LOOPBACK_HOSTNAMES.has(parsed.hostname.toLowerCase().replace(/\.$/, ''))
  } catch {
    return false
  }
}

function resolveLocalMediaFile(value?: string | null): { filePath: string; filename: string } | null {
  if (!localServerConfigured()) return null

  const raw = value?.trim()
  if (!raw) return null

  let parsed: URL
  try {
    parsed = raw.startsWith('/') ? new URL(raw, 'http://localhost') : new URL(raw)
  } catch {
    return null
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null

  const hostname = parsed.hostname.toLowerCase().replace(/\.$/, '')
  if (!LOOPBACK_HOSTNAMES.has(hostname)) return null

  let pathname: string
  try {
    pathname = decodeURIComponent(parsed.pathname)
  } catch {
    return null
  }

  const prefix = LOCAL_MEDIA_URL_PREFIXES.find((candidate) => pathname.startsWith(candidate))
  if (!prefix) return null

  const filename = pathname.slice(prefix.length)
  if (
    !filename ||
    filename === '.' ||
    filename === '..' ||
    filename.includes('/') ||
    filename.includes('\\') ||
    filename.includes('\0')
  ) {
    return null
  }

  const filePath = path.resolve(LOCAL_MEDIA_STATIC_DIR, filename)
  if (!filePath.startsWith(LOCAL_MEDIA_STATIC_DIR + path.sep)) return null

  return { filePath, filename }
}

/**
 * Channel uploads accept either a trusted public HTTPS URL or, in local mode,
 * a file stored in public/media by Payload's local upload adapter.
 */
export function channelMediaUrlAllowed(value?: string | null): boolean {
  return checkPublicMediaUrl(value).ok || resolveLocalMediaFile(value) !== null
}

function resolveMimeType(media: ChannelMedia, filename: string): string {
  const configured = media.mimeType?.trim().toLowerCase()
  if (configured) return configured

  const extension = filename.toLowerCase().split('.').pop() || ''
  return MIME_TYPE_BY_EXTENSION[extension] || (media.kind === 'image' ? 'image/jpeg' : 'video/mp4')
}

async function readLocalMedia(
  media: ChannelMedia,
): Promise<{ blob: Blob; filename: string; mimeType: string } | null> {
  const local = resolveLocalMediaFile(media.url)
  if (!local) return null

  const maxBytes = media.kind === 'image' ? MAX_IMAGE_DOWNLOAD_BYTES : MAX_VIDEO_DOWNLOAD_BYTES
  let stats
  try {
    stats = await fs.stat(local.filePath)
  } catch {
    throw new Error('The local media file was not found in public/media. Upload the media again.')
  }
  if (!stats.isFile()) throw new Error('The local media path is not a file.')
  if (stats.size === 0) throw new Error('The media file is empty.')
  if (stats.size > maxBytes) throw new Error('The media file exceeds the allowed size.')

  const mimeType = resolveMimeType(media, local.filename)
  if (!mimeType.startsWith(media.kind + '/')) {
    throw new Error('The media file type is not supported.')
  }

  const bytes = await fs.readFile(local.filePath)
  const filename =
    media.filename && /\.[a-z0-9]+$/i.test(media.filename) ? media.filename : local.filename

  return {
    blob: new Blob([new Uint8Array(bytes)], { type: mimeType }),
    filename,
    mimeType,
  }
}

async function downloadMedia(media: ChannelMedia): Promise<{ blob: Blob; filename: string; mimeType: string }> {
  const local = await readLocalMedia(media)
  if (local) return local

  const maxBytes = media.kind === 'image' ? MAX_IMAGE_DOWNLOAD_BYTES : MAX_VIDEO_DOWNLOAD_BYTES
  let requestUrl = media.url
  let response: Response | null = null

  // Do not let fetch follow redirects automatically: every destination must
  // pass the same trusted-host validation as the original media URL.
  for (let redirectCount = 0; redirectCount <= 3; redirectCount += 1) {
    const check = checkPublicMediaUrl(requestUrl)
    if (!check.ok) {
      throw new Error('The media URL must use HTTPS on the website host or an approved CDN.')
    }

    response = await fetch(check.url, {
      signal: AbortSignal.timeout(60000),
      redirect: 'manual',
    })

    if (!MEDIA_REDIRECT_STATUSES.has(response.status)) break

    const location = response.headers.get('location')
    if (!location || redirectCount === 3) {
      throw new Error('The media URL returned an invalid or excessive redirect.')
    }
    requestUrl = new URL(location, check.url).toString()
  }

  if (!response) throw new Error('Could not download the media file.')
  if (MEDIA_REDIRECT_STATUSES.has(response.status)) {
    throw new Error('The media URL returned an excessive redirect.')
  }
  if (!response.ok) {
    throw new Error('Could not download the media file (HTTP ' + response.status + ').')
  }

  const contentLength = Number(response.headers.get('content-length'))
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    await response.body?.cancel()
    throw new Error('The media file exceeds the allowed size.')
  }

  const headerType = response.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase()
  if (headerType && headerType !== 'application/octet-stream' && !headerType.startsWith(media.kind + '/')) {
    await response.body?.cancel()
    throw new Error('The downloaded file type does not match the selected media.')
  }

  const reader = response.body?.getReader()
  if (!reader) throw new Error('The media response did not contain a readable file.')

  const chunks: Uint8Array[] = []
  let totalBytes = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      totalBytes += value.byteLength
      if (totalBytes > maxBytes) {
        await reader.cancel()
        throw new Error('The media file exceeds the allowed size.')
      }
      chunks.push(value)
    }
  } finally {
    reader.releaseLock()
  }

  if (totalBytes === 0) throw new Error('The media file is empty.')

  const buffer = new Uint8Array(totalBytes)
  let offset = 0
  for (const chunk of chunks) {
    buffer.set(chunk, offset)
    offset += chunk.byteLength
  }

  const fallbackType = media.kind === 'image' ? 'image/jpeg' : 'video/mp4'
  const mimeType =
    headerType && headerType !== 'application/octet-stream'
      ? headerType
      : media.mimeType || fallbackType
  if (!mimeType.toLowerCase().startsWith(media.kind + '/')) {
    throw new Error('The media file type is not supported.')
  }

  const extension =
    mimeType.includes('png')
      ? 'png'
      : mimeType.includes('webp')
        ? 'webp'
        : mimeType.includes('jpeg') || mimeType.includes('jpg')
          ? 'jpg'
          : media.kind === 'image'
            ? 'jpg'
            : 'mp4'
  const filename =
    media.filename && /\.[a-z0-9]+$/i.test(media.filename)
      ? media.filename
      : (media.kind === 'image' ? 'image.' : 'video.') + extension

  return {
    blob: new Blob([buffer], { type: mimeType }),
    filename,
    mimeType,
  }
}

async function publishBale(media: ChannelMedia): Promise<ChannelPublishResult> {
  const { token, chatId } = channelEnv.bale()
  if (!token || !chatId) return { published: false, reason: 'Bale is not configured.' }

  try {
    const file = await downloadMedia(media)
    const form = new FormData()
    form.append('chat_id', chatId)
    if (media.caption) form.append('caption', media.caption.slice(0, 1024))
    form.append(media.kind === 'image' ? 'photo' : 'video', file.blob, file.filename)
    if (media.kind === 'video' && media.duration) {
      form.append('duration', String(Math.round(media.duration)))
    }

    const response = await fetch(
      'https://tapi.bale.ai/bot' +
        encodeURIComponent(token) +
        '/' +
        (media.kind === 'image' ? 'sendPhoto' : 'sendVideo'),
      { method: 'POST', body: form, signal: AbortSignal.timeout(60000) },
    )
    const body = await jsonSafe(response)
    const ok = response.ok && body.ok === true
    if (!ok) {
      return { published: false, reason: pickError(body, 'Bale rejected the post.') }
    }
    const result = body.result as Record<string, unknown> | undefined
    return { published: true, messageId: pickMessageId(result || body) }
  } catch (error) {
    return { published: false, reason: error instanceof Error ? error.message : 'Bale request failed.' }
  }
}

async function publishEitaa(media: ChannelMedia): Promise<ChannelPublishResult> {
  const { token, chatId } = channelEnv.eitaa()
  const chatIds = splitIds(chatId)
  if (!token || chatIds.length === 0) return { published: false, reason: 'Eitaa is not configured.' }

  try {
    const file = await downloadMedia(media)
    const messageIds: string[] = []
    const errors: string[] = []

    for (const recipient of chatIds) {
      const form = new FormData()
      form.append('chat_id', recipient)
      if (media.caption) form.append('caption', media.caption.slice(0, 1024))
      form.append('file', file.blob, file.filename)

      const response = await fetch('https://eitaayar.ir/api/' + encodeURIComponent(token) + '/sendFile', {
        method: 'POST',
        body: form,
        signal: AbortSignal.timeout(60000),
      })
      const body = await jsonSafe(response)
      const failed =
        !response.ok ||
        body.ok === false ||
        Boolean(body.error) ||
        String(body.status || '').toLowerCase() === 'error' ||
        String(body.status || '').toLowerCase() === 'failed'
      if (failed) {
        const reason = pickError(body, 'Eitaa rejected the post.')
        errors.push(chatIds.length > 1 ? recipient + ': ' + reason : reason)
        continue
      }
      const id = pickMessageId(body)
      if (id) messageIds.push(id)
    }

    if (errors.length > 0) {
      return { published: false, reason: errors.join('; ').slice(0, 500) }
    }
    return { published: true, messageId: messageIds.join(',') || undefined }
  } catch (error) {
    return { published: false, reason: error instanceof Error ? error.message : 'Eitaa request failed.' }
  }
}

async function publishTelegram(media: ChannelMedia): Promise<ChannelPublishResult> {
  const { token, chatId } = channelEnv.telegram()
  const chatIds = splitIds(chatId)
  if (!token || chatIds.length === 0) return { published: false, reason: 'Telegram is not configured.' }

  try {
    const file = await downloadMedia(media)
    const method = media.kind === 'image' ? 'sendPhoto' : 'sendVideo'
    const messageIds: string[] = []
    const errors: string[] = []

    for (const rawRecipient of chatIds) {
      const recipient = normalizeTelegramChatId(rawRecipient)
      const form = new FormData()
      form.append('chat_id', recipient)
      if (media.caption) form.append('caption', media.caption.slice(0, 1024))
      form.append(media.kind === 'image' ? 'photo' : 'video', file.blob, file.filename)
      if (media.kind === 'video') {
        form.append('supports_streaming', 'true')
        if (media.duration) form.append('duration', String(Math.round(media.duration)))
      }

      const response = await fetch(
        'https://api.telegram.org/bot' + encodeURIComponent(token) + '/' + method,
        { method: 'POST', body: form, signal: AbortSignal.timeout(60000) },
      )
      const body = await jsonSafe(response)
      if (!response.ok || body.ok !== true) {
        const reason = pickError(body, 'Telegram rejected the post.')
        errors.push(chatIds.length > 1 ? recipient + ': ' + reason : reason)
        continue
      }
      const id = pickMessageId((body.result as Record<string, unknown> | undefined) || body)
      if (id) messageIds.push(id)
    }

    if (errors.length > 0) {
      return { published: false, reason: errors.join('; ').slice(0, 500) }
    }
    return { published: true, messageId: messageIds.join(',') || undefined }
  } catch (error) {
    return { published: false, reason: error instanceof Error ? error.message : 'Telegram request failed.' }
  }
}

const RUBIKA_DIRECT_FILE_MAX_BYTES = 300 * 1024
const RUBIKA_COMPRESSED_TARGET_BYTES = 100 * 1024

async function resolveFfmpegPath(): Promise<string> {
  const mod = (await import('@ffmpeg-installer/ffmpeg')) as unknown as {
    default?: { path?: string }
    path?: string
  }
  const binaryPath = mod.default?.path || mod.path
  if (!binaryPath) throw new Error('ffmpeg executable path is missing.')
  return binaryPath
}

function runFfmpeg(
  binaryPath: string,
  args: string[],
  timeoutMs: number,
): Promise<{ code: number | null; stderr: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn(binaryPath, args, { windowsHide: true })
    let stderr = ''
    let settled = false
    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      child.kill('SIGKILL')
      reject(new Error('ffmpeg timed out.'))
    }, timeoutMs)
    child.stderr.on('data', (chunk: Buffer) => {
      stderr = (stderr + chunk.toString()).slice(-4000)
    })
    child.on('error', (error) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      reject(error)
    })
    child.on('close', (code) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve({ code, stderr })
    })
  })
}

function parseFfmpegDuration(stderr: string): number | null {
  const match = stderr.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/)
  if (!match) return null
  const seconds = Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3])
  return Number.isFinite(seconds) && seconds > 0 ? seconds : null
}

async function compressVideoForRubika(
  file: { blob: Blob; filename: string },
  knownDuration: number | null | undefined,
): Promise<{ blob: Blob; filename: string } | null> {
  const ffmpegPath = await resolveFfmpegPath()
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'tbm-rubika-'))
  const extension = file.filename.match(/\.[a-z0-9]+$/i)?.[0] || '.mp4'
  const inputPath = path.join(tempDir, 'input' + extension)
  const outputPath = path.join(tempDir, 'output.mp4')

  try {
    await fs.writeFile(inputPath, new Uint8Array(await file.blob.arrayBuffer()))
    let duration =
      knownDuration && Number.isFinite(knownDuration) && knownDuration > 0
        ? knownDuration
        : null
    if (!duration) {
      const probe = await runFfmpeg(ffmpegPath, ['-hide_banner', '-i', inputPath], 30000)
      duration = parseFfmpegDuration(probe.stderr)
    }
    const durationSeconds = duration || 30
    let bitrateKbps = Math.max(
      25,
      Math.floor((RUBIKA_COMPRESSED_TARGET_BYTES * 8) / durationSeconds / 1000),
    )

    for (let attempt = 0; attempt < 2; attempt += 1) {
      const maxRate = Math.max(bitrateKbps + 10, Math.round(bitrateKbps * 1.35))
      const encode = await runFfmpeg(
        ffmpegPath,
        [
          '-y',
          '-hide_banner',
          '-loglevel',
          'error',
          '-i',
          inputPath,
          '-vf',
          'scale=360:640:force_original_aspect_ratio=decrease,scale=trunc(iw/2)*2:trunc(ih/2)*2,fps=10',
          '-c:v',
          'libx264',
          '-preset',
          'veryfast',
          '-b:v',
          bitrateKbps + 'k',
          '-maxrate',
          maxRate + 'k',
          '-bufsize',
          maxRate * 2 + 'k',
          '-pix_fmt',
          'yuv420p',
          '-movflags',
          '+faststart',
          '-an',
          outputPath,
        ],
        120000,
      )
      if (encode.code !== 0) return null

      const stats = await fs.stat(outputPath)
      if (stats.size <= RUBIKA_COMPRESSED_TARGET_BYTES * 1.1) break
      bitrateKbps = Math.max(
        20,
        Math.floor(
          bitrateKbps * (RUBIKA_COMPRESSED_TARGET_BYTES / stats.size) * 0.85,
        ),
      )
      if (attempt === 0) await fs.rm(outputPath, { force: true })
    }

    const stats = await fs.stat(outputPath)
    if (!stats.isFile() || stats.size === 0) return null
    const bytes = await fs.readFile(outputPath)
    return {
      blob: new Blob([new Uint8Array(bytes)], { type: 'video/mp4' }),
      filename: 'video.mp4',
    }
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true }).catch(() => undefined)
  }
}

async function uploadRubikaFile(
  base: string,
  type: string,
  file: { blob: Blob; filename: string },
): Promise<{ fileId?: string; reason?: string }> {
  try {
    const requestResponse = await fetch(base + 'requestSendFile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type }),
      signal: AbortSignal.timeout(60000),
    })
    const requestBody = await jsonSafe(requestResponse)
    const uploadUrl = String(
      requestBody.upload_url ||
        (requestBody.result as Record<string, unknown> | undefined)?.upload_url ||
        (requestBody.data as Record<string, unknown> | undefined)?.upload_url ||
        '',
    )
    if (!requestResponse.ok || !uploadUrl) {
      return { reason: pickError(requestBody, 'Rubika did not return an upload URL.') }
    }

    const uploadForm = new FormData()
    uploadForm.append('file', file.blob, file.filename)
    const uploadResponse = await fetch(uploadUrl, {
      method: 'POST',
      body: uploadForm,
      // Rubika's upload host is slow for some networks and may take over a minute.
      signal: AbortSignal.timeout(120000),
    })
    const uploadBody = await jsonSafe(uploadResponse)
    const fileId = String(
      uploadBody.file_id ||
        (uploadBody.result as Record<string, unknown> | undefined)?.file_id ||
        (uploadBody.data as Record<string, unknown> | undefined)?.file_id ||
        '',
    )
    if (!uploadResponse.ok || !fileId) {
      return { reason: pickError(uploadBody, 'Rubika did not accept the uploaded file.') }
    }
    return { fileId }
  } catch (error) {
    return {
      reason: error instanceof Error ? error.message : 'Rubika upload request failed.',
    }
  }
}

async function uploadRubikaWithRetry(
  base: string,
  type: string,
  file: { blob: Blob; filename: string },
  attempts: number,
): Promise<{ fileId?: string; reason?: string }> {
  let last: { fileId?: string; reason?: string } = {}
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    last = await uploadRubikaFile(base, type, file)
    if (last.fileId) return last
  }
  return last
}

async function publishRubika(media: ChannelMedia): Promise<ChannelPublishResult> {
  const { token, chatId } = channelEnv.rubika()
  if (!token || !chatId) return { published: false, reason: 'Rubika is not configured.' }

  const base = 'https://botapi.rubika.ir/v3/' + encodeURIComponent(token) + '/'
  try {
    const file = await downloadMedia(media)
    let fileId = ''
    let lastReason = 'Rubika did not accept the uploaded file.'

    // Rubika currently rejects its dedicated Video upload type with
    // SERVER_ERROR. Upload videos through the generic File type instead and
    // compress them first when they exceed Rubika's current upload limit.
    if (media.kind === 'image') {
      const first = await uploadRubikaWithRetry(base, 'Image', file, 2)
      if (first.fileId) fileId = first.fileId
      else lastReason = first.reason || lastReason
      if (!fileId) {
        const fallback = await uploadRubikaWithRetry(base, 'File', file, 2)
        if (fallback.fileId) fileId = fallback.fileId
        else lastReason = fallback.reason || lastReason
      }
    } else {
      let uploadFile: { blob: Blob; filename: string } = file
      if (file.blob.size > RUBIKA_DIRECT_FILE_MAX_BYTES) {
        try {
          const compressed = await compressVideoForRubika(file, media.duration ?? null)
          if (compressed) uploadFile = compressed
        } catch {
          // Keep the original Rubika error when local compression is unavailable.
        }
      }
      const fallback = await uploadRubikaWithRetry(base, 'File', uploadFile, 3)
      if (fallback.fileId) fileId = fallback.fileId
      else lastReason = fallback.reason || lastReason
    }

    if (!fileId) {
      return {
        published: false,
        reason:
          lastReason === 'SERVER_ERROR'
            ? 'Rubika upload server returned SERVER_ERROR. Rubika currently fails on large videos; try a smaller video or retry later.'
            : lastReason,
      }
    }

    const sendResponse = await fetch(base + 'sendFile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        file_id: fileId,
        ...(media.caption ? { text: media.caption.slice(0, 1024) } : {}),
      }),
      signal: AbortSignal.timeout(30000),
    })
    const sendBody = await jsonSafe(sendResponse)
    const status = String(sendBody.status || '').toUpperCase()
    if (!sendResponse.ok || (status && status !== 'OK')) {
      return { published: false, reason: pickError(sendBody, 'Rubika could not publish the post.') }
    }
    return { published: true, messageId: pickMessageId(sendBody) }
  } catch (error) {
    return { published: false, reason: error instanceof Error ? error.message : 'Rubika request failed.' }
  }
}

/**
 * WhatsApp does not expose a public API for posting to Status or Channels.
 * This sends the media to a configured list of phone numbers through the
 * official WhatsApp Business Cloud API instead.
 */
async function publishWhatsApp(media: ChannelMedia): Promise<ChannelPublishResult> {
  const { token, phoneNumberId, recipients } = channelEnv.whatsapp()
  if (!token || !phoneNumberId || recipients.length === 0) {
    return { published: false, reason: 'WhatsApp is not configured.' }
  }

  const messageIds: string[] = []
  const errors: string[] = []

  for (const recipient of recipients) {
    try {
      const response = await fetch(
        'https://graph.facebook.com/v21.0/' + encodeURIComponent(phoneNumberId) + '/messages',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + token,
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: recipient,
            type: media.kind,
            [media.kind]: {
              link: media.url,
              ...(media.caption ? { caption: media.caption.slice(0, 1024) } : {}),
            },
          }),
          signal: AbortSignal.timeout(30000),
        },
      )
      const body = await jsonSafe(response)
      if (!response.ok) {
        errors.push(recipient + ': ' + pickError(body, 'WhatsApp rejected the message.'))
        continue
      }
      const messages = Array.isArray(body.messages) ? (body.messages as Array<Record<string, unknown>>) : []
      const id = messages[0]?.id
      if (id) messageIds.push(String(id))
    } catch (error) {
      errors.push(recipient + ': ' + (error instanceof Error ? error.message : 'request failed'))
    }
  }

  if (errors.length > 0) {
    return {
      published: false,
      reason: errors.join('; ').slice(0, 500),
    }
  }
  return { published: true, messageId: messageIds.join(',') || undefined }
}

async function prepareTelegramStoryPhoto(file: {
  blob: Blob
  filename: string
}): Promise<{ blob: Blob; filename: string }> {
  const input = Buffer.from(await file.blob.arrayBuffer())
  const output = await sharp(input)
    .rotate()
    .resize(1080, 1920, { fit: 'cover', position: 'attention' })
    .jpeg({ quality: 90, mozjpeg: true })
    .toBuffer()
  return {
    blob: new Blob([new Uint8Array(output)], { type: 'image/jpeg' }),
    filename: 'story.jpg',
  }
}

async function prepareTelegramStoryVideo(
  file: { blob: Blob; filename: string },
  duration: number | null | undefined,
): Promise<{ blob: Blob; filename: string; hasAudio: boolean }> {
  const ffmpegPath = await resolveFfmpegPath()
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'tbm-tg-story-'))
  const extension = file.filename.match(/\.[a-z0-9]+$/i)?.[0] || '.mp4'
  const inputPath = path.join(tempDir, 'input' + extension)
  const outputPath = path.join(tempDir, 'story.mp4')

  try {
    await fs.writeFile(inputPath, new Uint8Array(await file.blob.arrayBuffer()))
    const probe = await runFfmpeg(ffmpegPath, ['-hide_banner', '-i', inputPath], 30000)
    const hasAudio = /\bStream #\d+:\d+[^\n]*\bAudio:/.test(probe.stderr)
    const encode = await runFfmpeg(
      ffmpegPath,
      [
        '-y',
        '-hide_banner',
        '-loglevel',
        'error',
        '-i',
        inputPath,
        '-vf',
        'scale=720:1280:force_original_aspect_ratio=decrease,pad=720:1280:(ow-iw)/2:(oh-ih)/2:color=black,fps=30',
        '-c:v',
        'libx265',
        '-preset',
        'veryfast',
        '-b:v',
        '1400k',
        '-maxrate',
        '2000k',
        '-bufsize',
        '4000k',
        '-x265-params',
        'keyint=30:min-keyint=30:scenecut=0',
        '-tag:v',
        'hvc1',
        '-pix_fmt',
        'yuv420p',
        '-c:a',
        'aac',
        '-b:a',
        '96k',
        '-t',
        String(Math.min(60, Math.max(1, Number(duration) || 60))),
        '-movflags',
        '+faststart',
        outputPath,
      ],
      180000,
    )
    if (encode.code !== 0) {
      throw new Error('Telegram story video conversion failed: ' + encode.stderr.slice(-400))
    }
    const stats = await fs.stat(outputPath)
    if (!stats.isFile() || stats.size === 0 || stats.size > 30 * 1024 * 1024) {
      throw new Error('Telegram story video is empty or exceeds 30 MB.')
    }
    const bytes = await fs.readFile(outputPath)
    return {
      blob: new Blob([new Uint8Array(bytes)], { type: 'video/mp4' }),
      filename: 'story.mp4',
      hasAudio,
    }
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true }).catch(() => undefined)
  }
}

async function publishTelegramStory(media: ChannelMedia): Promise<ChannelPublishResult> {
  const { token, businessConnectionId, activePeriod } = channelEnv['telegram-story']()
  if (!token || !businessConnectionId) {
    return { published: false, reason: 'Telegram story is not configured.' }
  }

  try {
    const file = await downloadMedia(media)
    let storyFile: { blob: Blob; filename: string } = file
    let hasAudio = true
    if (media.kind === 'image') {
      storyFile = await prepareTelegramStoryPhoto(file)
    } else {
      const prepared = await prepareTelegramStoryVideo(file, media.duration)
      storyFile = prepared
      hasAudio = prepared.hasAudio
    }
    const form = new FormData()
    form.append('business_connection_id', businessConnectionId)
    form.append(
      'content',
      JSON.stringify(
        media.kind === 'image'
          ? { type: 'photo', photo: 'attach://story_media' }
          : {
              type: 'video',
              video: 'attach://story_media',
              ...(media.duration
                ? { duration: Math.min(60, Math.max(0, Number(media.duration))) }
                : {}),
              ...(hasAudio ? {} : { is_animation: true }),
            },
      ),
    )
    form.append('active_period', String(activePeriod))
    if (media.caption) form.append('caption', media.caption.slice(0, 2048))
    form.append('story_media', storyFile.blob, storyFile.filename)

    const response = await fetch(
      'https://api.telegram.org/bot' + encodeURIComponent(token) + '/postStory',
      { method: 'POST', body: form, signal: AbortSignal.timeout(120000) },
    )
    const body = await jsonSafe(response)
    if (!response.ok || body.ok !== true) {
      return { published: false, reason: pickError(body, 'Telegram rejected the story.') }
    }
    const result = body.result as Record<string, unknown> | undefined
    const id = result?.id
    return {
      published: true,
      messageId: id === undefined || id === null ? pickMessageId(result || body) : String(id),
    }
  } catch (error) {
    return {
      published: false,
      reason: error instanceof Error ? error.message : 'Telegram story request failed.',
    }
  }
}

export async function publishToChannel(id: ChannelId, media: ChannelMedia): Promise<ChannelPublishResult> {
  if (id === 'rubika') return publishRubika(media)
  if (id === 'bale') return publishBale(media)
  if (id === 'eitaa') return publishEitaa(media)
  if (id === 'telegram') return publishTelegram(media)
  if (id === 'telegram-story') return publishTelegramStory(media)
  return publishWhatsApp(media)
}

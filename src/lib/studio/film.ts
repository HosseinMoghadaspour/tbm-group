import { spawn } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'

import type { SKRSContext2D } from '@napi-rs/canvas'

import { getEffectiveOpenAiKey, getOpenAiBaseUrl } from '@/lib/ai/credentials'

export type FilmScene = {
  duration: number
  onScreenText: string
  voiceover: string
  visualPrompt: string
}

export type BuiltFilm = {
  buffer: Buffer
  duration: number
  hasAudio: boolean
  width: number
  height: number
  sceneCount: number
}

export type AvatarFilmInput = {
  buffer: Buffer
  duration?: number | null
}

type FilmLocale = 'fa' | 'en' | 'ar'

const WIDTH = 1080
const HEIGHT = 1920
const FPS = 25
const MAX_TOTAL_SECONDS = 58

const brandCopy: Record<FilmLocale, { brand: string; tagline: string }> = {
  fa: { brand: 'TBM GROUP', tagline: 'گروه صنعتی تی‌بی‌ام' },
  en: { brand: 'TBM GROUP', tagline: 'TBM Industrial Group' },
  ar: { brand: 'TBM GROUP', tagline: 'مجموعة تي بي إم الصناعية' },
}

type CanvasModule = typeof import('@napi-rs/canvas')

let canvasLib: CanvasModule | null = null

async function resolveCanvas(): Promise<CanvasModule> {
  if (canvasLib) return canvasLib
  try {
    canvasLib = await import('@napi-rs/canvas')
    return canvasLib
  } catch (error) {
    throw new Error(
      'canvas renderer is not available: ' + (error instanceof Error ? error.message : 'unknown error'),
    )
  }
}

let fontsReady = false

function ensureFonts(canvas: CanvasModule) {
  if (fontsReady) return
  fontsReady = true
  const fontDirs = [
    path.join(process.cwd(), 'public', 'fonts'),
    path.join(process.cwd(), '.next', 'server', 'public', 'fonts'),
  ]
  for (const fontDir of fontDirs) {
    try {
      const bold = canvas.GlobalFonts.registerFromPath(
        path.join(fontDir, 'Vazir-Bold.ttf'),
        'TBMBold',
      )
      const regular = canvas.GlobalFonts.registerFromPath(
        path.join(fontDir, 'Vazir.ttf'),
        'TBMRegular',
      )
      if (bold && regular) return
    } catch {
      // Try the next candidate font directory.
    }
  }
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

function normalizeScenes(input: FilmScene[], title: string): FilmScene[] {
  const cleaned = input
    .filter((scene) => scene && (scene.onScreenText || scene.voiceover || scene.visualPrompt))
    .slice(0, 6)
    .map((scene) => ({
      duration: clamp(Math.round(Number(scene.duration) || 5), 3, 8),
      onScreenText: String(scene.onScreenText || '').trim(),
      voiceover: String(scene.voiceover || '').trim(),
      visualPrompt: String(scene.visualPrompt || '').trim(),
    }))
  if (!cleaned.length) {
    cleaned.push({
      duration: 6,
      onScreenText: title,
      voiceover: title,
      visualPrompt: '',
    })
  }
  let total = cleaned.reduce((sum, scene) => sum + scene.duration, 0)
  if (total > MAX_TOTAL_SECONDS) {
    const factor = MAX_TOTAL_SECONDS / total
    for (const scene of cleaned) {
      scene.duration = Math.max(3, Math.floor(scene.duration * factor))
    }
    total = cleaned.reduce((sum, scene) => sum + scene.duration, 0)
    while (total > MAX_TOTAL_SECONDS) {
      const longest = cleaned.reduce(
        (best, scene, index) => (scene.duration > cleaned[best].duration ? index : best),
        0,
      )
      if (cleaned[longest].duration <= 3) break
      cleaned[longest].duration -= 1
      total -= 1
    }
  }
  return cleaned
}

function wrapLines(ctx: SKRSContext2D, text: string, maxWidth: number): string[] {
  const words = text.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean)
  if (!words.length) return []
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const candidate = line ? line + ' ' + word : word
    if (!line || ctx.measureText(candidate).width <= maxWidth) {
      line = candidate
    } else {
      lines.push(line)
      line = word
    }
  }
  if (line) lines.push(line)
  return lines
}

function fitText(
  ctx: SKRSContext2D,
  text: string,
  options: { maxWidth: number; maxLines: number; startSize: number; minSize: number; weight: string },
) {
  let size = options.startSize
  let lines: string[] = []
  while (size >= options.minSize) {
    ctx.font = `${options.weight} ${size}px TBMBold, TBMRegular, Tahoma, sans-serif`
    lines = wrapLines(ctx, text, options.maxWidth)
    if (lines.length <= options.maxLines) break
    size -= 4
  }
  if (lines.length > options.maxLines) {
    lines = lines.slice(0, options.maxLines)
    const last = lines[lines.length - 1]
    lines[lines.length - 1] = last.length > 2 ? last.slice(0, Math.max(1, last.length - 2)).trim() + '…' : last
  }
  return { size, lines }
}

function roundRect(ctx: SKRSContext2D, x: number, y: number, w: number, h: number, radius: number) {
  const r = Math.min(radius, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function drawFallbackBackground(ctx: SKRSContext2D, index: number) {
  const background = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT)
  background.addColorStop(0, index % 2 === 0 ? '#07192b' : '#0b2137')
  background.addColorStop(0.55, '#0b2239')
  background.addColorStop(1, '#030c17')
  ctx.fillStyle = background
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  const glow = ctx.createRadialGradient(WIDTH * 0.75, HEIGHT * 0.22, 40, WIDTH * 0.75, HEIGHT * 0.22, 780)
  glow.addColorStop(0, 'rgba(201, 157, 85, 0.34)')
  glow.addColorStop(0.5, 'rgba(201, 157, 85, 0.08)')
  glow.addColorStop(1, 'rgba(201, 157, 85, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  ctx.save()
  ctx.strokeStyle = 'rgba(201, 157, 85, 0.12)'
  ctx.lineWidth = 2
  for (let line = -HEIGHT; line < WIDTH + HEIGHT; line += 120) {
    ctx.beginPath()
    ctx.moveTo(line, 0)
    ctx.lineTo(line - HEIGHT * 0.55, HEIGHT)
    ctx.stroke()
  }
  ctx.restore()
}

type SceneOverlayOptions = {
  scene: FilmScene
  index: number
  total: number
  locale: FilmLocale
  title: string
  cta: string
  variant: 'slideshow' | 'avatar'
}

function drawSceneOverlay(ctx: SKRSContext2D, options: SceneOverlayOptions) {
  const { scene, index, total, locale, title, cta, variant } = options
  const rtl = locale !== 'en'

  // Brand header
  ctx.save()
  ctx.fillStyle = '#d9ae62'
  ctx.fillRect(WIDTH / 2 - 60, 104, 120, 5)
  ctx.font = '700 54px TBMBold, Tahoma, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillStyle = '#ffffff'
  ctx.shadowColor = 'rgba(0,0,0,0.45)'
  ctx.shadowBlur = 12
  ctx.fillText(brandCopy[locale].brand, WIDTH / 2, 192)
  ctx.shadowBlur = 0
  ctx.font = '400 32px TBMRegular, Tahoma, sans-serif'
  ctx.fillStyle = 'rgba(239, 211, 157, 0.92)'
  ctx.fillText(brandCopy[locale].tagline, WIDTH / 2, 244)
  ctx.restore()

  // Scene text block
  const text = scene.onScreenText || (index === 0 ? title : '')
  if (text) {
    ctx.save()
    const fitted = fitText(ctx, text, {
      maxWidth: variant === 'avatar' ? 880 : 920,
      maxLines: variant === 'avatar' ? 4 : 6,
      startSize: variant === 'avatar' ? 78 : 88,
      minSize: variant === 'avatar' ? 42 : 44,
      weight: '700',
    })
    const lineHeight = Math.round(fitted.size * 1.55)
    const blockHeight = fitted.lines.length * lineHeight
    const centerY =
      variant === 'avatar'
        ? HEIGHT * (cta && index === total - 1 ? 0.6 : 0.64)
        : HEIGHT * 0.5 - (cta && index === total - 1 ? 70 : 0)
    const top = centerY - blockHeight / 2
    ctx.font = `700 ${fitted.size}px TBMBold, TBMRegular, Tahoma, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.direction = rtl ? 'rtl' : 'ltr'
    ctx.fillStyle = '#ffffff'
    ctx.shadowColor = 'rgba(0, 0, 0, 0.75)'
    ctx.shadowBlur = 26
    ctx.shadowOffsetY = 8
    fitted.lines.forEach((line, lineIndex) => {
      ctx.fillText(line, WIDTH / 2, top + lineIndex * lineHeight + lineHeight / 2)
    })
    ctx.restore()
  }

  // Scene counter
  ctx.save()
  ctx.font = '700 34px TBMBold, Tahoma, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillStyle = 'rgba(255,255,255,0.82)'
  const counter = rtl ? `صحنه ${index + 1} از ${total}` : `Scene ${index + 1} / ${total}`
  ctx.fillText(counter, WIDTH / 2, HEIGHT - 260)
  ctx.restore()

  // Progress bar
  ctx.save()
  const barWidth = 760
  const barX = (WIDTH - barWidth) / 2
  const barY = HEIGHT - 206
  ctx.fillStyle = 'rgba(255,255,255,0.22)'
  roundRect(ctx, barX, barY, barWidth, 8, 4)
  ctx.fill()
  ctx.fillStyle = '#d9ae62'
  roundRect(ctx, barX, barY, (barWidth * (index + 1)) / total, 8, 4)
  ctx.fill()
  ctx.restore()

  // CTA pill on final scene
  if (cta && index === total - 1) {
    ctx.save()
    const fitted = fitText(ctx, cta, {
      maxWidth: 820,
      maxLines: 3,
      startSize: 48,
      minSize: 32,
      weight: '700',
    })
    const lineHeight = Math.round(fitted.size * 1.5)
    const pillHeight = fitted.lines.length * lineHeight + 56
    const pillWidth = 950
    const pillX = (WIDTH - pillWidth) / 2
    const pillY = HEIGHT - 330 - pillHeight
    ctx.fillStyle = 'rgba(217, 174, 98, 0.96)'
    roundRect(ctx, pillX, pillY, pillWidth, pillHeight, 28)
    ctx.fill()
    ctx.font = `700 ${fitted.size}px TBMBold, TBMRegular, Tahoma, sans-serif`
    ctx.fillStyle = '#06131f'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.direction = rtl ? 'rtl' : 'ltr'
    fitted.lines.forEach((line, lineIndex) => {
      ctx.fillText(line, WIDTH / 2, pillY + 28 + lineIndex * lineHeight + lineHeight / 2)
    })
    ctx.restore()
  }
}

async function paintFrame(
  canvas: CanvasModule,
  options: SceneOverlayOptions & { background: Buffer | null },
): Promise<Buffer> {
  const { scene, index, total, locale, title, cta } = options
  const surface = canvas.createCanvas(WIDTH, HEIGHT)
  const ctx = surface.getContext('2d')
  const rtl = locale !== 'en'
  ctx.direction = rtl ? 'rtl' : 'ltr'

  drawFallbackBackground(ctx, index)

  if (options.background) {
    try {
      const image = await canvas.loadImage(options.background)
      const scale = Math.max(WIDTH / image.width, HEIGHT / image.height)
      const drawWidth = image.width * scale
      const drawHeight = image.height * scale
      ctx.drawImage(image, (WIDTH - drawWidth) / 2, (HEIGHT - drawHeight) / 2, drawWidth, drawHeight)
    } catch {
      // keep gradient fallback
    }
  }

  const topShade = ctx.createLinearGradient(0, 0, 0, 520)
  topShade.addColorStop(0, 'rgba(2, 10, 20, 0.78)')
  topShade.addColorStop(1, 'rgba(2, 10, 20, 0)')
  ctx.fillStyle = topShade
  ctx.fillRect(0, 0, WIDTH, 520)

  const bottomShade = ctx.createLinearGradient(0, HEIGHT - 820, 0, HEIGHT)
  bottomShade.addColorStop(0, 'rgba(2, 10, 20, 0)')
  bottomShade.addColorStop(0.45, 'rgba(2, 10, 20, 0.62)')
  bottomShade.addColorStop(1, 'rgba(2, 10, 20, 0.95)')
  ctx.fillStyle = bottomShade
  ctx.fillRect(0, HEIGHT - 820, WIDTH, 820)

  drawSceneOverlay(ctx, { scene, index, total, locale, title, cta, variant: 'slideshow' })

  return surface.toBuffer('image/jpeg', 88)
}

/**
 * Transparent PNG overlay (brand header, scene text, progress and CTA) placed
 * over a HeyGen avatar video.
 */
async function paintOverlayFrame(
  canvas: CanvasModule,
  options: SceneOverlayOptions,
): Promise<Buffer> {
  const { scene, index, total, locale, title, cta } = options
  const surface = canvas.createCanvas(WIDTH, HEIGHT)
  const ctx = surface.getContext('2d')
  ctx.direction = locale !== 'en' ? 'rtl' : 'ltr'

  const topShade = ctx.createLinearGradient(0, 0, 0, 560)
  topShade.addColorStop(0, 'rgba(2, 10, 20, 0.72)')
  topShade.addColorStop(1, 'rgba(2, 10, 20, 0)')
  ctx.fillStyle = topShade
  ctx.fillRect(0, 0, WIDTH, 560)

  const bottomShade = ctx.createLinearGradient(0, HEIGHT - 980, 0, HEIGHT)
  bottomShade.addColorStop(0, 'rgba(2, 10, 20, 0)')
  bottomShade.addColorStop(0.45, 'rgba(2, 10, 20, 0.55)')
  bottomShade.addColorStop(1, 'rgba(2, 10, 20, 0.92)')
  ctx.fillStyle = bottomShade
  ctx.fillRect(0, HEIGHT - 980, WIDTH, 980)

  drawSceneOverlay(ctx, { scene, index, total, locale, title, cta, variant: 'avatar' })

  return surface.toBuffer('image/png')
}

export async function synthesizeOpenAiVoiceover(text: string): Promise<Buffer | null> {
  const input = text.replace(/\s+/g, ' ').trim()
  if (!input) return null
  const apiKey = await getEffectiveOpenAiKey()
  if (!apiKey) return null
  try {
    const response = await fetch(getOpenAiBaseUrl() + '/audio/speech', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.CONTENT_TTS_MODEL?.trim() || 'gpt-4o-mini-tts',
        voice: process.env.CONTENT_TTS_VOICE?.trim() || 'alloy',
        input,
        response_format: 'mp3',
      }),
      signal: AbortSignal.timeout(45_000),
    })
    if (!response.ok) return null
    const buffer = Buffer.from(await response.arrayBuffer())
    return buffer.byteLength > 500 ? buffer : null
  } catch {
    return null
  }
}

let cachedFfmpegPath: string | null = null

async function resolveFfmpegPath(): Promise<string> {
  if (cachedFfmpegPath) return cachedFfmpegPath
  try {
    const mod = (await import('@ffmpeg-installer/ffmpeg')) as unknown as {
      default?: { path?: string }
      path?: string
    }
    const binaryPath = mod.default?.path || mod.path
    if (!binaryPath) throw new Error('ffmpeg executable path is missing')
    cachedFfmpegPath = binaryPath
    return binaryPath
  } catch (error) {
    throw new Error(
      'ffmpeg is not available: ' + (error instanceof Error ? error.message : 'unknown error'),
    )
  }
}

async function runFfmpeg(args: string[]): Promise<void> {
  const binaryPath = await resolveFfmpegPath()
  return new Promise((resolve, reject) => {
    const child = spawn(binaryPath, args, { windowsHide: true })
    let stderr = ''
    let stdout = ''
    const timer = setTimeout(() => {
      child.kill()
      reject(new Error('ffmpeg timed out'))
    }, 180_000)
    child.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString()
      if (stderr.length > 6000) stderr = stderr.slice(-4000)
    })
    child.stdout.on('data', (chunk: Buffer) => {
      stdout += chunk.toString()
      if (stdout.length > 2000) stdout = stdout.slice(-1000)
    })
    child.on('error', (error) => {
      clearTimeout(timer)
      reject(error)
    })
    child.on('close', (code) => {
      clearTimeout(timer)
      if (code === 0) resolve()
      else reject(new Error('ffmpeg exited with code ' + code + ': ' + stderr.slice(-1500)))
    })
  })
}

async function buildAvatarFilm(
  canvas: CanvasModule,
  options: {
    title: string
    cta: string
    scenes: FilmScene[]
    locale: FilmLocale
    avatarVideo: AvatarFilmInput
  },
): Promise<BuiltFilm> {
  const { title, cta, locale, avatarVideo } = options
  const scenes = normalizeScenes(options.scenes, title)
  const plannedTotal = scenes.reduce((sum, scene) => sum + scene.duration, 0)
  const avatarDuration =
    typeof avatarVideo.duration === 'number' && Number.isFinite(avatarVideo.duration) && avatarVideo.duration > 1
      ? avatarVideo.duration
      : plannedTotal
  const totalDuration = Math.max(3, Math.round(avatarDuration * 100) / 100)

  let cursor = 0
  const boundaries = scenes.map((scene) => {
    const start = cursor
    cursor += (scene.duration / plannedTotal) * totalDuration
    return { start, end: cursor }
  })
  boundaries[boundaries.length - 1].end = totalDuration

  const overlays = await Promise.all(
    scenes.map((scene, index) =>
      paintOverlayFrame(canvas, {
        scene,
        index,
        total: scenes.length,
        locale,
        title,
        cta,
        variant: 'avatar',
      }),
    ),
  )

  const workDir = await mkdtemp(path.join(tmpdir(), 'tbm-studio-avatar-'))
  try {
    const avatarPath = path.join(workDir, 'avatar.mp4')
    await writeFile(avatarPath, avatarVideo.buffer)
    const args: string[] = ['-y', '-hide_banner', '-loglevel', 'error', '-i', avatarPath]
    for (let index = 0; index < overlays.length; index += 1) {
      const overlayPath = path.join(workDir, `overlay-${index}.png`)
      await writeFile(overlayPath, overlays[index])
      args.push('-loop', '1', '-framerate', String(FPS), '-i', overlayPath)
    }

    const filters: string[] = [
      `[0:v]scale=${WIDTH}:${HEIGHT}:force_original_aspect_ratio=increase,crop=${WIDTH}:${HEIGHT},fps=${FPS},trim=duration=${totalDuration},setpts=PTS-STARTPTS[base0]`,
    ]
    let current = 'base0'
    for (let index = 0; index < scenes.length; index += 1) {
      const output = index === scenes.length - 1 ? 'vout' : `vscene${index}`
      const { start, end } = boundaries[index]
      filters.push(
        `[${current}][${index + 1}:v]overlay=0:0:enable='between(t,${start.toFixed(2)},${end.toFixed(2)})'[${output}]`,
      )
      current = output
    }

    const outputPath = path.join(workDir, 'avatar-film.mp4')
    args.push(
      '-filter_complex',
      filters.join(';'),
      '-map',
      '[vout]',
      '-map',
      '0:a?',
      '-c:a',
      'aac',
      '-b:a',
      '128k',
      '-ar',
      '44100',
      '-c:v',
      'libx264',
      '-preset',
      'veryfast',
      '-crf',
      '24',
      '-pix_fmt',
      'yuv420p',
      '-r',
      String(FPS),
      '-movflags',
      '+faststart',
      '-t',
      String(totalDuration),
      outputPath,
    )

    await runFfmpeg(args)
    const buffer = await readFile(outputPath)
    if (!buffer.byteLength) throw new Error('ffmpeg produced an empty avatar film')
    return {
      buffer,
      duration: totalDuration,
      hasAudio: true,
      width: WIDTH,
      height: HEIGHT,
      sceneCount: scenes.length,
    }
  } finally {
    await rm(workDir, { recursive: true, force: true }).catch(() => {})
  }
}

export async function buildStudioFilm(options: {
  title: string
  hook?: string
  cta?: string
  scenes: FilmScene[]
  coverBuffer?: Buffer | null
  locale?: string
  avatarVideo?: AvatarFilmInput | null
  generateSceneImage: (prompt: string, index: number) => Promise<Buffer | null>
  synthesizeVoice?: (text: string) => Promise<Buffer | null>
}): Promise<BuiltFilm> {
  const canvas = await resolveCanvas()
  ensureFonts(canvas)
  const locale: FilmLocale = options.locale === 'en' ? 'en' : options.locale === 'ar' ? 'ar' : 'fa'
  const title = String(options.title || 'TBM').trim()
  const cta = String(options.cta || '').trim()
  const scenes = normalizeScenes(options.scenes, title)
  if (options.avatarVideo?.buffer?.byteLength) {
    return buildAvatarFilm(canvas, {
      title,
      cta,
      scenes,
      locale,
      avatarVideo: options.avatarVideo,
    })
  }
  const totalDuration = scenes.reduce((sum, scene) => sum + scene.duration, 0)

  const backgrounds = await Promise.all(
    scenes.map(async (scene, index) => {
      if (index === 0 && options.coverBuffer) return options.coverBuffer
      try {
        return await options.generateSceneImage(scene.visualPrompt || title, index)
      } catch {
        return null
      }
    }),
  )

  const frames = await Promise.all(
    scenes.map((scene, index) =>
      paintFrame(canvas, {
        background: backgrounds[index] || options.coverBuffer || null,
        scene,
        index,
        total: scenes.length,
        locale,
        title,
        cta,
        variant: 'slideshow',
      }),
    ),
  )

  const voiceSynthesizer = options.synthesizeVoice || synthesizeOpenAiVoiceover
  const voices = await Promise.all(
    scenes.map(async (scene) => {
      try {
        return await voiceSynthesizer(scene.voiceover || scene.onScreenText)
      } catch {
        return null
      }
    }),
  )
  const hasAudio = voices.some(Boolean)

  const workDir = await mkdtemp(path.join(tmpdir(), 'tbm-studio-film-'))
  try {
    const args: string[] = ['-y', '-hide_banner', '-loglevel', 'error']
    for (let index = 0; index < scenes.length; index += 1) {
      const framePath = path.join(workDir, `scene-${index}.jpg`)
      await writeFile(framePath, frames[index])
      args.push(
        '-loop',
        '1',
        '-framerate',
        String(FPS),
        '-t',
        String(scenes[index].duration),
        '-i',
        framePath,
      )
    }
    if (hasAudio) {
      for (let index = 0; index < scenes.length; index += 1) {
        if (voices[index]) {
          const audioPath = path.join(workDir, `voice-${index}.mp3`)
          await writeFile(audioPath, voices[index] as Buffer)
          args.push('-i', audioPath)
        } else {
          args.push(
            '-f',
            'lavfi',
            '-t',
            String(scenes[index].duration),
            '-i',
            'anullsrc=r=44100:cl=mono',
          )
        }
      }
    }

    const filters: string[] = []
    const concatInputs: string[] = []
    for (let index = 0; index < scenes.length; index += 1) {
      const duration = scenes[index].duration
      const framesCount = Math.max(1, Math.round(duration * FPS))
      const zoomStep = (0.07 / framesCount).toFixed(6)
      filters.push(
        `[${index}:v]scale=${WIDTH}:${HEIGHT}:force_original_aspect_ratio=increase,crop=${WIDTH}:${HEIGHT},zoompan=z='min(1+${zoomStep}*on,1.07)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=${WIDTH}x${HEIGHT}:fps=${FPS},trim=duration=${duration},setpts=PTS-STARTPTS[v${index}]`,
      )
      concatInputs.push(`[v${index}]`)
      if (hasAudio) {
        const audioIndex = scenes.length + index
        filters.push(
          `[${audioIndex}:a]aresample=44100,apad,atrim=0:${duration},asetpts=PTS-STARTPTS[a${index}]`,
        )
        concatInputs.push(`[a${index}]`)
      }
    }
    if (hasAudio) {
      filters.push(`${concatInputs.join('')}concat=n=${scenes.length}:v=1:a=1[vout][aout]`)
    } else {
      filters.push(`${concatInputs.join('')}concat=n=${scenes.length}:v=1:a=0[vout]`)
    }

    const outputPath = path.join(workDir, 'film.mp4')
    args.push('-filter_complex', filters.join(';'), '-map', '[vout]')
    if (hasAudio) {
      args.push('-map', '[aout]', '-c:a', 'aac', '-b:a', '128k', '-ar', '44100')
    } else {
      args.push('-an')
    }
    args.push(
      '-c:v',
      'libx264',
      '-preset',
      'veryfast',
      '-crf',
      '24',
      '-pix_fmt',
      'yuv420p',
      '-r',
      String(FPS),
      '-movflags',
      '+faststart',
      '-t',
      String(totalDuration),
      outputPath,
    )

    await runFfmpeg(args)
    const buffer = await readFile(outputPath)
    if (!buffer.byteLength) throw new Error('ffmpeg produced an empty file')
    return {
      buffer,
      duration: totalDuration,
      hasAudio,
      width: WIDTH,
      height: HEIGHT,
      sceneCount: scenes.length,
    }
  } finally {
    await rm(workDir, { recursive: true, force: true }).catch(() => {})
  }
}

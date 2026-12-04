import type { NextRequest } from 'next/server'
import sharp from 'sharp'
import { anthropic, CHAT_MODEL } from '@/lib/anthropic'
import { routing, type Locale } from '@/i18n/routing'
import { consumeAdvisorRateLimit, getAdvisorRequestKey } from '@/lib/advisor/rate-limit'

export const runtime = 'nodejs'

const supportedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])
const maxImageBytes = 4 * 1024 * 1024

export async function POST(req: NextRequest) {
  const contentLength = Number(req.headers.get('content-length') || 0)
  if (Number.isFinite(contentLength) && contentLength > maxImageBytes + 256 * 1024) {
    return Response.json({ error: 'The image request is too large.' }, { status: 413 })
  }

  let form: FormData
  try {
    form = await req.formData()
  } catch {
    return Response.json({ error: 'Invalid image upload.' }, { status: 400 })
  }

  const limit = consumeAdvisorRateLimit({
    key: 'image:' + getAdvisorRequestKey(req),
    limit: 5,
    windowMs: 10 * 60_000,
  })
  if (!limit.allowed) {
    return Response.json(
      { error: 'Image analysis rate limit reached. Please try again later.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } },
    )
  }

  const file = form.get('file')
  const consent = form.get('consent') === 'true'
  const requestedLocale = form.get('locale')
  const locale: Locale = routing.locales.includes(requestedLocale as Locale)
    ? (requestedLocale as Locale)
    : routing.defaultLocale

  if (!consent) {
    return Response.json({ error: 'Image analysis consent is required.' }, { status: 400 })
  }

  if (!(file instanceof File)) {
    return Response.json({ error: 'Please select an image file.' }, { status: 400 })
  }

  if (!supportedImageTypes.has(file.type)) {
    return Response.json({ error: 'Only JPEG, PNG and WebP images are supported.' }, { status: 415 })
  }

  if (file.size <= 0 || file.size > maxImageBytes) {
    return Response.json({ error: 'The image must be smaller than 4 MB.' }, { status: 413 })
  }

  try {
    const bytes = Buffer.from(await file.arrayBuffer())
    const metadata = await sharp(bytes, { limitInputPixels: 20_000_000 }).metadata()
    const expectedFormat = file.type === 'image/jpeg' ? 'jpeg' : file.type === 'image/png' ? 'png' : 'webp'

    if (metadata.format !== expectedFormat || !metadata.width || !metadata.height) {
      return Response.json({ error: 'The uploaded file content does not match the declared image type.' }, { status: 415 })
    }

    if (metadata.width > 8000 || metadata.height > 8000) {
      return Response.json({ error: 'The image dimensions are too large.' }, { status: 413 })
    }

    const base64 = bytes.toString('base64')

    const response = await anthropic.messages.create({
      model: CHAT_MODEL,
      max_tokens: 1000,
      system: [
        'You are an engineering image-reading assistant for TBM Smart Power Advisor.',
        'Inspect only what is visibly readable in the supplied image: electrical meter, breaker, device nameplate, UPS, stabilizer, generator, inverter, panel display or fault code.',
        'Return the visible brand/model, voltage, current, watt/VA rating, phase, frequency, serial/model codes and displayed error exactly as seen.',
        'Do not infer missing ratings, compatibility, capacity, wiring, safety or product identity. Mark unreadable or uncertain values as unknown.',
        'If it is not an electrical/equipment image, say so.',
        'Never provide instructions to open, wire, probe or repair energized electrical equipment.',
        'Ask the visitor to confirm extracted values before using them for engineering selection.',
        'Reply in the requested language: ' + locale + '.',
      ].join('\n'),
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: file.type as 'image/jpeg' | 'image/png' | 'image/webp',
                data: base64,
              },
            },
            {
              type: 'text',
              text: 'Read the visible technical details from this image for my product-selection request. Separate readable facts from uncertain or unreadable information.',
            },
          ],
        },
      ],
    })

    const analysis = response.content
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('\n')
      .trim()

    return Response.json({
      analysis: analysis || (locale === 'fa'
        ? 'اطلاعات فنی خوانایی از تصویر استخراج نشد.'
        : locale === 'ar'
          ? 'لم يتم استخراج معلومات فنية واضحة من الصورة.'
          : 'No readable technical information could be extracted from the image.'),
      stored: false,
    })
  } catch (error) {
    console.error('[advisor] Image analysis failed:', error)
    return Response.json(
      { error: 'Image analysis is temporarily unavailable.' },
      { status: 503 },
    )
  }
}

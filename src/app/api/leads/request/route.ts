import type { NextRequest } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

import { consumeAdvisorRateLimit, getAdvisorRequestKey } from '@/lib/advisor/rate-limit'
import { leadAttributionFields, sanitizeAttribution } from '@/lib/marketing/attribution-server'

export const runtime = 'nodejs'

const LOCALES = new Set(['fa', 'en', 'ar'])
const REQUEST_TYPES = new Set([
  'price_quote',
  'technical_consultation',
  'after_sales',
  'complaint',
  'dealership',
  'other',
  'product_selection',
  'unknown',
])

const asText = (value: unknown, max: number): string =>
  typeof value === 'string' ? value.trim().slice(0, max) : ''

const toLatinDigits = (value: string) =>
  value
    .replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))

const validPhone = (value: string): string | null => {
  const normalized = toLatinDigits(value).replace(/[\s()-]/g, '')
  return /^\+?[0-9]{7,16}$/.test(normalized) ? normalized : null
}

const safePath = (value: string): string => {
  const path = value.startsWith('/') && !value.startsWith('//') ? value : '/'
  return path.slice(0, 300)
}

const persianYear = () => {
  try {
    return new Intl.DateTimeFormat('en-US-u-ca-persian', { year: 'numeric' })
      .format(new Date())
      .replace(/\D/g, '')
  } catch {
    return String(new Date().getFullYear())
  }
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>
  try {
    body = (await req.json()) as Record<string, unknown>
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  // Quiet honeypot for simple bots.
  if (asText(body.website, 200)) {
    return Response.json({ accepted: true }, { status: 201 })
  }

  const limit = consumeAdvisorRateLimit({
    key: 'lead-form:' + getAdvisorRequestKey(req),
    limit: 6,
    windowMs: 60 * 60_000,
  })
  if (!limit.allowed) {
    return Response.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } },
    )
  }

  const name = asText(body.name, 120)
  const phone = validPhone(asText(body.phone, 40))
  const email = asText(body.email, 160)
  const company = asText(body.company, 160)
  const city = asText(body.city, 120)
  const message = asText(body.message, 2500)
  const consent = body.consent === true
  const locale = LOCALES.has(String(body.locale)) ? String(body.locale) : 'fa'
  const sourcePath = safePath(asText(body.sourcePath, 300) || '/' + locale)
  const requestType = REQUEST_TYPES.has(String(body.requestType))
    ? String(body.requestType)
    : 'unknown'
  const productCategory = asText(body.productCategory, 60)
  const validEmail = !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

  if (!name || !phone || !validEmail || !consent) {
    return Response.json(
      { error: 'Name, a valid phone number and contact consent are required.' },
      { status: 400 },
    )
  }

  const attribution = sanitizeAttribution(body.attribution)

  try {
    const payload = await getPayload({ config })
    const lead = await payload.create({
      collection: 'leads',
      overrideAccess: true,
      data: {
        name,
        phone,
        ...(email ? { email } : {}),
        ...(company ? { company } : {}),
        ...(city ? { city } : {}),
        ...(message ? { message } : {}),
        locale,
        sourcePath,
        customerType: 'website_form',
        requestType,
        ...(productCategory ? { productCategory } : {}),
        leadScore: 'WARM',
        status: 'new',
        technicalProfile: {
          source: 'website_form',
          requestType,
          productCategory,
          attribution,
        },
        contactConsentAt: new Date().toISOString(),
        nextFollowUpAt: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
        conversationSessionId: 'web-' + Date.now().toString(36),
        ...leadAttributionFields(attribution),
      } as never,
    })

    return Response.json(
      {
        accepted: true,
        leadId: String(lead.id),
        trackingCode: 'TBM-' + persianYear() + '-' + String(lead.id).padStart(5, '0'),
      },
      { status: 201 },
    )
  } catch (error) {
    console.error('[marketing] Failed to store the public lead:', error)
    return Response.json(
      { error: 'The request could not be saved. Please contact TBM directly.' },
      { status: 500 },
    )
  }
}

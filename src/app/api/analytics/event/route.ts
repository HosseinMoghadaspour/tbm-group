import type { NextRequest } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

import { consumeAdvisorRateLimit, getAdvisorRequestKey } from '@/lib/advisor/rate-limit'

export const runtime = 'nodejs'

const ALLOWED_EVENTS = new Set([
  'page_view',
  'cta_click',
  'form_start',
  'form_submit',
  'generate_lead',
  'chat_start',
  'chat_lead',
  'quote_request',
  'proforma_request',
  'whatsapp_click',
  'phone_click',
  'email_click',
  'file_download',
  'product_view',
  'newsletter_subscribe',
  'search',
  'consent_update',
])

const LOCALES = new Set(['fa', 'en', 'ar'])
const PRIVATE_KEYS = new Set([
  'name',
  'phone',
  'phonenumber',
  'email',
  'message',
  'address',
  'nationalid',
  'href',
  'url',
  'term',
  'query',
  'searchterm',
  'page_location',
])

const asText = (value: unknown, max: number): string =>
  typeof value === 'string' ? value.trim().slice(0, max) : ''

const cleanParams = (value: unknown): Record<string, unknown> => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  const result: Record<string, unknown> = {}
  for (const [key, raw] of Object.entries(value as Record<string, unknown>).slice(0, 30)) {
    if (PRIVATE_KEYS.has(key.toLowerCase())) continue
    if (typeof raw === 'string') result[key] = raw.slice(0, 300)
    else if (typeof raw === 'number' || typeof raw === 'boolean' || raw === null) result[key] = raw
  }
  return result
}

const safeReferrerOrigin = (value: unknown): string => {
  const raw = asText(value, 500)
  if (!raw) return ''
  try {
    const url = new URL(raw)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.origin : ''
  } catch {
    return ''
  }
}

const deviceType = (value: unknown): 'mobile' | 'tablet' | 'desktop' => {
  const text = asText(value, 20)
  return text === 'mobile' || text === 'tablet' ? text : 'desktop'
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Record<string, unknown>
    const event = asText(body.event, 60)
    const consent = body.consent === true
    if (!consent || !ALLOWED_EVENTS.has(event)) {
      return new Response(null, { status: 204 })
    }

    const limit = consumeAdvisorRateLimit({
      key: 'analytics:' + getAdvisorRequestKey(req),
      limit: 150,
      windowMs: 60_000,
    })
    if (!limit.allowed) return new Response(null, { status: 204 })

    const rawPath = asText(body.path, 300)
    const path = rawPath.split(/[?#]/, 1)[0]
    if (!path.startsWith('/') || path.startsWith('//')) return new Response(null, { status: 204 })

    const locale = (LOCALES.has(String(body.locale)) ? String(body.locale) : 'fa') as
      | 'fa'
      | 'en'
      | 'ar'
    const sessionId = asText(body.sessionId, 120)
    if (!sessionId) return new Response(null, { status: 204 })

    const payload = await getPayload({ config })
    await payload.create({
      collection: 'analytics-events',
      overrideAccess: true,
      data: {
        event,
        path,
        locale,
        sessionId,
        referrer: safeReferrerOrigin(body.referrer),
        deviceType: deviceType(body.deviceType),
        params: cleanParams(body.params),
        consent,
      },
    })

    return new Response(null, { status: 204 })
  } catch {
    // Analytics must never break a visitor journey.
    return new Response(null, { status: 204 })
  }
}

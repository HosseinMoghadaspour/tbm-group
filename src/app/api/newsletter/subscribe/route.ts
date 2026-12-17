import type { NextRequest } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

import { consumeAdvisorRateLimit, getAdvisorRequestKey } from '@/lib/advisor/rate-limit'
import { sanitizeAttribution } from '@/lib/marketing/attribution-server'
import { sendNewsletterConfirmation } from '@/lib/marketing/email'
import {
  createNewsletterToken,
  hashNewsletterToken,
  newsletterConfirmUrl,
  newsletterLocale,
  newsletterUnsubscribeUrl,
  normalizeEmail,
} from '@/lib/marketing/newsletter'

export const runtime = 'nodejs'

const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>
  try {
    body = (await req.json()) as Record<string, unknown>
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  // Same quiet honeypot as the lead forms.
  if (typeof body.website === 'string' && body.website.trim()) {
    return Response.json({ accepted: true }, { status: 202 })
  }

  const limit = consumeAdvisorRateLimit({
    key: 'newsletter:' + getAdvisorRequestKey(req),
    limit: 5,
    windowMs: 60 * 60_000,
  })
  if (!limit.allowed) {
    return Response.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } },
    )
  }

  const email = normalizeEmail(body.email)
  const consent = body.consent === true
  if (!email || !consent) {
    return Response.json(
      { error: 'A valid email address and consent are required.' },
      { status: 400 },
    )
  }

  const locale = newsletterLocale(body.locale)
  const attribution = sanitizeAttribution(body.attribution)
  const token = createNewsletterToken()
  const tokenHash = hashNewsletterToken(token)
  const now = new Date()

  try {
    const payload = await getPayload({ config })
    const existing = await payload.find({
      collection: 'subscribers',
      where: { email: { equals: email } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })

    const current = existing.docs[0]
    if (current && current.status === 'active') {
      // Do not reveal subscription state to the caller.
      return Response.json({ accepted: true }, { status: 202 })
    }

    const data = {
      email,
      status: 'pending' as const,
      locale,
      source: 'website_footer',
      consentAt: now.toISOString(),
      confirmTokenHash: tokenHash,
      tokenExpiresAt: new Date(now.getTime() + TOKEN_TTL_MS).toISOString(),
      unsubscribedAt: null,
      attribution,
    }

    if (current) {
      await payload.update({
        collection: 'subscribers',
        id: current.id,
        data,
        overrideAccess: true,
      })
    } else {
      await payload.create({
        collection: 'subscribers',
        data,
        overrideAccess: true,
      })
    }

    const result = await sendNewsletterConfirmation({
      email,
      locale,
      confirmUrl: newsletterConfirmUrl(token),
      unsubscribeUrl: newsletterUnsubscribeUrl(token),
    })

    if (!result.sent) {
      console.warn('[newsletter] Confirmation email was not sent:', result.reason)
      return Response.json(
        { error: 'The confirmation email could not be sent. Please try again later.' },
        { status: 503 },
      )
    }

    return Response.json({ accepted: true }, { status: 202 })
  } catch (error) {
    console.error('[newsletter] Subscription failed:', error)
    return Response.json(
      { error: 'The subscription could not be processed. Please try again later.' },
      { status: 500 },
    )
  }
}

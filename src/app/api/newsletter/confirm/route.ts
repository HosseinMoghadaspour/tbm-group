import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

import {
  hashNewsletterToken,
  newsletterBaseUrl,
  newsletterLocale,
} from '@/lib/marketing/newsletter'

export const runtime = 'nodejs'

const redirectTo = (status: string, locale: 'fa' | 'en' | 'ar') =>
  NextResponse.redirect(
    newsletterBaseUrl() + '/' + locale + '/newsletter/confirmed?status=' + status,
    { status: 303 },
  )

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token') || ''
  const action = req.nextUrl.searchParams.get('action') === 'unsubscribe' ? 'unsubscribe' : 'confirm'
  const fallbackLang = newsletterLocale(req.nextUrl.searchParams.get('lang'))

  if (!token) return redirectTo('invalid', fallbackLang)

  try {
    const payload = await getPayload({ config })
    const found = await payload.find({
      collection: 'subscribers',
      where: { confirmTokenHash: { equals: hashNewsletterToken(token) } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })

    const subscriber = found.docs[0]
    if (!subscriber) return redirectTo('invalid', fallbackLang)

    const locale = newsletterLocale(subscriber.locale)

    if (action === 'unsubscribe') {
      await payload.update({
        collection: 'subscribers',
        id: subscriber.id,
        data: { status: 'unsubscribed', unsubscribedAt: new Date().toISOString() },
        overrideAccess: true,
      })
      return redirectTo('unsubscribed', locale)
    }

    if (subscriber.status === 'active') return redirectTo('confirmed', locale)

    const expiresAt = subscriber.tokenExpiresAt ? new Date(subscriber.tokenExpiresAt).getTime() : 0
    if (expiresAt && expiresAt < Date.now()) return redirectTo('expired', locale)

    await payload.update({
      collection: 'subscribers',
      id: subscriber.id,
      data: {
        status: 'active',
        confirmedAt: new Date().toISOString(),
        tokenExpiresAt: null,
      },
      overrideAccess: true,
    })

    return redirectTo('confirmed', locale)
  } catch (error) {
    console.error('[newsletter] Confirmation failed:', error)
    return redirectTo('invalid', fallbackLang)
  }
}

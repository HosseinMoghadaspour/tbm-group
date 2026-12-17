import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { leadAttributionFields, sanitizeAttribution } from '@/lib/marketing/attribution-server'
import { checkPublicVideoUrl } from '@/lib/marketing/instagram'
import { sendTransactionalEmail } from '@/lib/marketing/email'
import { stripBrandSuffix, withBrand } from '@/utilities/seoTitle'

describe('transactional email configuration', () => {
  it('fails explicitly without a Resend API key and never calls the network', async () => {
    const originalKey = process.env.RESEND_API_KEY
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    Reflect.deleteProperty(process.env, 'RESEND_API_KEY')

    try {
      await expect(
        sendTransactionalEmail({
          to: ['editor@example.com'],
          subject: 'Test',
          html: '<p>Test</p>',
        }),
      ).resolves.toEqual({
        sent: false,
        reason: 'RESEND_API_KEY is not configured.',
      })
      expect(fetchMock).not.toHaveBeenCalled()
    } finally {
      if (originalKey === undefined) Reflect.deleteProperty(process.env, 'RESEND_API_KEY')
      else process.env.RESEND_API_KEY = originalKey
      vi.unstubAllGlobals()
    }
  })
})

describe('marketing attribution sanitizer', () => {
  it('keeps known anonymous fields and drops personal data', () => {
    const result = sanitizeAttribution({
      source: 'linkedin',
      medium: 'social',
      campaign: 'ups-q4',
      landingPage: '/fa/products/ups',
      email: 'customer@example.com',
      phone: '09120000000',
      name: 'A Customer',
      arbitrary: 'drop me',
    })

    expect(result).toEqual({
      source: 'linkedin',
      medium: 'social',
      campaign: 'ups-q4',
      landingPage: '/fa/products/ups',
    })
    expect(JSON.stringify(result)).not.toContain('customer@example.com')
    expect(JSON.stringify(result)).not.toContain('09120000000')
  })

  it('returns an empty object for non-object payloads', () => {
    expect(sanitizeAttribution(null)).toEqual({})
    expect(sanitizeAttribution('utm_source=linkedin')).toEqual({})
    expect(sanitizeAttribution(['linkedin'])).toEqual({})
  })

  it('maps sanitized attribution onto lead fields', () => {
    const fields = leadAttributionFields(
      sanitizeAttribution({
        source: 'google',
        medium: 'cpc',
        campaign: 'stabilizer',
        landingPage: '/fa',
      }),
    )

    expect(fields.attributionSource).toBe('google')
    expect(fields.attributionMedium).toBe('cpc')
    expect(fields.attributionCampaign).toBe('stabilizer')
    expect(fields.landingPage).toBe('/fa')
    expect(fields.attribution).toMatchObject({ source: 'google' })
  })

  it('omits lead fields when no attribution exists', () => {
    expect(leadAttributionFields({})).toEqual({})
  })
})

describe('SEO titles', () => {
  it('does not repeat the brand suffix', () => {
    expect(withBrand('استابلایزر TBM')).toBe('استابلایزر TBM')
    expect(withBrand('Products | TBM Group')).toBe('Products | TBM Group')
    expect(withBrand('Products | TBM Group')).not.toContain('| TBM Group | TBM Group')
    expect(withBrand('Contact')).toBe('Contact | TBM Group')
  })

  it('strips every supported brand suffix', () => {
    for (const value of [
      'About | TBM Group',
      'About – TBM',
      'About - TBM Industrial Group',
      'درباره ما | گروه صنعتی TBM',
    ]) {
      expect(stripBrandSuffix(value)).toBe(value.startsWith('درباره') ? 'درباره ما' : 'About')
    }
  })
})

describe('social media URL allowlist', () => {
  const originalServerUrl = process.env.NEXT_PUBLIC_SERVER_URL
  const originalAllowedHosts = process.env.SOCIAL_MEDIA_ALLOWED_HOSTS

  beforeEach(() => {
    process.env.NEXT_PUBLIC_SERVER_URL = 'https://tbmgroup.ir'
    process.env.SOCIAL_MEDIA_ALLOWED_HOSTS = 'cdn.example.com, media.example.net'
  })

  afterEach(() => {
    if (originalServerUrl === undefined) Reflect.deleteProperty(process.env, 'NEXT_PUBLIC_SERVER_URL')
    else process.env.NEXT_PUBLIC_SERVER_URL = originalServerUrl

    if (originalAllowedHosts === undefined) Reflect.deleteProperty(process.env, 'SOCIAL_MEDIA_ALLOWED_HOSTS')
    else process.env.SOCIAL_MEDIA_ALLOWED_HOSTS = originalAllowedHosts
  })

  it('accepts the website origin and explicitly configured CDN hosts', () => {
    expect(checkPublicVideoUrl('https://tbmgroup.ir/media/video.mp4').ok).toBe(true)
    expect(checkPublicVideoUrl('https://cdn.example.com/video.mp4').ok).toBe(true)
    expect(checkPublicVideoUrl('https://media.example.net/image.webp').ok).toBe(true)
  })

  it('rejects arbitrary hosts, local addresses, credentials and non-HTTPS URLs', () => {
    for (const value of [
      'https://attacker.example/file.mp4',
      'https://sub.cdn.example.com/file.mp4',
      'http://tbmgroup.ir/media/video.mp4',
      'https://localhost/media/video.mp4',
      'https://127.0.0.1/media/video.mp4',
      'https://[::1]/media/video.mp4',
      'https://user:password@tbmgroup.ir/media/video.mp4',
      'https://tbmgroup.ir:8443/media/video.mp4',
    ]) {
      expect(checkPublicVideoUrl(value).ok, value).toBe(false)
    }
  })
})

describe('always-on analytics privacy', () => {
  const originalSendBeacon = navigator.sendBeacon

  beforeEach(() => {
    vi.resetModules()
    window.localStorage.clear()
    // Force the fetch fallback so the request body is observable in jsdom.
    Object.defineProperty(navigator, 'sendBeacon', { configurable: true, value: undefined })
  })

  afterEach(() => {
    Object.defineProperty(navigator, 'sendBeacon', {
      configurable: true,
      value: originalSendBeacon,
    })
    vi.restoreAllMocks()
  })

  it('sends an event immediately without a consent choice', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true })
    vi.stubGlobal('fetch', fetchMock)

    const { trackEvent } = await import('@/lib/marketing/analytics')
    trackEvent('page_view', { path: '/fa' })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const request = fetchMock.mock.calls[0]?.[1] as RequestInit
    const body = JSON.parse(String(request.body))
    expect(body.consent).toBe(true)
  })

  it('does not send raw link destinations or search queries', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true })
    vi.stubGlobal('fetch', fetchMock)
    Object.defineProperty(document, 'referrer', {
      configurable: true,
      value: 'https://external.example/page?email=visitor@example.com',
    })

    const { trackEvent } = await import('@/lib/marketing/analytics')
    trackEvent('phone_click', {
      href: 'tel:+989123456789',
      url: 'https://example.com/contact?phone=989123456789',
      term: 'visitor@example.com',
      email: 'visitor@example.com',
      customerPhone: '+989123456789',
      text: 'Call us at +989123456789',
      track: 'header-phone',
    })

    const request = fetchMock.mock.calls[0]?.[1] as RequestInit
    const body = JSON.parse(String(request.body))
    expect(body.params.href).toBeUndefined()
    expect(body.params.url).toBeUndefined()
    expect(body.params.term).toBeUndefined()
    expect(body.params.email).toBeUndefined()
    expect(body.params.customerPhone).toBeUndefined()
    expect(body.params.text).toBeUndefined()
    expect(body.params.track).toBe('header-phone')
    expect(body.referrer).toBe('https://external.example')
  })

  it('sends an anonymous event after consent', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true })
    vi.stubGlobal('fetch', fetchMock)

    const { setAnalyticsConsent, trackEvent } = await import('@/lib/marketing/analytics')
    setAnalyticsConsent(true, true)
    trackEvent('page_view', { path: '/fa', email: 'customer@example.com' })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const request = fetchMock.mock.calls[0]?.[1] as RequestInit
    const body = JSON.parse(String(request.body))
    expect(body.event).toBe('page_view')
    expect(body.consent).toBe(true)
    expect(body.sessionId).toBeTruthy()
    expect(body.params.email).toBeUndefined()
    expect(body.params.path).toBe('/fa')
  })
})

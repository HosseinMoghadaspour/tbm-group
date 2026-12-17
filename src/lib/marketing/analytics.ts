export type MarketingEventName =
  | 'page_view'
  | 'cta_click'
  | 'form_start'
  | 'form_submit'
  | 'generate_lead'
  | 'chat_start'
  | 'chat_lead'
  | 'quote_request'
  | 'proforma_request'
  | 'whatsapp_click'
  | 'phone_click'
  | 'email_click'
  | 'file_download'
  | 'product_view'
  | 'newsletter_subscribe'
  | 'search'
  | 'consent_update'

type ConsentState = {
  analytics?: boolean
  marketing?: boolean
  decidedAt?: string
}

const CONSENT_KEY = 'tbm-consent-v1'
const SESSION_KEY = 'tbm-marketing-session'

export const CONSENT_EVENT = 'tbm-consent-change'

// Analytics is always on for this site; no cookie banner or prior consent is required.
export function hasAnalyticsConsent(): boolean {
  return true
}

export function setAnalyticsConsent(consent: boolean, marketing = false) {
  if (typeof window === 'undefined') return
  const state: ConsentState = {
    analytics: consent,
    marketing,
    decidedAt: new Date().toISOString(),
  }
  try {
    window.localStorage.setItem(CONSENT_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage failures; consent still applies for this page load.
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: state }))
}

export function getMarketingSessionId(): string {
  if (typeof window === 'undefined') return ''
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY)
    if (existing) return existing
    const generated =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : 'tbm-' + Date.now().toString(36) + Math.random().toString(36).slice(2)
    window.sessionStorage.setItem(SESSION_KEY, generated)
    return generated
  } catch {
    return 'tbm-' + Date.now().toString(36)
  }
}

function detectDevice(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop'
  const width = window.innerWidth
  if (width < 640) return 'mobile'
  if (width < 1024) return 'tablet'
  return 'desktop'
}

function getReferrerOrigin(): string {
  if (typeof document === 'undefined' || !document.referrer) return ''
  try {
    return new URL(document.referrer).origin
  } catch {
    return ''
  }
}

/**
 * Strips obvious personal data from event params before anything leaves the
 * browser. The server applies the same rule as a second line of defence.
 */
const PRIVATE_PARAM_KEYS = new Set([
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

const sanitizeParams = (params: Record<string, unknown>): Record<string, unknown> => {
  const clean: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(params)) {
    if (PRIVATE_PARAM_KEYS.has(key.toLowerCase())) continue
    if (typeof value === 'string') clean[key] = value.slice(0, 300)
    else if (typeof value === 'number' || typeof value === 'boolean' || value === null) {
      clean[key] = value
    }
  }
  return clean
}

/**
 * Sends an anonymous event to the first-party analytics endpoint. If external
 * GA/GTM is configured it is also pushed to the dataLayer. Analytics is always
 * accepted on this site; personal fields are stripped before sending.
 */
export function trackEvent(name: MarketingEventName, params: Record<string, unknown> = {}) {
  if (typeof window === 'undefined' || !hasAnalyticsConsent()) return

  const safeParams = sanitizeParams(params)
  const payload = {
    event: name,
    path: window.location.pathname,
    locale: document.documentElement.lang || 'fa',
    sessionId: getMarketingSessionId(),
    referrer: getReferrerOrigin(),
    deviceType: detectDevice(),
    params: safeParams,
    consent: true,
  }

  const dataLayer = (window as unknown as { dataLayer?: unknown[] }).dataLayer
  if (Array.isArray(dataLayer)) {
    dataLayer.push({ event: name, ...safeParams })
  }

  const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag
  if (typeof gtag === 'function') {
    gtag('event', name, {
      ...safeParams,
      page_path: window.location.pathname,
      language: document.documentElement.lang || 'fa',
    })
  }

  try {
    const body = JSON.stringify(payload)
    if (typeof navigator.sendBeacon === 'function') {
      navigator.sendBeacon('/api/analytics/event', new Blob([body], { type: 'application/json' }))
      return
    }
  } catch {
    // Fall through to fetch.
  }

  try {
    void fetch('/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    })
  } catch {
    // Analytics is best-effort and must never affect the UI.
  }
}

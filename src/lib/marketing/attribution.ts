export type MarketingAttribution = {
  source?: string
  medium?: string
  campaign?: string
  term?: string
  content?: string
  gclid?: string
  fbclid?: string
  referrer?: string
  landingPage?: string
  firstSource?: string
  firstMedium?: string
  firstCampaign?: string
  firstLandingPage?: string
  firstReferrer?: string
  capturedAt?: string
}

type StoredAttribution = {
  first?: MarketingAttribution
  last?: MarketingAttribution
}

const STORAGE_KEY = 'tbm-attribution-v1'
const MAX_TEXT = 300

const readStorage = (): StoredAttribution => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as StoredAttribution) : {}
  } catch {
    return {}
  }
}

const writeStorage = (value: StoredAttribution) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
  } catch {
    // Storage can be blocked in private mode; attribution is best-effort.
  }
}

const text = (value: string | null | undefined): string | undefined => {
  const trimmed = value?.trim()
  return trimmed ? trimmed.slice(0, MAX_TEXT) : undefined
}

const referrerSource = (referrer?: string): { source?: string; medium?: string } => {
  if (!referrer) return { source: 'direct', medium: 'none' }
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, '')
    if (/google\./i.test(host)) return { source: 'google', medium: 'organic' }
    if (/linkedin\./i.test(host)) return { source: 'linkedin', medium: 'organic' }
    if (/instagram\./i.test(host)) return { source: 'instagram', medium: 'organic' }
    if (/t\.me|telegram/i.test(host)) return { source: 'telegram', medium: 'social' }
    if (/youtube\.|youtu\.be/i.test(host)) return { source: 'youtube', medium: 'organic' }
    if (/aparat\./i.test(host)) return { source: 'aparat', medium: 'organic' }
    return { source: host, medium: 'referral' }
  } catch {
    return { source: 'referral', medium: 'referral' }
  }
}

/**
 * Captures first-touch and last-touch attribution from the current URL and
 * referrer. Call this once on every page load; it is idempotent.
 */
export function captureAttribution(): MarketingAttribution {
  if (typeof window === 'undefined') return {}

  const url = new URL(window.location.href)
  const params = url.searchParams
  const referrer = document.referrer || undefined
  const derived = referrerSource(referrer)

  const current: MarketingAttribution = {
    source: text(params.get('utm_source')) || derived.source,
    medium: text(params.get('utm_medium')) || derived.medium,
    campaign: text(params.get('utm_campaign')),
    term: text(params.get('utm_term')),
    content: text(params.get('utm_content')),
    gclid: text(params.get('gclid')),
    fbclid: text(params.get('fbclid')),
    referrer,
    landingPage: url.pathname,
    capturedAt: new Date().toISOString(),
  }

  const stored = readStorage()
  if (!stored.first) stored.first = { ...current }
  stored.last = { ...current }
  writeStorage(stored)
  return current
}

export function getAttribution(): MarketingAttribution {
  if (typeof window === 'undefined') return {}
  const stored = readStorage()
  const first = stored.first
  const last = stored.last
  if (!first && !last) return {}

  return {
    ...last,
    firstSource: first?.source,
    firstMedium: first?.medium,
    firstCampaign: first?.campaign,
    firstLandingPage: first?.landingPage,
    firstReferrer: first?.referrer,
  }
}

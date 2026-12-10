export type SanitizedAttribution = {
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

const FIELDS = [
  'source',
  'medium',
  'campaign',
  'term',
  'content',
  'gclid',
  'fbclid',
  'referrer',
  'landingPage',
  'firstSource',
  'firstMedium',
  'firstCampaign',
  'firstLandingPage',
  'firstReferrer',
  'capturedAt',
] as const

const asText = (value: unknown, max = 300): string | undefined =>
  typeof value === 'string' && value.trim() ? value.trim().slice(0, max) : undefined

/**
 * Accepts only the known anonymous attribution keys from the browser. No PII
 * or arbitrary user input is written into the marketing fields.
 */
export function sanitizeAttribution(value: unknown): SanitizedAttribution {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  const record = value as Record<string, unknown>
  const result: SanitizedAttribution = {}
  for (const key of FIELDS) {
    const text = asText(record[key], key.toLowerCase().includes('referrer') ? 500 : 300)
    if (text) result[key] = text
  }
  return result
}

export function leadAttributionFields(attribution: SanitizedAttribution) {
  const hasAny = Object.keys(attribution).length > 0
  if (!hasAny) return {}
  return {
    attributionSource: attribution.source,
    attributionMedium: attribution.medium,
    attributionCampaign: attribution.campaign,
    landingPage: attribution.landingPage,
    attribution,
  }
}

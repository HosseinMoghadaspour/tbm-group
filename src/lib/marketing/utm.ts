export type UtmInput = {
  baseUrl?: string
  path?: string
  source?: string
  medium?: string
  campaign?: string
  term?: string
  content?: string
}

const MAX_LENGTH = 200

const clean = (value?: string): string =>
  typeof value === 'string' ? value.trim().slice(0, MAX_LENGTH) : ''

/**
 * Builds a campaign URL with UTM parameters. Returns an empty string when the
 * base address is not a valid http(s) URL, so the caller can fail closed.
 */
export function buildUtmUrl(input: UtmInput): string {
  const base = clean(input.baseUrl) || 'https://tbmgroup.ir'
  const path = clean(input.path)

  let url: URL
  try {
    url = new URL(path || '/', base)
  } catch {
    return ''
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') return ''

  const params: Array<[string, string]> = [
    ['utm_source', clean(input.source)],
    ['utm_medium', clean(input.medium)],
    ['utm_campaign', clean(input.campaign)],
    ['utm_term', clean(input.term)],
    ['utm_content', clean(input.content)],
  ]

  for (const [key, value] of params) {
    if (value) url.searchParams.set(key, value)
    else url.searchParams.delete(key)
  }

  return url.toString()
}

export const utmPresets = [
  { key: 'linkedin', source: 'linkedin', medium: 'social', label: 'LinkedIn' },
  { key: 'instagram', source: 'instagram', medium: 'social', label: 'Instagram' },
  { key: 'telegram', source: 'telegram', medium: 'social', label: 'Telegram' },
  { key: 'google-ads', source: 'google', medium: 'cpc', label: 'Google Ads' },
  { key: 'email', source: 'newsletter', medium: 'email', label: 'Email' },
  { key: 'print', source: 'catalog', medium: 'qr', label: 'QR / Print' },
] as const

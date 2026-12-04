import type { Locale } from '@/i18n/routing'

/**
 * Keeps the company's published start year consistent across localized website
 * copy and previously seeded CMS content.
 *
 * The official year is Iranian calendar year 1386. The English/Arabic copy
 * uses 2007 as its Gregorian start-year label.
 */
export function normalizeOfficialStartYearText(value: string, locale: Locale): string {
  if (locale === 'fa') {
    return value
      .replace(/(از\s*سال\s*)۱۳۷۹/g, '$1۱۳۸۶')
      .replace(/(سال\s*آغاز\s*فعالیت\s*)۱۳۷۹/g, '$1۱۳۸۶')
      .replace(/(آغاز\s*فعالیت\s*از\s*)۱۳۷۹/g, '$1۱۳۸۶')
  }

  if (locale === 'ar') {
    return value
      .replace(/(منذ\\s*عام\\s*)2000\\b/g, (_, prefix: string) => prefix + '2007')
      .replace(/(نشاطها\\s*عام\\s*)2000\\b/g, (_, prefix: string) => prefix + '2007')
      .replace(/(تأسست\\s*عام\\s*)2000\\b/g, (_, prefix: string) => prefix + '2007')
  }

  return value
    .replace(/(Since\\s+)2000\\b/gi, (_, prefix: string) => prefix + '2007')
    .replace(/(began operations in\\s+)2000\\b/gi, (_, prefix: string) => prefix + '2007')
    .replace(/(Founded in\\s+)2000\\b/gi, (_, prefix: string) => prefix + '2007')
    .replace(/(Established in\\s+)2000\\b/gi, (_, prefix: string) => prefix + '2007')
}

export function normalizeOfficialStartYearValue(value: unknown, locale: Locale): unknown {
  if (typeof value === 'string') {
    if (locale === 'fa' && value.trim() === '۱۳۷۹') return '۱۳۸۶'
    if (locale !== 'fa' && value.trim() === '2000') return '2007'
    return normalizeOfficialStartYearText(value, locale)
  }

  if (Array.isArray(value)) {
    return value.map((item) => normalizeOfficialStartYearValue(item, locale))
  }

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, item]) => [
        key,
        normalizeOfficialStartYearValue(item, locale),
      ]),
    )
  }

  return value
}

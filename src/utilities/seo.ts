import type { Metadata } from 'next'

import { routing, type Locale } from '@/i18n/routing'
import { getServerSideURL } from './getURL'

export const SITE_LOCALES = routing.locales

export const hreflangFor = (locale: Locale): string => (locale === 'fa' ? 'fa-IR' : locale)

/** Normalizes a route so it always starts with `/` and never ends with `/`. */
export const normalizeRoutePath = (path = ''): string => {
  const trimmed = String(path || '').trim()
  if (!trimmed || trimmed === '/') return ''
  const withLeadingSlash = trimmed.startsWith('/') ? trimmed : '/' + trimmed
  return withLeadingSlash.replace(/\/+$/, '')
}

export const localizedPath = (locale: Locale, path = ''): string =>
  '/' + locale + normalizeRoutePath(path)

export const absoluteUrl = (path = ''): string => {
  const value = String(path || '').trim()
  if (/^https?:\/\//i.test(value)) return value
  const base = getServerSideURL().replace(/\/+$/, '')
  const normalized = value.startsWith('/') ? value : '/' + value
  return base + (normalized === '/' ? '' : normalized)
}

export const localizedUrl = (locale: Locale, path = ''): string =>
  absoluteUrl(localizedPath(locale, path))

const normalizeLocales = (availableLocales?: Iterable<Locale>): Locale[] => {
  const allowed = new Set<Locale>(availableLocales ?? routing.locales)
  return routing.locales.filter((locale) => allowed.has(locale))
}

/**
 * Builds absolute canonical and hreflang alternates. Only locales with a valid
 * translation are exposed, so fallback locales are never advertised to search
 * engines or AI crawlers.
 */
export const buildAlternates = ({
  locale,
  path = '',
  availableLocales,
}: {
  locale: Locale
  path?: string
  availableLocales?: Iterable<Locale>
}): { canonical: string; languages: Record<string, string> } => {
  const translations = normalizeLocales(
    availableLocales ? [...availableLocales, locale] : undefined,
  )
  const languages: Record<string, string> = {}
  for (const code of translations) {
    languages[hreflangFor(code)] = localizedUrl(code, path)
  }
  const defaultLocale = translations.includes('fa') ? 'fa' : translations[0] ?? 'fa'
  languages['x-default'] = localizedUrl(defaultLocale, path)
  return {
    canonical: localizedUrl(locale, path),
    languages,
  }
}

/** Builds xhtml:link alternate refs for sitemap entries. */
export const buildSitemapAlternateRefs = (
  path: string,
  availableLocales?: Iterable<Locale>,
): { href: string; hreflang: string }[] => {
  const translations = normalizeLocales(availableLocales)
  if (!translations.length) return []
  const defaultLocale = translations.includes('fa') ? 'fa' : translations[0]
  return [
    ...translations.map((locale) => ({
      href: localizedUrl(locale, path),
      hreflang: hreflangFor(locale),
    })),
    { href: localizedUrl(defaultLocale, path), hreflang: 'x-default' },
  ]
}

export const schemaLanguage = (locale: Locale): string => (locale === 'fa' ? 'fa-IR' : locale)

export const openGraphLocale = (locale: Locale): string =>
  locale === 'fa' ? 'fa_IR' : locale === 'ar' ? 'ar_AR' : 'en_US'

export const openGraphAlternateLocales = (
  locale: Locale,
  availableLocales?: Iterable<Locale>,
): string[] =>
  normalizeLocales(availableLocales ? [...availableLocales, locale] : undefined)
    .filter((item) => item !== locale)
    .map(openGraphLocale)

/**
 * Default indexing policy for every public page. Keeping the googleBot
 * directives here ensures page-level metadata never silently drops the
 * large-image / full-snippet permissions that search and answer engines use.
 */
export const INDEX_ROBOTS: NonNullable<Metadata['robots']> = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    'max-image-preview': 'large',
    'max-snippet': -1,
    'max-video-preview': -1,
  },
}

export const NOINDEX_ROBOTS: NonNullable<Metadata['robots']> = {
  index: false,
  follow: true,
  googleBot: {
    index: false,
    follow: true,
  },
}

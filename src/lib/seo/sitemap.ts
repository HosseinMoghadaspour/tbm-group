import type { ISitemapField, IVideoEntry } from 'next-sitemap'

import { routing, type Locale } from '@/i18n/routing'
import { buildSitemapAlternateRefs, localizedUrl } from '@/utilities/seo'

export const POSTS_PER_PAGE = 9

export type LocalizedSitemapEntry = {
  slug: string
  locales: Locale[]
  updatedAt?: string | null
}

export type VideoSitemapLocaleMeta = {
  title: string
  description?: string | null
  thumbnailUrl?: string | null
  contentUrl?: string | null
  duration?: number | null
  publishedAt?: string | null
}

export type VideoSitemapEntry = LocalizedSitemapEntry & {
  meta: Partial<Record<Locale, VideoSitemapLocaleMeta>>
}

const toSafeUrl = (value?: string | null): URL | null => {
  if (!value) return null
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url : null
  } catch {
    return null
  }
}

/**
 * Builds localized article URLs plus paginated archive URLs for every locale
 * where the page actually exists (based on the number of published entries).
 */
export function buildPostsSitemapFields(entries: LocalizedSitemapEntry[]): ISitemapField[] {
  const fields: ISitemapField[] = []
  const totals: Record<Locale, number> = { fa: 0, en: 0, ar: 0 }
  const latest: Partial<Record<Locale, string>> = {}

  for (const entry of entries) {
    if (!entry?.slug || !entry.locales?.length) continue
    const available = routing.locales.filter((locale) => entry.locales.includes(locale))
    if (!available.length) continue
    const route = '/posts/' + entry.slug
    const alternateRefs = buildSitemapAlternateRefs(route, available)
    for (const locale of available) {
      totals[locale] += 1
      if (entry.updatedAt && (!latest[locale] || entry.updatedAt > latest[locale]!)) {
        latest[locale] = entry.updatedAt
      }
      fields.push({
        loc: localizedUrl(locale, route),
        ...(entry.updatedAt ? { lastmod: entry.updatedAt } : {}),
        alternateRefs,
      })
    }
  }

  const maxPages = Math.max(
    1,
    ...routing.locales.map((locale) => Math.ceil(totals[locale] / POSTS_PER_PAGE)),
  )
  for (let page = 2; page <= maxPages; page += 1) {
    const available = routing.locales.filter(
      (locale) => totals[locale] > (page - 1) * POSTS_PER_PAGE,
    )
    if (!available.length) continue
    const route = `/posts/page/${page}`
    const alternateRefs = buildSitemapAlternateRefs(route, available)
    for (const locale of available) {
      fields.push({
        loc: localizedUrl(locale, route),
        ...(latest[locale] ? { lastmod: latest[locale] } : {}),
        alternateRefs,
      })
    }
  }

  return fields
}

/**
 * Builds the localized video sitemap with the Google video extension fields
 * (thumbnail, content URL, duration and publication date) for each locale.
 */
export function buildVideoSitemapFields(entries: VideoSitemapEntry[]): ISitemapField[] {
  const fields: ISitemapField[] = []

  for (const entry of entries) {
    if (!entry?.slug || !entry.locales?.length) continue
    const available = routing.locales.filter((locale) => entry.locales.includes(locale))
    if (!available.length) continue
    const route = '/videos/' + entry.slug
    const alternateRefs = buildSitemapAlternateRefs(route, available)

    for (const locale of available) {
      const meta = entry.meta?.[locale]
      const thumbnailLoc = toSafeUrl(meta?.thumbnailUrl)
      const contentLoc = toSafeUrl(meta?.contentUrl)
      const playerLoc = toSafeUrl(localizedUrl(locale, route))
      let video: IVideoEntry | undefined

      if (meta?.title && thumbnailLoc && (contentLoc || playerLoc)) {
        video = {
          title: meta.title,
          thumbnailLoc,
          description: meta.description || meta.title,
          ...(contentLoc ? { contentLoc } : playerLoc ? { playerLoc } : {}),
          ...(typeof meta.duration === 'number' && meta.duration > 0
            ? { duration: Math.round(meta.duration) }
            : {}),
          ...(meta.publishedAt ? { publicationDate: meta.publishedAt } : {}),
          familyFriendly: true,
          uploader: { name: 'TBM Industrial Group' },
        }
      }

      fields.push({
        loc: localizedUrl(locale, route),
        ...(entry.updatedAt ? { lastmod: entry.updatedAt } : {}),
        alternateRefs,
        ...(video ? { videos: [video] } : {}),
      })
    }
  }

  return fields
}

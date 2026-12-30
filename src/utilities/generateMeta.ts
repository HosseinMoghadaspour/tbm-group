import type { Metadata } from 'next'
import type { Media, Page, Post, Config } from '../payload-types'
import type { Locale } from '@/i18n/routing'
import { mergeOpenGraph, resolveSocialImage } from './mergeOpenGraph'
import {
  buildAlternates,
  INDEX_ROBOTS,
  localizedUrl,
  NOINDEX_ROBOTS,
  openGraphAlternateLocales,
  openGraphLocale,
} from './seo'
import { getServerSideURL } from './getURL'
import { withBrand } from './seoTitle'

const extractText = (value: unknown): string => {
  if (typeof value === 'string') return value
  if (Array.isArray(value)) {
    return value.map(extractText).filter(Boolean).join(' ')
  }
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    if (typeof record.text === 'string') return record.text
    return Object.values(record).map(extractText).filter(Boolean).join(' ')
  }
  return ''
}

const createExcerpt = (content: unknown): string =>
  extractText(content).replace(/\s+/g, ' ').trim().split(' ').slice(0, 28).join(' ')

const fallbackImage = new URL('/og/tbm-og.png', getServerSideURL()).toString()

const getImageURL = (image?: Media | Config['db']['defaultIDType'] | null) => {
  if (image && typeof image === 'object' && 'url' in image && image.url) {
    const ogUrl = image.sizes?.og?.url || image.url
    return new URL(ogUrl, getServerSideURL()).toString()
  }
  return fallbackImage
}

export const generateMeta = async (args: {
  doc: Partial<Page> | Partial<Post> | null
  locale?: Locale
  pathname?: string
  availableLocales?: Iterable<Locale>
}): Promise<Metadata> => {
  const { doc, locale, pathname, availableLocales } = args
  const image = getImageURL(doc?.meta?.image)
  const socialImage = resolveSocialImage(image)
  const title = doc?.meta?.title || doc?.title || 'TBM Group'
  const pageContent =
    doc && 'content' in doc
      ? doc.content
      : doc && 'layout' in doc
        ? doc.layout
        : undefined
  const contentExcerpt = pageContent ? createExcerpt(pageContent) : ''
  const description =
    doc?.meta?.description ||
    contentExcerpt ||
    (locale === 'en'
      ? 'TBM Industrial Group — power electronics, voltage stabilizers and UPS systems.'
      : locale === 'ar'
        ? 'مجموعة TBM الصناعية — إلكترونيات القدرة ومثبتات الجهد وأنظمة UPS.'
        : 'گروه صنعتی TBM؛ تجهیزات الکترونیک قدرت، استابلایزر و UPS.')
  const isArticle = Boolean(doc && 'content' in doc)

  const routePath = pathname && locale
    ? pathname.replace(new RegExp('^/' + locale + '(?=/|$)'), '') || ''
    : pathname || ''
  const alternates = pathname && locale
    ? buildAlternates({ locale, path: routePath, availableLocales })
    : undefined
  const canonicalUrl =
    pathname && locale ? localizedUrl(locale, routePath) : getServerSideURL()
  const postDoc = isArticle ? (doc as Partial<Post>) : null
  const authorNames = (postDoc?.populatedAuthors ?? [])
    .map((author) =>
      author && typeof author === 'object' && 'name' in author
        ? String((author as { name?: unknown }).name || '').trim()
        : '',
    )
    .filter(Boolean)
  const categoryNames = (postDoc?.categories ?? [])
    .map((category) =>
      category && typeof category === 'object' && 'title' in category
        ? String((category as { title?: unknown }).title || '').trim()
        : '',
    )
    .filter(Boolean)
  const resolvedLocale = locale ?? 'fa'

  return {
    metadataBase: new URL(getServerSideURL()),
    title: { absolute: withBrand(String(title)) },
    description,
    ...(isArticle && categoryNames.length ? { keywords: categoryNames } : {}),
    alternates,
    openGraph: mergeOpenGraph({
      type: isArticle ? 'article' : 'website',
      locale: openGraphLocale(resolvedLocale),
      alternateLocale: openGraphAlternateLocales(resolvedLocale, availableLocales),
      description,
      images: [{ url: image, alt: String(doc?.title || 'TBM Group') }],
      title,
      url: canonicalUrl,
      ...(postDoc
        ? {
            publishedTime: postDoc.publishedAt || postDoc.createdAt || undefined,
            modifiedTime: postDoc.updatedAt || undefined,
            authors: authorNames.length ? authorNames : undefined,
            section: categoryNames[0],
            tags: categoryNames.length ? categoryNames : undefined,
          }
        : {}),
    }),
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [socialImage],
    },
    robots: doc ? INDEX_ROBOTS : NOINDEX_ROBOTS,
  }
}

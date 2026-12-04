import type { Metadata } from 'next'
import type { Media, Page, Post, Config } from '../payload-types'
import type { Locale } from '@/i18n/routing'
import { mergeOpenGraph } from './mergeOpenGraph'
import { getServerSideURL } from './getURL'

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

const fallbackImage =
  'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=1200&q=85'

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
}): Promise<Metadata> => {
  const { doc, locale, pathname } = args
  const image = getImageURL(doc?.meta?.image)
  // Payload SEO fields are shared across locales in this project; use localized document titles outside Persian.
  const title =
    locale && locale !== 'fa'
      ? doc?.title || 'TBM Group'
      : doc?.meta?.title || doc?.title || 'TBM Group'
  const pageContent =
    doc && 'content' in doc
      ? doc.content
      : doc && 'layout' in doc
        ? doc.layout
        : undefined
  const contentExcerpt = pageContent ? createExcerpt(pageContent) : ''
  const description =
    locale && locale !== 'fa'
      ? contentExcerpt ||
        doc?.meta?.description ||
        (doc?.title
          ? String(doc.title) + ' | TBM Group'
          : 'TBM Industrial Group — power electronics, voltage stabilizers and UPS systems.')
      : doc?.meta?.description ||
        contentExcerpt ||
        (doc?.title
          ? String(doc.title) + ' | TBM Group'
          : 'گروه صنعتی TBM؛ تجهیزات الکترونیک قدرت، استابلایزر و UPS.')
  const isArticle = Boolean(doc && 'content' in doc)

  const alternates =
    pathname && locale
      ? {
          canonical: pathname,
          languages: {
            'fa-IR': pathname.replace('/' + locale + '/', '/fa/'),
            en: pathname.replace('/' + locale + '/', '/en/'),
            ar: pathname.replace('/' + locale + '/', '/ar/'),
            'x-default': pathname.replace('/' + locale + '/', '/fa/'),
          },
        }
      : undefined

  return {
    title,
    description,
    alternates,
    openGraph: mergeOpenGraph({
      type: isArticle ? 'article' : 'website',
      description,
      images: [{ url: image, alt: String(doc?.title || 'TBM Group') }],
      title,
      url: pathname ? new URL(pathname, getServerSideURL()).toString() : getServerSideURL(),
    }),
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
    robots: { index: Boolean(doc), follow: true },
  }
}

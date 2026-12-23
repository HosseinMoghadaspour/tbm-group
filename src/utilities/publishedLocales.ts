import type { Payload } from 'payload'
import { routing, type Locale } from '@/i18n/routing'
import { defaultPostSlugs } from '@/data/defaultPosts'
import { defaultVideoSlugs } from '@/data/defaultVideos'
import { defaultPresentationSlugs } from '@/data/defaultPresentations'
import { productCatalog } from '@/data/marketing'

type QueryArgs = {
  collection: string
  depth?: number
  draft?: boolean
  select?: Record<string, boolean>
  where: (locale: Locale) => Record<string, unknown>
}

const asPayloadDocs = (payload: Payload, args: Record<string, unknown>) => {
  const find = payload.find as unknown as (
    input: Record<string, unknown>,
  ) => Promise<{ docs?: Record<string, unknown>[] }>
  return find.call(payload, args).then((result) => result.docs ?? [])
}

/**
 * Lists the locales where a public document really exists. Fallback content
 * from another locale is never counted.
 */
const localesWithDocument = async (
  payload: Payload,
  query: QueryArgs,
  isPublished: (doc: Record<string, unknown>) => boolean,
): Promise<Locale[]> => {
  const available = await Promise.all(
    routing.locales.map(async (locale) => {
      try {
        const docs = await asPayloadDocs(payload, {
          collection: query.collection,
          depth: query.depth ?? 0,
          ...(query.draft === undefined ? {} : { draft: query.draft }),
          fallbackLocale: false,
          limit: 1,
          locale,
          overrideAccess: false,
          pagination: false,
          select: query.select,
          where: query.where(locale),
        })
        return docs[0] ? isPublished(docs[0]) : false
      } catch {
        return false
      }
    }),
  )

  return routing.locales.filter((_, index) => available[index])
}

export async function getPublishedPostLocales(payload: Payload, slug: string): Promise<Locale[]> {
  if (defaultPostSlugs.includes(slug)) return [...routing.locales]
  return localesWithDocument(
    payload,
    {
      collection: 'posts',
      draft: false,
      select: { title: true, content: true },
      where: () => ({
        and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }],
      }),
    },
    (doc) =>
      typeof doc.title === 'string' && Boolean(doc.title.trim()) && Boolean(doc.content),
  )
}

export async function getPublishedVideoLocales(payload: Payload, slug: string): Promise<Locale[]> {
  if (defaultVideoSlugs.includes(slug)) return [...routing.locales]
  return localesWithDocument(
    payload,
    {
      collection: 'videos',
      draft: false,
      select: { title: true, video: true },
      where: (locale) => ({
        and: [
          { slug: { equals: slug } },
          { _status: { equals: 'published' } },
          { locale: { equals: locale } },
        ],
      }),
    },
    (doc) => typeof doc.title === 'string' && Boolean(doc.title.trim()) && Boolean(doc.video),
  )
}

export async function getPublishedPresentationLocales(
  payload: Payload,
  slug: string,
): Promise<Locale[]> {
  if (defaultPresentationSlugs.includes(slug)) return [...routing.locales]
  return localesWithDocument(
    payload,
    {
      collection: 'presentations',
      select: { title: true },
      where: (locale) => ({
        and: [{ slug: { equals: slug } }, { locale: { equals: locale } }],
      }),
    },
    (doc) => typeof doc.title === 'string' && Boolean(doc.title.trim()),
  )
}

export async function getPublishedProductLocales(
  payload: Payload | null,
  slug: string,
): Promise<Locale[]> {
  const available = await Promise.all(
    routing.locales.map(async (locale) => {
      if ((productCatalog[locale] ?? []).some((product) => product.slug === slug)) return true
      if (!payload) return false
      try {
        const docs = await asPayloadDocs(payload, {
          collection: 'products',
          depth: 0,
          fallbackLocale: false,
          limit: 1,
          locale,
          overrideAccess: false,
          pagination: false,
          select: { content: true },
          where: {
            and: [{ slug: { equals: slug } }, { isActive: { equals: true } }],
          },
        })
        const content = docs[0]?.content
        if (!content || typeof content !== 'object') return false
        const record = content as Record<string, unknown>
        return Boolean(
          typeof record.title === 'string' &&
            record.title.trim() &&
            typeof record.excerpt === 'string' &&
            record.excerpt.trim(),
        )
      } catch {
        return false
      }
    }),
  )

  return routing.locales.filter((_, index) => available[index])
}

export async function getPublishedPageLocales(payload: Payload, slug: string): Promise<Locale[]> {
  return localesWithDocument(
    payload,
    {
      collection: 'pages',
      draft: false,
      select: { title: true, layout: true, hero: true },
      where: () => ({
        and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }],
      }),
    },
    (doc) =>
      typeof doc.title === 'string' &&
      Boolean(doc.title.trim()) &&
      Boolean(doc.layout) &&
      Boolean(doc.hero),
  )
}

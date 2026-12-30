import { getPayload } from 'payload'
import config from '@payload-config'
import type { Category, Media, Post } from '@/payload-types'
import { routing, type Locale } from '@/i18n/routing'
import {
  POSTS_PER_PAGE,
  type LocalizedSitemapEntry,
  type VideoSitemapEntry,
  type VideoSitemapLocaleMeta,
} from '@/lib/seo/sitemap'
import { getServerSideURL } from './getURL'
import { getDefaultCategories, getDefaultPosts, getDefaultPostBySlug, defaultPostSlugs, defaultCategorySlugs } from '@/data/defaultPosts'
import { getDefaultVideos, getDefaultVideoBySlug, defaultVideoSlugs } from '@/data/defaultVideos'
import { getDefaultPresentations, getDefaultPresentationBySlug, defaultPresentationSlugs, type DefaultPresentationDoc } from '@/data/defaultPresentations'
import {
  getPublishedPostLocales,
  getPublishedPresentationLocales,
  getPublishedVideoLocales,
} from './publishedLocales'

export { POSTS_PER_PAGE }
export type { LocalizedSitemapEntry, VideoSitemapEntry }

export type ArchivePost = Pick<Post, 'id' | 'title' | 'slug' | 'categories' | 'meta' | 'heroImage' | 'publishedAt'> & {
  createdAt?: string | null
  updatedAt?: string | null
}

export type ArchiveCategory = Pick<Category, 'id' | 'title' | 'slug'>

export type ArchiveVideo = {
  id: number
  alt?: string | null
  url?: string | null
  mimeType?: string | null
  filename?: string | null
  thumbnailURL?: string | null
}

export type ArchiveVideoDoc = {
  id: number
  slug: string
  title: string
  description?: string | null
  video?: (number | Media) | null
  poster?: (number | Media) | null
  duration?: number | null
  aspectRatio?: string | null
  locale?: string | null
  featured?: boolean | null
  publishedAt?: string | null
  createdAt?: string | null
  updatedAt?: string | null
  aiGenerated?: boolean | null
  aiTool?: string | null
  _status?: string | null
}

export type ArchivePresentation = {
  id: number
  title: string
  slug: string
  description?: string | null
  locale?: string | null
  file?: (number | Media) | null
  coverImage?: (number | Media) | null
  relatedPost?: { slug?: string | null; title?: string | null } | number | null
  publishedAt?: string | null
  createdAt?: string | null
  updatedAt?: string | null
}

export type PostsArchiveData = {
  categories: ArchiveCategory[]
  posts: ArchivePost[]
  directoryPosts: ArchivePost[]
  videos: ArchiveVideo[]
  page: number
  totalPages: number
  totalDocs: number
  categorySlug: string
  query: string
}

const normalizeText = (value: unknown) =>
  String(value ?? '')
    .toLocaleLowerCase()
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[أإآ]/g, 'ا')
    .replace(/\u200c/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const dateValue = (value: unknown): number => {
  if (typeof value !== 'string' || !value) return 0
  const parsed = Date.parse(value)
  return Number.isFinite(parsed) ? parsed : 0
}

const sortByDateDesc = <T extends { publishedAt?: string | null; createdAt?: string | null; updatedAt?: string | null }>(
  items: T[],
): T[] =>
  [...items].sort(
    (a, b) =>
      dateValue(b.publishedAt || b.createdAt || b.updatedAt) -
      dateValue(a.publishedAt || a.createdAt || a.updatedAt),
  )

const getCategorySlugs = (post: ArchivePost): string[] =>
  (post.categories || [])
    .map((item) => (item && typeof item === 'object' ? item : null))
    .filter((item): item is Category => Boolean(item && item.slug))
    .map((item) => String(item.slug))

const matchesQuery = (post: ArchivePost, query: string) => {
  const normalizedQuery = normalizeText(query)
  if (!normalizedQuery) return true
  const haystack = normalizeText(
    [post.title, post.meta?.title, post.meta?.description].filter(Boolean).join(' '),
  )
  return normalizedQuery.split(' ').every((term) => haystack.includes(term))
}

type PayloadLike = {
  find: (args: Record<string, unknown>) => Promise<{ docs: Record<string, unknown>[] }>
}

async function tryFind(payload: unknown, args: Record<string, unknown>) {
  try {
    const result = await (payload as PayloadLike).find(args)
    return result.docs ?? []
  } catch {
    return []
  }
}

async function loadArchiveBase(locale: Locale) {
  let payload: unknown = null
  try {
    payload = await getPayload({ config })
  } catch {
    // Database unavailable: continue with bundled defaults.
    payload = null
  }
  const [rawCategories, rawPosts] = await Promise.all([
    tryFind(payload, {
      collection: 'categories',
      depth: 0,
      limit: 100,
      locale,
      overrideAccess: false,
      pagination: false,
      select: { title: true, slug: true },
    }),
    tryFind(payload, {
      collection: 'posts',
      depth: 1,
      limit: 200,
      locale,
      fallbackLocale: false,
      overrideAccess: false,
      pagination: false,
      sort: '-publishedAt',
      select: { title: true, slug: true, categories: true, meta: true, heroImage: true, publishedAt: true, createdAt: true, updatedAt: true },
    }),
  ])
  const dbCategories = rawCategories as unknown as Category[]
  const dbPosts = (rawPosts as unknown as ArchivePost[]).filter((post) =>
    Boolean(post?.slug && typeof post.title === 'string' && post.title.trim()),
  )

  const mergedCategoryMap = new Map<string, ArchiveCategory>()
  for (const category of getDefaultCategories(locale)) {
    mergedCategoryMap.set(category.slug, { id: category.id, title: category.title, slug: category.slug })
  }
  for (const category of dbCategories) {
    if (category && category.slug) {
      mergedCategoryMap.set(category.slug, category)
    }
  }
  const categories = [...mergedCategoryMap.values()]

  const dbSlugs = new Set(dbPosts.map((post) => post.slug).filter(Boolean))
  const defaults = getDefaultPosts(locale)

  const normalizedDbPosts = dbPosts.map((post) => {
    const normalizedCategories = (post.categories || [])
      .map((item) => (item && typeof item === 'object' ? mergedCategoryMap.get(String(item.slug)) : null))
      .filter((item): item is ArchiveCategory => Boolean(item))
    return { ...post, categories: normalizedCategories } as unknown as ArchivePost
  })

  const normalizedDefaultPosts = defaults.map((post) => {
    const normalizedCategories = (post.categories || [])
      .map((item) => (item && typeof item === 'object' ? mergedCategoryMap.get(String(item.slug)) : null))
      .filter((item): item is ArchiveCategory => Boolean(item))
    return { ...post, categories: normalizedCategories } as unknown as ArchivePost
  })

  const mergedPosts = sortByDateDesc([
    ...normalizedDbPosts,
    ...normalizedDefaultPosts.filter((post) => !dbSlugs.has(post.slug)),
  ])

  return { payload, categories, mergedPosts }
}

export async function getPostsArchiveData(args: {
  locale: Locale
  query: string
  categorySlug: string
  page: number
  perPage?: number
}): Promise<PostsArchiveData> {
  const { locale, query, categorySlug, page } = args
  const perPage = args.perPage ?? POSTS_PER_PAGE
  const { payload, categories, mergedPosts } = await loadArchiveBase(locale)

  const selectedCategory = categories.find((category) => category.slug === categorySlug)
  const filtered = mergedPosts.filter((post) => {
    if (!matchesQuery(post, query)) return false
    if (selectedCategory && !getCategorySlugs(post).includes(selectedCategory.slug)) return false
    return true
  })

  const totalDocs = filtered.length
  const totalPages = Math.max(1, Math.ceil(totalDocs / perPage))
  const safePage = Math.max(1, page)
  const posts = filtered.slice((safePage - 1) * perPage, safePage * perPage)

  // Video strip on the articles page: CMS media videos first, then bundled defaults.
  const mediaDocs = await tryFind(payload, {
    collection: 'media',
    depth: 0,
    limit: 40,
    page: 1,
    sort: '-createdAt',
    overrideAccess: false,
    where: { mimeType: { like: 'video' } },
    select: { alt: true, url: true, mimeType: true, filename: true, thumbnailURL: true },
  })

  const cmsVideos: ArchiveVideo[] = mediaDocs
    .filter((item) => String(item.mimeType || '').startsWith('video/') && item.url)
    .map((item) => ({
      id: Number(item.id),
      alt: (item.alt as string) || null,
      url: item.url as string,
      mimeType: (item.mimeType as string) || 'video/mp4',
      filename: (item.filename as string) || null,
      thumbnailURL: (item.thumbnailURL as string) || null,
    }))

  const defaultVideos: ArchiveVideo[] = getDefaultVideos(locale).map((video) => ({
    id: video.id,
    alt: video.title,
    url: video.video.url,
    mimeType: video.video.mimeType || 'video/mp4',
    filename: video.video.filename || null,
    thumbnailURL: video.poster.url,
  }))

  const seenVideoUrls = new Set(cmsVideos.map((video) => video.url))
  const videos = [...cmsVideos, ...defaultVideos.filter((video) => !seenVideoUrls.has(video.url))]

  return {
    categories,
    posts: posts as ArchivePost[],
    directoryPosts: mergedPosts,
    videos,
    page: safePage,
    totalPages,
    totalDocs,
    categorySlug: selectedCategory?.slug || '',
    query,
  }
}

/**
 * Lists locales whose unfiltered article archive actually has the requested
 * page. Paginated hreflang alternates must only point to pages that exist.
 */
export async function getAvailablePostsPageLocales(page: number): Promise<Locale[]> {
  if (!Number.isInteger(page) || page < 1) return []
  const available = await Promise.all(
    routing.locales.map(async (locale) => {
      const { mergedPosts } = await loadArchiveBase(locale)
      const totalPages = Math.max(1, Math.ceil(mergedPosts.length / POSTS_PER_PAGE))
      return page <= totalPages
    }),
  )
  return routing.locales.filter((_, index) => available[index])
}

export async function getArchivePostBySlug(
  slug: string,
  locale: Locale,
  draft = false,
): Promise<Post | null> {
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'posts',
      draft,
      limit: 1,
      locale,
      fallbackLocale: false,
      depth: 2,
      overrideAccess: draft,
      pagination: false,
      where: {
        and: [
          { slug: { equals: slug } },
          ...(draft ? [] : [{ _status: { equals: 'published' as const } }]),
        ],
      },
    })
    const found = (result.docs?.[0] as Post | undefined) || null
    if (
      found &&
      typeof found.title === 'string' &&
      found.title.trim() &&
      found.content &&
      typeof found.content === 'object'
    ) {
      return found
    }
  } catch {
    // Fall through to bundled default articles.
  }
  if (draft) return null
  return getDefaultPostBySlug(slug, locale)
}

/**
 * Lists locales that have a real translation of a published article. Default
 * bundled articles ship with all three translations; CMS-only translations are
 * checked with fallback disabled so untranslated locales are never advertised.
 */
export async function getAvailablePostLocales(slug: string): Promise<Locale[]> {
  if (defaultPostSlugs.includes(slug)) return [...routing.locales]

  try {
    const payload = await getPayload({ config })
    return await getPublishedPostLocales(payload, slug)
  } catch {
    // Database unavailable: no CMS translation can be advertised.
    return []
  }
}

export async function getArchiveVideos(locale: Locale): Promise<ArchiveVideoDoc[]> {
  let cmsVideos: ArchiveVideoDoc[] = []
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'videos',
      where: {
        and: [
          { _status: { equals: 'published' } },
          { locale: { equals: locale } },
        ],
      },
      locale,
      fallbackLocale: false,
      depth: 1,
      limit: 60,
      sort: '-publishedAt',
      overrideAccess: false,
    })
    cmsVideos = (result.docs as unknown as ArchiveVideoDoc[]).filter((video) =>
      Boolean(video?.slug && typeof video.title === 'string' && video.title.trim()),
    )
  } catch {
    cmsVideos = []
  }

  const cmsSlugs = new Set(cmsVideos.map((video) => video.slug).filter(Boolean))
  const merged = sortByDateDesc([
    ...cmsVideos,
    ...getDefaultVideos(locale).filter((video) => !cmsSlugs.has(video.slug)),
  ])
  return merged as ArchiveVideoDoc[]
}

export async function getArchiveVideoBySlug(slug: string, locale: Locale): Promise<ArchiveVideoDoc | null> {
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'videos',
      where: {
        and: [
          { slug: { equals: slug } },
          { _status: { equals: 'published' } },
          { locale: { equals: locale } },
        ],
      },
      locale,
      fallbackLocale: false,
      depth: 1,
      limit: 1,
      overrideAccess: false,
    })
    const found = (result.docs?.[0] as unknown as ArchiveVideoDoc | undefined) || null
    if (
      found &&
      typeof found.title === 'string' &&
      found.title.trim() &&
      found.video &&
      (typeof found.video === 'number' || typeof found.video === 'object')
    ) {
      return found
    }
  } catch {
    // Fall through to bundled default videos.
  }
  return getDefaultVideoBySlug(slug, locale)
}

export async function getAvailableVideoLocales(slug: string): Promise<Locale[]> {
  if (defaultVideoSlugs.includes(slug)) return [...routing.locales]

  try {
    const payload = await getPayload({ config })
    return await getPublishedVideoLocales(payload, slug)
  } catch {
    // Database unavailable: no CMS translation can be advertised.
    return []
  }
}

export async function getPresentationsCatalog(locale: Locale): Promise<ArchivePresentation[]> {
  let cmsPresentations: ArchivePresentation[] = []
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'presentations',
      depth: 1,
      limit: 60,
      sort: '-publishedAt',
      locale,
      fallbackLocale: false,
      overrideAccess: false,
      where: { locale: { equals: locale } },
    })
    cmsPresentations = (result.docs as unknown as ArchivePresentation[]).filter((item) =>
      Boolean(item?.slug && typeof item.title === 'string' && item.title.trim()),
    )
  } catch {
    cmsPresentations = []
  }

  const cmsSlugs = new Set(cmsPresentations.map((item) => item.slug).filter(Boolean))
  return sortByDateDesc([
    ...cmsPresentations,
    ...(getDefaultPresentations(locale) as unknown as ArchivePresentation[]).filter(
      (item) => !cmsSlugs.has(item.slug),
    ),
  ])
}

export async function getPresentationBySlug(
  slug: string,
  locale: Locale,
): Promise<ArchivePresentation | null> {
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'presentations',
      depth: 1,
      limit: 1,
      locale,
      fallbackLocale: false,
      overrideAccess: false,
      pagination: false,
      where: {
        and: [
          { slug: { equals: slug } },
          { locale: { equals: locale } },
        ],
      },
    })
    const found = (result.docs?.[0] as unknown as ArchivePresentation | undefined) || null
    if (found && typeof found.title === 'string' && found.title.trim()) return found
  } catch {
    // Fall through to bundled default presentations.
  }
  const fallback: DefaultPresentationDoc | null = getDefaultPresentationBySlug(slug, locale)
  return (fallback as unknown as ArchivePresentation) || null
}

export async function getAvailablePresentationLocales(slug: string): Promise<Locale[]> {
  if (defaultPresentationSlugs.includes(slug)) return [...routing.locales]

  try {
    const payload = await getPayload({ config })
    return await getPublishedPresentationLocales(payload, slug)
  } catch {
    // Database unavailable: no CMS translation can be advertised.
    return []
  }
}

export async function getAllPostSitemapEntries(): Promise<LocalizedSitemapEntry[]> {
  const entries = new Map<string, { locales: Set<Locale>; updatedAt?: string | null }>()
  const defaults = getDefaultPosts('fa')
  defaultPostSlugs.forEach((slug) => {
    const fallback = defaults.find((post) => post.slug === slug)
    entries.set(slug, {
      locales: new Set(routing.locales),
      updatedAt: fallback?.updatedAt || fallback?.publishedAt || null,
    })
  })

  try {
    const payload = await getPayload({ config })
    await Promise.all(
      routing.locales.map(async (locale) => {
        const result = await payload.find({
          collection: 'posts',
          overrideAccess: false,
          draft: false,
          depth: 0,
          locale,
          fallbackLocale: false,
          limit: 1000,
          pagination: false,
          sort: '-updatedAt',
          where: { _status: { equals: 'published' } },
          select: { slug: true, title: true, updatedAt: true, content: true },
        })
        for (const post of result.docs as { slug?: string; title?: string; updatedAt?: string; content?: unknown }[]) {
          if (!post.slug || !post.title || !post.content) continue
          const current = entries.get(post.slug) ?? { locales: new Set<Locale>() }
          current.locales.add(locale)
          if (post.updatedAt && (!current.updatedAt || post.updatedAt > current.updatedAt)) {
            current.updatedAt = post.updatedAt
          }
          entries.set(post.slug, current)
        }
      }),
    )
  } catch {
    // Ignore CMS failure and still expose bundled defaults.
  }

  return [...entries.entries()].map(([slug, entry]) => ({
    slug,
    locales: routing.locales.filter((locale) => entry.locales.has(locale)),
    updatedAt: entry.updatedAt ?? null,
  }))
}

const absoluteMediaUrl = (value?: string | null): string | null => {
  if (!value) return null
  if (/^https?:\/\//i.test(value)) return value
  try {
    return new URL(value.startsWith('/') ? value : '/' + value, getServerSideURL()).toString()
  } catch {
    return null
  }
}

const toVideoSitemapLocaleMeta = (video: {
  title?: string | null
  description?: string | null
  duration?: number | null
  publishedAt?: string | null
  video?: (number | Media) | null
  poster?: (number | Media) | null
}): VideoSitemapLocaleMeta | null => {
  const title = typeof video.title === 'string' ? video.title.trim() : ''
  if (!title) return null
  const media = video.video && typeof video.video === 'object' ? video.video : null
  const poster = video.poster && typeof video.poster === 'object' ? video.poster : null
  const posterUrl = poster?.sizes?.medium?.url || poster?.url || null
  return {
    title,
    description: video.description || null,
    thumbnailUrl: absoluteMediaUrl(posterUrl),
    contentUrl: absoluteMediaUrl(media?.url || null),
    duration: typeof video.duration === 'number' ? video.duration : null,
    publishedAt: video.publishedAt || null,
  }
}

export async function getAllVideoSitemapEntries(): Promise<VideoSitemapEntry[]> {
  const entries = new Map<
    string,
    {
      locales: Set<Locale>
      updatedAt?: string | null
      meta: Partial<Record<Locale, VideoSitemapLocaleMeta>>
    }
  >()

  for (const slug of defaultVideoSlugs) {
    const meta: Partial<Record<Locale, VideoSitemapLocaleMeta>> = {}
    let updatedAt: string | null = null
    for (const locale of routing.locales) {
      const video = getDefaultVideos(locale).find((item) => item.slug === slug)
      if (!video) continue
      const localeMeta = toVideoSitemapLocaleMeta(video)
      if (!localeMeta) continue
      meta[locale] = localeMeta
      const stamp = video.updatedAt || video.publishedAt || null
      if (stamp && (!updatedAt || stamp > updatedAt)) updatedAt = stamp
    }
    const locales = new Set(routing.locales.filter((locale) => Boolean(meta[locale])))
    if (locales.size) entries.set(slug, { locales, updatedAt, meta })
  }

  try {
    const payload = await getPayload({ config })
    await Promise.all(
      routing.locales.map(async (locale) => {
        const result = await payload.find({
          collection: 'videos',
          overrideAccess: false,
          draft: false,
          depth: 1,
          locale,
          fallbackLocale: false,
          limit: 1000,
          pagination: false,
          sort: '-updatedAt',
          where: {
            and: [
              { _status: { equals: 'published' } },
              { locale: { equals: locale } },
            ],
          },
          select: {
            slug: true,
            title: true,
            description: true,
            updatedAt: true,
            locale: true,
            video: true,
            poster: true,
            publishedAt: true,
            duration: true,
          },
        })
        for (const video of result.docs as unknown as ArchiveVideoDoc[]) {
          if (!video.slug || !video.title || video.locale !== locale) continue
          const localeMeta = toVideoSitemapLocaleMeta(video)
          if (!localeMeta) continue
          const current = entries.get(video.slug) ?? {
            locales: new Set<Locale>(),
            meta: {},
          }
          current.locales.add(locale)
          current.meta[locale] = localeMeta
          if (video.updatedAt && (!current.updatedAt || video.updatedAt > current.updatedAt)) {
            current.updatedAt = video.updatedAt
          }
          entries.set(video.slug, current)
        }
      }),
    )
  } catch {
    // Ignore CMS failure and still expose bundled defaults.
  }

  return [...entries.entries()].map(([slug, entry]) => ({
    slug,
    locales: routing.locales.filter((locale) => entry.locales.has(locale)),
    updatedAt: entry.updatedAt ?? null,
    meta: entry.meta,
  }))
}

export async function getAllPresentationSitemapEntries(): Promise<LocalizedSitemapEntry[]> {
  const entries = new Map<string, { locales: Set<Locale>; updatedAt?: string | null }>()
  defaultPresentationSlugs.forEach((slug) => {
    const variants = routing.locales
      .map((locale) => getDefaultPresentations(locale).find((item) => item.slug === slug))
      .filter(Boolean)
    entries.set(slug, {
      locales: new Set(routing.locales),
      updatedAt: variants[0]?.updatedAt || variants[0]?.publishedAt || null,
    })
  })

  try {
    const payload = await getPayload({ config })
    await Promise.all(
      routing.locales.map(async (locale) => {
        const result = await payload.find({
          collection: 'presentations',
          overrideAccess: false,
          draft: false,
          depth: 0,
          locale,
          fallbackLocale: false,
          limit: 1000,
          pagination: false,
          sort: '-updatedAt',
          where: { locale: { equals: locale } },
          select: { slug: true, title: true, updatedAt: true, locale: true },
        })
        for (const item of result.docs as { slug?: string; title?: string; updatedAt?: string; locale?: string }[]) {
          if (!item.slug || !item.title || item.locale !== locale) continue
          const current = entries.get(item.slug) ?? { locales: new Set<Locale>() }
          current.locales.add(locale)
          if (item.updatedAt && (!current.updatedAt || item.updatedAt > current.updatedAt)) {
            current.updatedAt = item.updatedAt
          }
          entries.set(item.slug, current)
        }
      }),
    )
  } catch {
    // Ignore CMS failure and still expose bundled defaults.
  }

  return [...entries.entries()].map(([slug, entry]) => ({
    slug,
    locales: routing.locales.filter((locale) => entry.locales.has(locale)),
    updatedAt: entry.updatedAt ?? null,
  }))
}

export function defaultCategorySlugsList(): string[] {
  return defaultCategorySlugs
}

export { defaultPostSlugs, defaultVideoSlugs, defaultPresentationSlugs }

import { getPayload } from 'payload'
import config from '@payload-config'
import type { Category, Media, Post } from '@/payload-types'
import type { Locale } from '@/i18n/routing'
import { getDefaultCategories, getDefaultPosts, getDefaultPostBySlug, defaultPostSlugs, defaultCategorySlugs } from '@/data/defaultPosts'
import { getDefaultVideos, getDefaultVideoBySlug, defaultVideoSlugs } from '@/data/defaultVideos'
import { getDefaultPresentations, getDefaultPresentationBySlug, defaultPresentationSlugs, type DefaultPresentationDoc } from '@/data/defaultPresentations'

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
      overrideAccess: false,
      pagination: false,
      sort: '-publishedAt',
      select: { title: true, slug: true, categories: true, meta: true, heroImage: true, publishedAt: true, createdAt: true, updatedAt: true },
    }),
  ])
  const dbCategories = rawCategories as unknown as Category[]
  const dbPosts = rawPosts as unknown as ArchivePost[]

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
  const perPage = args.perPage ?? 9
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
      depth: 2,
      overrideAccess: draft,
      pagination: false,
      where: { slug: { equals: slug } },
    })
    const found = (result.docs?.[0] as Post | undefined) || null
    if (found) return found
  } catch {
    // Fall through to bundled default articles.
  }
  if (draft) return null
  return getDefaultPostBySlug(slug, locale)
}

export async function getArchiveVideos(locale: Locale): Promise<ArchiveVideoDoc[]> {
  let cmsVideos: ArchiveVideoDoc[] = []
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'videos',
      where: { _status: { equals: 'published' } },
      locale,
      depth: 1,
      limit: 60,
      sort: '-publishedAt',
      overrideAccess: false,
    })
    cmsVideos = result.docs as unknown as ArchiveVideoDoc[]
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
      where: { slug: { equals: slug }, _status: { equals: 'published' } },
      locale,
      depth: 1,
      limit: 1,
      overrideAccess: false,
    })
    const found = (result.docs?.[0] as unknown as ArchiveVideoDoc | undefined) || null
    if (found) return found
  } catch {
    // Fall through to bundled default videos.
  }
  return getDefaultVideoBySlug(slug, locale)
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
      overrideAccess: false,
      where: { locale: { equals: locale } },
    })
    cmsPresentations = result.docs as unknown as ArchivePresentation[]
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
      overrideAccess: false,
      pagination: false,
      where: {
        and: [{ slug: { equals: slug } }, { locale: { equals: locale } }],
      },
    })
    const found = (result.docs?.[0] as unknown as ArchivePresentation | undefined) || null
    if (found) return found
  } catch {
    // Fall through to bundled default presentations.
  }
  const fallback: DefaultPresentationDoc | null = getDefaultPresentationBySlug(slug, locale)
  return (fallback as unknown as ArchivePresentation) || null
}

export async function getAllPostSitemapEntries(): Promise<{ slug: string; updatedAt?: string | null }[]> {
  const entries = new Map<string, { slug: string; updatedAt?: string | null }>()
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'posts',
      overrideAccess: false,
      draft: false,
      depth: 0,
      limit: 1000,
      pagination: false,
      sort: '-updatedAt',
      where: { _status: { equals: 'published' } },
      select: { slug: true, updatedAt: true },
    })
    for (const post of result.docs as { slug?: string; updatedAt?: string }[]) {
      if (post.slug) entries.set(post.slug, { slug: post.slug, updatedAt: post.updatedAt })
    }
  } catch {
    // Ignore CMS failure and still expose bundled defaults.
  }
  const fallbackLocale = getDefaultPosts('fa')
  defaultPostSlugs.forEach((slug, index) => {
    if (!entries.has(slug)) {
      entries.set(slug, {
        slug,
        updatedAt: fallbackLocale[index]?.publishedAt || undefined,
      })
    }
  })
  return [...entries.values()]
}

export async function getAllVideoSitemapEntries(): Promise<{ slug: string; updatedAt?: string | null }[]> {
  const entries = new Map<string, { slug: string; updatedAt?: string | null }>()
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'videos',
      overrideAccess: false,
      draft: false,
      depth: 0,
      limit: 1000,
      pagination: false,
      sort: '-updatedAt',
      where: { _status: { equals: 'published' } },
      select: { slug: true, updatedAt: true },
    })
    for (const video of result.docs as { slug?: string; updatedAt?: string }[]) {
      if (video.slug) entries.set(video.slug, { slug: video.slug, updatedAt: video.updatedAt })
    }
  } catch {
    // Ignore CMS failure and still expose bundled defaults.
  }
  defaultVideoSlugs.forEach((slug) => {
    if (!entries.has(slug)) {
      const fallback = getDefaultVideos('fa').find((video) => video.slug === slug)
      entries.set(slug, { slug, updatedAt: fallback?.updatedAt || undefined })
    }
  })
  return [...entries.values()]
}

export async function getAllPresentationSitemapEntries(): Promise<
  { slug: string; locale: Locale; updatedAt?: string | null }[]
> {
  const entries = new Map<string, { slug: string; locale: Locale; updatedAt?: string | null }>()
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'presentations',
      overrideAccess: false,
      depth: 0,
      limit: 1000,
      pagination: false,
      sort: '-updatedAt',
      select: { slug: true, updatedAt: true, locale: true },
    })
    for (const item of result.docs as { slug?: string; updatedAt?: string; locale?: Locale }[]) {
      if (item.slug && item.locale) {
        entries.set(`${item.locale}:${item.slug}`, {
          slug: item.slug,
          locale: item.locale,
          updatedAt: item.updatedAt,
        })
      }
    }
  } catch {
    // Ignore CMS failure and still expose bundled defaults.
  }
  for (const locale of ['fa', 'en', 'ar'] as Locale[]) {
    for (const item of getDefaultPresentations(locale)) {
      const key = `${locale}:${item.slug}`
      if (!entries.has(key)) entries.set(key, { slug: item.slug, locale, updatedAt: item.updatedAt })
    }
  }
  return [...entries.values()]
}

export function defaultCategorySlugsList(): string[] {
  return defaultCategorySlugs
}

export { defaultPostSlugs, defaultVideoSlugs, defaultPresentationSlugs }

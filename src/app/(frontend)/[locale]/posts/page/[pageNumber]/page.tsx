import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getServerSideURL } from '@/utilities/getURL'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import PageClient from '../../page.client'
import { PostsArchiveExplorer } from '../../PostsArchiveExplorer'
import type { Category, Media, Post } from '@/payload-types'
import { routing, type Locale } from '@/i18n/routing'

export const revalidate = 600

type SearchParams = { q?: string | string[]; category?: string | string[] }
type Args = {
  params: Promise<{ locale: Locale; pageNumber: string }>
  searchParams?: Promise<SearchParams>
}

type ArchivePost = Pick<Post, 'id' | 'title' | 'slug' | 'categories' | 'meta' | 'heroImage' | 'publishedAt'>
type ArchiveCategory = Pick<Category, 'id' | 'title' | 'slug'>
type ArchiveVideo = Pick<Media, 'id' | 'alt' | 'url' | 'mimeType' | 'filename' | 'thumbnailURL'>

const copy = {
  fa: {
    title: 'مقالات و آموزش‌ها | گروه صنعتی TBM',
    description: 'مرکز دانش فنی گروه صنعتی TBM؛ راهنمای انتخاب، استفاده و نگهداری تجهیزات الکترونیک قدرت، استابلایزر، UPS و برق صنعتی.',
  },
  en: {
    title: 'Articles & Training | TBM Industrial Group',
    description: 'TBM technical knowledge center with guides to selecting, operating and maintaining power electronics, voltage stabilizers, UPS and industrial power equipment.',
  },
  ar: {
    title: 'المقالات والتدريب | مجموعة TBM الصناعية',
    description: 'مركز المعرفة الفنية لمجموعة TBM، مع أدلة اختيار وتشغيل وصيانة إلكترونيات القدرة ومثبتات الجهد وأنظمة UPS ومعدات الطاقة الصناعية.',
  },
} satisfies Record<Locale, { title: string; description: string }>

export default async function PostsPageNumber({ params, searchParams }: Args) {
  const { locale, pageNumber } = await params
  const rawSearch: SearchParams = searchParams ? await searchParams : {}
  const page = Number(pageNumber)
  if (!Number.isInteger(page) || page < 2) notFound()

  const queryValue = Array.isArray(rawSearch.q) ? rawSearch.q[0] : rawSearch.q
  const categoryValue = Array.isArray(rawSearch.category) ? rawSearch.category[0] : rawSearch.category
  const query = typeof queryValue === 'string' ? queryValue.trim().slice(0, 100) : ''
  const categorySlug = typeof categoryValue === 'string' ? categoryValue.trim().slice(0, 80) : ''

  const payload = await getPayload({ config: configPromise })
  const categoriesResult = await payload.find({
    collection: 'categories',
    depth: 0,
    limit: 30,
    sort: 'title',
    pagination: false,
    locale,
    overrideAccess: false,
    select: { title: true, slug: true },
  })
  const categories = categoriesResult.docs as ArchiveCategory[]
  const selectedCategory = categories.find((category) => category.slug === categorySlug)

  const conditions: Record<string, unknown>[] = []
  if (query) {
    conditions.push({
      or: [
        { title: { like: query } },
        { 'meta.description': { like: query } },
      ],
    })
  }
  if (selectedCategory) {
    conditions.push({ categories: { contains: selectedCategory.id } })
  }
  const where = conditions.length === 1 ? conditions[0] : conditions.length > 1 ? { and: conditions } : undefined

  const [postsResult, directoryResult, mediaResult] = await Promise.all([
    payload.find({
      collection: 'posts',
      depth: 1,
      limit: 9,
      page,
      sort: '-publishedAt',
      locale,
      overrideAccess: false,
      ...(where ? { where: where as never } : {}),
      select: { title: true, slug: true, categories: true, meta: true, heroImage: true, publishedAt: true },
    }),
    payload.find({
      collection: 'posts',
      depth: 1,
      limit: 100,
      page: 1,
      sort: '-publishedAt',
      locale,
      overrideAccess: false,
      select: { title: true, slug: true, categories: true, meta: true, heroImage: true, publishedAt: true },
    }),
    payload.find({
      collection: 'media',
      depth: 0,
      limit: 40,
      page: 1,
      sort: '-createdAt',
      overrideAccess: false,
      where: { mimeType: { like: 'video' } },
      select: { alt: true, url: true, mimeType: true, filename: true, thumbnailURL: true },
    }),
  ])

  if (page > postsResult.totalPages || postsResult.totalPages < 2) notFound()

  const posts = postsResult.docs as unknown as ArchivePost[]
  const directoryPosts = directoryResult.docs as unknown as ArchivePost[]
  const videos = mediaResult.docs
    .filter((item) => Boolean(item.mimeType?.startsWith('video/')))
    .map((item) => ({
      id: item.id,
      alt: item.alt,
      url: item.url,
      mimeType: item.mimeType,
      filename: item.filename,
      thumbnailURL: item.thumbnailURL,
    })) as ArchiveVideo[]

  const baseUrl = getServerSideURL()
  const pageUrl = baseUrl + '/' + locale + '/posts/page/' + pageNumber
  const description = copy[locale].description
  const archiveSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': pageUrl + '#webpage',
        url: pageUrl,
        name: copy[locale].title + ' – ' + pageNumber,
        description,
        inLanguage: locale,
        isPartOf: { '@id': baseUrl + '/#website' },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: postsResult.docs.length,
          itemListElement: postsResult.docs.map((post, index) => ({
            '@type': 'ListItem',
            position: (page - 1) * 9 + index + 1,
            item: {
              '@type': 'Article',
              headline: post.title,
              url: baseUrl + '/' + locale + '/posts/' + post.slug,
            },
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: locale === 'en' ? 'Home' : locale === 'ar' ? 'الرئيسية' : 'صفحه اصلی', item: baseUrl + '/' + locale },
          { '@type': 'ListItem', position: 2, name: locale === 'en' ? 'Articles & Training' : locale === 'ar' ? 'المقالات والتدريب' : 'مقالات و آموزش‌ها', item: baseUrl + '/' + locale + '/posts' },
          { '@type': 'ListItem', position: 3, name: pageNumber, item: pageUrl },
        ],
      },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(archiveSchema).replace(/</g, '\\u003c') }}
      />
      <PageClient />
      <PostsArchiveExplorer
        categories={categories}
        posts={posts}
        directoryPosts={directoryPosts}
        videos={videos}
        locale={locale}
        query={query}
        categorySlug={selectedCategory?.slug || ''}
        page={page}
        totalPages={postsResult.totalPages}
        totalDocs={postsResult.totalDocs}
      />
    </>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale, pageNumber } = await params
  const canonical = '/' + locale + '/posts/page/' + pageNumber
  const t = copy[locale]

  return {
    title: t.title + ' – ' + pageNumber,
    description: t.description,
    alternates: { canonical },
    robots: { index: true, follow: true },
  }
}

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const { totalDocs } = await payload.count({ collection: 'posts', overrideAccess: false })
  const totalPages = Math.ceil(totalDocs / 9)
  const pageNumbers: string[] = []
  for (let page = 2; page <= totalPages; page++) pageNumbers.push(String(page))
  return routing.locales.flatMap((locale) => pageNumbers.map((pageNumber) => ({ locale, pageNumber })))
}

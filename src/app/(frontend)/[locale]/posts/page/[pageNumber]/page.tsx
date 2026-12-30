import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { getServerSideURL } from '@/utilities/getURL'
import PageClient from '../../page.client'
import { PostsArchiveExplorer } from '../../PostsArchiveExplorer'
import type { Locale } from '@/i18n/routing'
import { getAvailablePostsPageLocales, getPostsArchiveData } from '@/utilities/archiveContent'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { stripBrandSuffix, withBrand } from '@/utilities/seoTitle'
import {
  buildAlternates,
  INDEX_ROBOTS,
  localizedUrl,
  NOINDEX_ROBOTS,
  openGraphAlternateLocales,
  openGraphLocale,
} from '@/utilities/seo'

export const revalidate = 600

type SearchParams = { q?: string | string[]; category?: string | string[] }
type Args = {
  params: Promise<{ locale: Locale; pageNumber: string }>
  searchParams?: Promise<SearchParams>
}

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

const PAGE_NUMBER_PATTERN = /^[1-9]\d*$/

export default async function PostsPageNumber({ params, searchParams }: Args) {
  const { locale, pageNumber } = await params
  const rawSearch: SearchParams = searchParams ? await searchParams : {}
  if (pageNumber === '1') permanentRedirect('/' + locale + '/posts')
  if (!PAGE_NUMBER_PATTERN.test(pageNumber)) notFound()
  const page = Number(pageNumber)
  if (!Number.isSafeInteger(page) || page < 2) notFound()

  const queryValue = Array.isArray(rawSearch.q) ? rawSearch.q[0] : rawSearch.q
  const categoryValue = Array.isArray(rawSearch.category) ? rawSearch.category[0] : rawSearch.category
  const query = typeof queryValue === 'string' ? queryValue.trim().slice(0, 100) : ''
  const categorySlug = typeof categoryValue === 'string' ? categoryValue.trim().slice(0, 80) : ''

  const data = await getPostsArchiveData({ locale, query, categorySlug, page })
  if (page > data.totalPages) notFound()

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
        inLanguage: locale === 'fa' ? 'fa-IR' : locale,
        isPartOf: { '@id': baseUrl + '/#website' },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: data.posts.length,
          itemListElement: data.posts.map((post, index) => ({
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
        categories={data.categories}
        posts={data.posts}
        directoryPosts={data.directoryPosts}
        videos={data.videos}
        locale={locale}
        query={query}
        categorySlug={data.categorySlug}
        page={data.page}
        totalPages={data.totalPages}
        totalDocs={data.totalDocs}
      />
    </>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale, pageNumber } = await params
  const t = copy[locale]
  if (!PAGE_NUMBER_PATTERN.test(pageNumber)) {
    return { title: t.title, robots: NOINDEX_ROBOTS }
  }
  const page = Number(pageNumber)
  if (!Number.isSafeInteger(page) || page < 2) {
    return { title: t.title, robots: NOINDEX_ROBOTS }
  }

  const availableLocales = await getAvailablePostsPageLocales(page)
  if (!availableLocales.includes(locale)) {
    return { title: t.title + ' – ' + page, robots: NOINDEX_ROBOTS }
  }

  const path = '/posts/page/' + page
  const canonical = localizedUrl(locale, path)
  const pageTitle = withBrand(stripBrandSuffix(t.title) + ' – ' + page)
  return {
    title: { absolute: pageTitle },
    description: t.description,
    alternates: buildAlternates({ locale, path, availableLocales }),
    openGraph: mergeOpenGraph({
      type: 'website',
      siteName: 'TBM Group',
      locale: openGraphLocale(locale),
      alternateLocale: openGraphAlternateLocales(locale, availableLocales),
      title: pageTitle,
      description: t.description,
      url: canonical,
    }),
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description: t.description,
      images: ['/og/tbm-og.png'],
    },
    robots: INDEX_ROBOTS,
  }
}

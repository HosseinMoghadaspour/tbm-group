import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CollectionArchive } from '@/components/CollectionArchive'
import { Pagination } from '@/components/Pagination'
import { getServerSideURL } from '@/utilities/getURL'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import PageClient from '../../page.client'
import { routing, type Locale } from '@/i18n/routing'
import styles from '../../posts.module.css'

export const revalidate = 600

type Args = { params: Promise<{ locale: Locale; pageNumber: string }> }

const copy = {
  fa: {
    eyebrow: 'دانش و راهنمای تخصصی',
    title: 'مقالات و راهنماهای برق و الکترونیک قدرت',
    description: 'راهنماهای تخصصی برای شناخت بهتر استابلایزر، UPS، کیفیت برق و تجهیزات کنترلی.',
    empty: 'در این صفحه مقاله‌ای موجود نیست.',
  },
  en: {
    eyebrow: 'Knowledge and technical guides',
    title: 'Industrial power and power electronics articles',
    description: 'Technical guides about voltage stabilizers, UPS systems, power quality and control equipment.',
    empty: 'No articles are available on this page.',
  },
  ar: {
    eyebrow: 'المعرفة والأدلة الفنية',
    title: 'مقالات وأدلة الطاقة الصناعية',
    description: 'أدلة فنية حول مثبتات الجهد وأنظمة UPS وجودة الطاقة ومعدات التحكم.',
    empty: 'لا توجد مقالات في هذه الصفحة.',
  },
} satisfies Record<Locale, { eyebrow: string; title: string; description: string; empty: string }>

export default async function PostsPageNumber({ params }: Args) {
  const { locale, pageNumber } = await params
  const page = Number(pageNumber)
  if (!Number.isInteger(page) || page < 2) notFound()

  const payload = await getPayload({ config: configPromise })
  const posts = await payload.find({
    collection: 'posts',
    depth: 1,
    limit: 9,
    page,
    sort: '-publishedAt',
    locale,
    overrideAccess: false,
    select: { title: true, slug: true, categories: true, meta: true },
  })

  if (page > posts.totalPages) notFound()
  const t = copy[locale] ?? copy.fa
  const baseUrl = getServerSideURL()
  const pageUrl = baseUrl + '/' + locale + '/posts/page/' + pageNumber
  const archiveSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': pageUrl + '#webpage',
        url: pageUrl,
        name: t.title + ' – ' + pageNumber,
        description: t.description,
        inLanguage: locale,
        isPartOf: { '@id': baseUrl + '/#website' },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: posts.docs.length,
          itemListElement: posts.docs.map((post, index) => ({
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
          { '@type': 'ListItem', position: 2, name: locale === 'en' ? 'Articles' : locale === 'ar' ? 'المقالات' : 'مقالات', item: baseUrl + '/' + locale + '/posts' },
          { '@type': 'ListItem', position: 3, name: pageNumber, item: pageUrl },
        ],
      },
    ],
  }

  return (
    <main className={styles.archivePage} dir={locale === 'en' ? 'ltr' : 'rtl'}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(archiveSchema).replace(/</g, '\\u003c') }} />
      <PageClient />
      <section className={styles.archiveHero}>
        <div className={styles.archiveHeroInner}>
          <p>{t.eyebrow}</p>
          <h1>{t.title}</h1>
          <span>{t.description}</span>
        </div>
      </section>
      {posts.docs.length > 0 ? (
        <>
          <section className={styles.archiveContent}><CollectionArchive posts={posts.docs} /></section>
          {posts.totalPages > 1 && posts.page && (
            <div className={styles.archivePagination}>
              <Pagination page={posts.page} totalPages={posts.totalPages} locale={locale} />
            </div>
          )}
        </>
      ) : (
        <div className={styles.emptyState}><h2>{t.empty}</h2></div>
      )}
    </main>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale, pageNumber } = await params
  const t = copy[locale] ?? copy.fa
  const canonical = '/' + locale + '/posts/page/' + pageNumber
  const title =
    locale === 'en'
      ? 'Articles – Page ' + pageNumber + ' | TBM Group'
      : locale === 'ar'
        ? 'المقالات – الصفحة ' + pageNumber + ' | TBM'
        : 'مقالات – صفحه ' + pageNumber + ' | گروه صنعتی TBM'

  return {
    title,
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

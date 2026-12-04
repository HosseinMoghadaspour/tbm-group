import type { Metadata } from 'next'
import { CollectionArchive } from '@/components/CollectionArchive'
import { Link } from '@/i18n/navigation'
import { Pagination } from '@/components/Pagination'
import { getServerSideURL } from '@/utilities/getURL'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import PageClient from './page.client'
import type { Locale } from '@/i18n/routing'
import styles from './posts.module.css'

export const revalidate = 600

type Args = { params: Promise<{ locale: Locale }> }

const copy = {
  fa: {
    eyebrow: 'دانش و راهنمای تخصصی',
    title: 'مقالات و راهنماهای برق و الکترونیک قدرت',
    description: 'مطالب آموزشی و راهنماهای تخصصی برای شناخت بهتر استابلایزر، UPS، کیفیت برق، تجهیزات کنترلی و انتخاب راهکار مناسب.',
    empty: 'هنوز مقاله‌ای منتشر نشده است.',
    count: 'مقاله منتشرشده',
    emptyHelp: 'در این فاصله می‌توانید محصولات و خدمات تخصصی TBM را بررسی کنید.',
    products: 'مشاهده محصولات',
  },
  en: {
    eyebrow: 'Knowledge and technical guides',
    title: 'Industrial power and power electronics articles',
    description: 'Guides and technical articles about voltage stabilizers, UPS systems, power quality, control equipment and selecting suitable solutions.',
    empty: 'No articles have been published yet.',
    count: 'published articles',
    emptyHelp: 'Explore TBM products and technical services in the meantime.',
    products: 'Explore products',
  },
  ar: {
    eyebrow: 'المعرفة والأدلة الفنية',
    title: 'مقالات وأدلة الطاقة الصناعية وإلكترونيات القدرة',
    description: 'مقالات وأدلة فنية حول مثبتات الجهد وأنظمة UPS وجودة الطاقة ومعدات التحكم واختيار الحل المناسب.',
    empty: 'لم يتم نشر مقالات بعد.',
    count: 'مقال منشور',
    emptyHelp: 'يمكنك في هذه الأثناء استكشاف منتجات وخدمات TBM الفنية.',
    products: 'استكشف المنتجات',
  },
} satisfies Record<Locale, Record<string, string>>

export default async function PostsPage({ params }: Args) {
  const { locale } = await params
  const t = copy[locale] ?? copy.fa
  const payload = await getPayload({ config: configPromise })
  const posts = await payload.find({
    collection: 'posts',
    depth: 1,
    limit: 9,
    page: 1,
    sort: '-publishedAt',
    locale,
    overrideAccess: false,
    select: { title: true, slug: true, categories: true, meta: true },
  })

  const baseUrl = getServerSideURL()
  const pageUrl = baseUrl + '/' + locale + '/posts'
  const archiveSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': pageUrl + '#webpage',
        url: pageUrl,
        name: t.title,
        description: t.description,
        inLanguage: locale,
        isPartOf: { '@id': baseUrl + '/#website' },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: posts.docs.length,
          itemListElement: posts.docs.map((post, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            item: {
              '@type': 'Article',
              headline: post.title,
              url: pageUrl + '/' + post.slug,
            },
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: locale === 'en' ? 'Home' : locale === 'ar' ? 'الرئيسية' : 'صفحه اصلی', item: baseUrl + '/' + locale },
          { '@type': 'ListItem', position: 2, name: t.title, item: pageUrl },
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
          <div className={styles.archiveMeta}>
            <strong>{new Intl.NumberFormat(locale === 'fa' ? 'fa-IR' : locale).format(posts.totalDocs)}</strong>
            <small>{t.count}</small>
          </div>
        </div>
      </section>

      {posts.docs.length > 0 ? (
        <>
          <section className={styles.archiveContent} aria-label={t.title}>
            <CollectionArchive posts={posts.docs} />
          </section>
          {posts.totalPages > 1 && posts.page && (
            <div className={styles.archivePagination}>
              <Pagination page={posts.page} totalPages={posts.totalPages} locale={locale} />
            </div>
          )}
        </>
      ) : (
        <div className={styles.emptyState}>
          <h2>{t.empty}</h2>
          <p>{t.emptyHelp}</p>
          <Link href="/products">{t.products}</Link>
        </div>
      )}
    </main>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale } = await params
  const t = copy[locale] ?? copy.fa
  const canonical = '/' + locale + '/posts'
  const title =
    locale === 'en'
      ? 'Articles and Technical Guides | TBM Group'
      : locale === 'ar'
        ? 'المقالات والأدلة الفنية | TBM'
        : 'مقالات و راهنماهای تخصصی | گروه صنعتی TBM'

  return {
    title,
    description: t.description,
    alternates: {
      canonical,
      languages: { 'fa-IR': '/fa/posts', en: '/en/posts', ar: '/ar/posts', 'x-default': '/fa/posts' },
    },
    openGraph: {
      type: 'website',
      siteName: 'TBM Group',
      title: t.title,
      description: t.description,
      url: canonical,
    },
  }
}

import type { Metadata } from 'next'
import Image from 'next/image'
import { CollectionArchive } from '@/components/CollectionArchive'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import PageClient from './page.client'
import { Search } from '@/search/Component'
import type { Locale } from '@/i18n/routing'
import styles from './search.module.css'
import { Link } from '@/i18n/navigation'
import { ArrowLeft, Headphones, Search as SearchIcon } from 'lucide-react'
import { BrandLogo } from '@/components/BrandLogo'
import { DepthDecor } from '@/components/DepthDecor'
import { SupportPhoneList } from '@/components/SupportBand/SupportPhoneList'
import type { CardPostData } from '@/components/Card'
import { productCatalog } from '@/data/marketing'
import { getDefaultPosts } from '@/data/defaultPosts'
import { getCMSProductCatalog } from '@/utilities/cmsContent'
import { localizedUrl, NOINDEX_ROBOTS } from '@/utilities/seo'

type Args = {
  params: Promise<{ locale: Locale }>
  searchParams: Promise<{ q?: string }>
}

const copy = {
  fa: {
    eyebrow: 'جستجو در دانش و محصولات TBM',
    title: 'دنبال چه چیزی هستید؟',
    intro: 'نام محصول، مدل، موضوع فنی یا راهنمای موردنظر خود را جستجو کنید.',
    results: 'نتایج جستجو',
    empty: 'نتیجه‌ای برای این عبارت پیدا نشد.',
    suggestions: 'شاید این بخش‌ها به شما کمک کنند:',
    products: 'محصولات مرتبط',
    services: 'خدمات تخصصی',
    articles: 'مقالات و راهنماها',
    details: 'مشاهده جزئیات محصول',
  },
  en: {
    eyebrow: 'Search TBM products and knowledge',
    title: 'What are you looking for?',
    intro: 'Search for a product, model, technical topic or guide.',
    results: 'Search results',
    empty: 'No results were found for this query.',
    suggestions: 'These sections may help:',
    products: 'Related products',
    services: 'Technical services',
    articles: 'Articles and guides',
    details: 'View product details',
  },
  ar: {
    eyebrow: 'البحث في منتجات ومعرفة TBM',
    title: 'ما الذي تبحث عنه؟',
    intro: 'ابحث عن منتج أو طراز أو موضوع فني أو دليل.',
    results: 'نتائج البحث',
    empty: 'لم يتم العثور على نتائج لهذا البحث.',
    suggestions: 'قد تساعدك هذه الأقسام:',
    products: 'المنتجات ذات الصلة',
    services: 'الخدمات الفنية',
    articles: 'المقالات والأدلة',
    details: 'عرض تفاصيل المنتج',
  },
} satisfies Record<Locale, Record<string, string>>

const normalize = (value: string) =>
  value
    .toLocaleLowerCase()
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[أإآ]/g, 'ا')
    .replace(/\s+/g, ' ')
    .trim()

export default async function SearchPage({ params, searchParams }: Args) {
  const { locale } = await params
  const { q } = await searchParams
  const query = (q ?? '').trim().slice(0, 100)
  const t = copy[locale] ?? copy.fa
  let results: { docs: unknown[] } = { docs: [] }
  if (query) {
    try {
      const payload = await getPayload({ config: configPromise })
      results = await payload.find({
        collection: 'search',
        depth: 1,
        limit: 12,
        locale,
        select: { title: true, slug: true, categories: true, meta: true },
        pagination: false,
        where: {
          or: [
            { title: { like: query } },
            { 'meta.description': { like: query } },
            { 'meta.title': { like: query } },
            { slug: { like: query } },
          ],
        },
      })
    } catch {
      results = { docs: [] }
    }
  }

  const cmsProducts = query ? await getCMSProductCatalog(locale) : []

  const dbArticles = (results.docs ?? []) as CardPostData[]
  const terms = normalize(query).split(' ').filter(Boolean)
  const defaultArticles: CardPostData[] = terms.length
    ? getDefaultPosts(locale)
        .filter((post) => {
          const haystack = normalize(
            [
              post.title,
              post.meta?.description,
              ...(post.categories || []).map((category) =>
                category && typeof category === 'object' ? category.title : '',
              ),
            ]
              .filter(Boolean)
              .join(' '),
          )
          return terms.every((term) => haystack.includes(term))
        })
        .map((post) => ({
          slug: post.slug,
          categories: post.categories,
          meta: post.meta,
          title: post.title,
        }))
    : []
  const dbArticleSlugs = new Set(dbArticles.map((article) => article.slug))
  const articles: CardPostData[] = [
    ...dbArticles,
    ...defaultArticles.filter((article) => !dbArticleSlugs.has(article.slug)),
  ]
  const productsBySlug = new Map(
    (productCatalog[locale] ?? []).map((product) => [product.slug, product] as const),
  )
  // Published CMS content takes precedence over bundled fallback products.
  for (const product of cmsProducts) productsBySlug.set(product.slug, product)

  const products = terms.length
    ? [...productsBySlug.values()]
        .filter((product) => {
          const haystack = normalize([
            product.title,
            product.category,
            product.excerpt,
            ...product.description,
            ...product.features,
            ...product.applications,
          ].join(' '))
          return terms.every((term) => haystack.includes(term))
        })
        .slice(0, 8)
    : []
  const total = articles.length + products.length

  return (
    <main className={styles.searchPage} dir={locale === 'en' ? 'ltr' : 'rtl'}>
      <PageClient />
      <section className={styles.searchHero}>
        <DepthDecor variant="orbit" className={styles.searchDecor} />
        <div className={styles.searchHeroInner}>
          <div className={styles.heroBrand}>
            <span className={styles.heroBrandHalo} aria-hidden="true" />
            <BrandLogo
              className={styles.heroBrandLogo}
              width={146}
              height={53}
              priority
              alt={locale === 'en' ? 'TBM Industrial Group' : locale === 'ar' ? 'مجموعة TBM الصناعية' : 'گروه صنعتی TBM'}
            />
          </div>
          <p>{t.eyebrow}</p>
          <h1>{t.title}</h1>
          <span>{t.intro}</span>
          <div className={styles.searchBox}>
            <Search initialQuery={query} locale={locale} />
          </div>
        </div>
      </section>

      {query ? (
        <section className={styles.resultsSection}>
          <div className={styles.resultsHeading}>
            <div>
              <p>{t.results}</p>
              <h2>“{query}”</h2>
            </div>
            <span>{new Intl.NumberFormat(locale === 'fa' ? 'fa-IR' : locale).format(total)}</span>
          </div>

          {total > 0 ? (
            <>
              {products.length > 0 && (
                <section className={styles.productResults} aria-labelledby="product-results-title">
                  <h2 id="product-results-title">{t.products}</h2>
                  <div className={styles.productResultsGrid}>
                    {products.map((product) => (
                      <article className={styles.productResultCard} key={product.slug}>
                        <Link href={'/products/' + product.slug}>
                          <div className={styles.productResultImage}>
                            <Image
                              src={product.image}
                              alt={product.title}
                              fill
                              sizes="(max-width: 640px) 100vw, 33vw"
                              quality={80}
                            />
                          </div>
                          <div className={styles.productResultBody}>
                            <small>{product.category}</small>
                            <h3>{product.title}</h3>
                            <p>{product.excerpt}</p>
                            <span>{t.details}<ArrowLeft size={14} /></span>
                          </div>
                        </Link>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {articles.length > 0 && (
                <section className={styles.articleResults} aria-labelledby="article-results-title">
                  <h2 id="article-results-title">{t.articles}</h2>
                  <CollectionArchive posts={articles} />
                </section>
              )}
            </>
          ) : (
            <div className={styles.emptyResults}>
              <span><SearchIcon size={23} /></span>
              <h2>{t.empty}</h2>
              <p>{t.suggestions}</p>
              <div>
                <Link href="/products">{t.products}<ArrowLeft size={15} /></Link>
                <Link href="/services">{t.services}<ArrowLeft size={15} /></Link>
                <Link href="/posts">{t.articles}<ArrowLeft size={15} /></Link>
              </div>
            </div>
          )}
        </section>
      ) : (
        <section className={styles.quickLinks}>
          <h2>{t.suggestions}</h2>
          <div>
            <Link href="/products">{t.products}<ArrowLeft size={15} /></Link>
            <Link href="/services">{t.services}<ArrowLeft size={15} /></Link>
            <Link href="/posts">{t.articles}<ArrowLeft size={15} /></Link>
          </div>
        </section>
      )}

      <section className={styles.searchSupport} aria-label={locale === 'en' ? 'TBM support lines' : locale === 'ar' ? 'خطوط دعم TBM' : 'خطوط پشتیبانی TBM'}>
        <p>
          <Headphones size={15} aria-hidden="true" />
          {locale === 'en'
            ? 'Prefer to ask directly? Call TBM specialists.'
            : locale === 'ar'
              ? 'هل تفضل السؤال مباشرة؟ اتصل بمتخصصي TBM.'
              : 'ترجیح می‌دهید مستقیم بپرسید؟ با کارشناسان TBM تماس بگیرید.'}
        </p>
        <SupportPhoneList locale={locale} ids={['tehran', 'salesPrimary', 'afterSales']} />
      </section>
    </main>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale } = await params
  const description =
    locale === 'en'
      ? 'Search TBM Industrial Group products, services and technical articles.'
      : locale === 'ar'
        ? 'ابحث في منتجات وخدمات ومقالات مجموعة TBM الصناعية.'
        : 'جستجو در محصولات، خدمات تخصصی و مقالات گروه صنعتی TBM.'

  return {
    title: locale === 'en' ? 'Search | TBM Group' : locale === 'ar' ? 'البحث | TBM' : 'جستجو در سایت گروه صنعتی TBM',
    description,
    alternates: { canonical: localizedUrl(locale, '/search') },
    robots: NOINDEX_ROBOTS,
  }
}

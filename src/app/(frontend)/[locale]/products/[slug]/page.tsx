import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ProductDetailPage } from '@/components/MarketingPage'
import { productCatalog } from '@/data/marketing'
import { routing, type Locale } from '@/i18n/routing'
import {
  getAvailableProductLocales,
  getCMSProduct,
  getCMSProductCatalog,
} from '@/utilities/cmsContent'
import { withBrand } from '@/utilities/seoTitle'
import { mergeOpenGraph, resolveSocialImage } from '@/utilities/mergeOpenGraph'
import {
  buildAlternates,
  INDEX_ROBOTS,
  localizedUrl,
  NOINDEX_ROBOTS,
  openGraphLocale,
  openGraphAlternateLocales,
} from '@/utilities/seo'
import { getServerSideURL } from '@/utilities/getURL'
type Props = { params: Promise<{ locale: Locale; slug: string }> }

export async function generateStaticParams() {
  const staticParams = routing.locales.flatMap((locale) =>
    productCatalog[locale].map((product) => ({ locale, slug: product.slug })),
  )
  const cmsParams = await Promise.all(
    routing.locales.map(async (locale) =>
      (await getCMSProductCatalog(locale)).map((product) => ({ locale, slug: product.slug })),
    ),
  )
  const unique = new Map<string, { locale: Locale; slug: string }>()
  for (const item of [...staticParams, ...cmsParams.flat()]) {
    unique.set(item.locale + ':' + item.slug, item)
  }
  return [...unique.values()]
}

export default async function ProductRoute({ params }: Props) {
  const { locale, slug } = await params
  const product =
    (await getCMSProduct(slug, locale)) ??
    productCatalog[locale]?.find((item) => item.slug === slug)
  if (!product) notFound()
  return <ProductDetailPage locale={locale} product={product} />
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const product =
    (await getCMSProduct(slug, locale)) ??
    productCatalog[locale]?.find((item) => item.slug === slug)

  if (!product) {
    return { title: { absolute: 'Product | TBM Group' }, robots: NOINDEX_ROBOTS }
  }

  const availableLocales = await getAvailableProductLocales(slug)
  const canonical = localizedUrl(locale, '/products/' + slug)

  return {
    metadataBase: new URL(getServerSideURL()),
    title: { absolute: withBrand(product.metaTitle || product.title) },
    description: product.metaDescription || product.excerpt,
    keywords: locale === 'fa'
      ? [product.title, product.category, 'گروه صنعتی TBM', 'قیمت و مشاوره فنی']
      : [product.title, product.category, 'TBM Industrial Group'],
    alternates: buildAlternates({ locale, path: '/products/' + slug, availableLocales }),
    openGraph: mergeOpenGraph({
      type: 'website',
      siteName: 'TBM Group',
      locale: openGraphLocale(locale),
      alternateLocale: openGraphAlternateLocales(locale),
      title: product.metaTitle || product.title,
      description: product.metaDescription || product.excerpt,
      url: canonical,
      images: product.image ? [{ url: product.image, alt: product.title }] : undefined,
    }),
    twitter: {
      card: 'summary_large_image',
      title: product.metaTitle || product.title,
      description: product.metaDescription || product.excerpt,
      images: [resolveSocialImage(product.image || '/og/tbm-og.png')],
    },
    robots: INDEX_ROBOTS,
  }
}

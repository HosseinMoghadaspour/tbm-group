import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ProductDetailPage } from '@/components/MarketingPage'
import { productCatalog } from '@/data/marketing'
import { routing, type Locale } from '@/i18n/routing'
import { getCMSProduct, getCMSProductCatalog } from '@/utilities/cmsContent'
import { withBrand } from '@/utilities/seoTitle'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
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

  if (!product) return { title: { absolute: 'Product | TBM Group' }, robots: { index: false, follow: true } }

  const canonical = '/' + locale + '/products/' + slug
  const languages: Record<string, string> = {}
  for (const item of routing.locales) {
    const localized =
      (await getCMSProduct(slug, item)) ??
      productCatalog[item].find((candidate) => candidate.slug === slug)
    if (localized) languages[item === 'fa' ? 'fa-IR' : item] = '/' + item + '/products/' + slug
  }
  languages['x-default'] = languages['fa-IR'] || canonical

  return {
    title: { absolute: withBrand(product.metaTitle || product.title) },
    description: product.metaDescription || product.excerpt,
    keywords: locale === 'fa'
      ? [product.title, product.category, 'گروه صنعتی TBM', 'قیمت و مشاوره فنی']
      : [product.title, product.category, 'TBM Industrial Group'],
    alternates: { canonical, languages },
    openGraph: mergeOpenGraph({
      type: 'website',
      siteName: 'TBM Group',
      title: product.metaTitle || product.title,
      description: product.metaDescription || product.excerpt,
      url: canonical,
      images: product.image && !/\.webp($|\?)/i.test(product.image)
        ? [{ url: product.image, alt: product.title }]
        : undefined,
    }),
    twitter: {
      card: 'summary_large_image',
      title: product.metaTitle || product.title,
      description: product.metaDescription || product.excerpt,
      ...(product.image && !/\.webp($|\?)/i.test(product.image)
        ? { images: [product.image] }
        : {}),
    },
  }
}

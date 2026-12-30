import type { Metadata } from 'next'
import { getPayload } from 'payload'
import config from '@payload-config'

import { ProductCatalogPage } from '@/components/MarketingPage/ReferencePages'
import { marketingPages } from '@/data/marketing'
import type { Locale } from '@/i18n/routing'
import { getCMSPage, toMarketingPageData } from '@/utilities/cmsContent'
import { mergeOpenGraph, resolveSocialImage } from '@/utilities/mergeOpenGraph'
import type { ProductGroup } from '@/data/productCategories'
import { hasLocalizedProductTaxonomy, isLocalizedTaxonomyText } from '@/data/productCategories'
import {
  buildAlternates,
  INDEX_ROBOTS,
  localizedUrl,
  openGraphAlternateLocales,
  openGraphLocale,
} from '@/utilities/seo'

type Props = { params: Promise<{ locale: Locale }> }

const getTaxonomy = async (locale: Locale) => {
  try {
    const payload = await getPayload({ config })
    const global = (await payload.findGlobal({
      slug: 'product-categories',
      locale,
      depth: 0,
      fallbackLocale: false,
      overrideAccess: false,
    })) as unknown as {
      title?: string | null
      intro?: string | null
      groups?: ProductGroup[] | null
    }
    if (hasLocalizedProductTaxonomy(global.groups, locale)) {
      const title = isLocalizedTaxonomyText(global.title, locale) ? global.title : undefined
      const intro = isLocalizedTaxonomyText(global.intro, locale) ? global.intro : undefined
      return { title, intro, groups: global.groups }
    }
  } catch {
    // The static chart below remains available until the global is saved.
  }
  return undefined
}

export default async function ProductsPage({ params }: Props) {
  const { locale } = await params
  const page = await getCMSPage('products', locale)
  const data = toMarketingPageData(page) ?? marketingPages[locale].products
  const taxonomy = await getTaxonomy(locale)
  return <ProductCatalogPage locale={locale} data={data} taxonomy={taxonomy} />
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const page = await getCMSPage('products', locale)
  const data = toMarketingPageData(page) ?? marketingPages[locale].products
  const canonical = localizedUrl(locale, '/products')
  const title =
    locale === 'en'
      ? 'Products | TBM Industrial Group'
      : locale === 'ar'
        ? 'منتجات مجموعة TBM الصناعية'
        : 'محصولات گروه صنعتی TBM | استابلایزر، UPS و تجهیزات برق صنعتی'
  const keywords =
    locale === 'fa'
      ? ['استابلایزر', 'تثبیت کننده ولتاژ', 'UPS', 'یو پی اس', 'دیزل ژنراتور', 'تابلو برق صنعتی', 'قطعات AVR']
      : locale === 'ar'
        ? ['مثبت الجهد', 'UPS', 'مولدات الديزل', 'لوحات كهربائية صناعية']
        : ['voltage stabilizer', 'UPS systems', 'diesel generators', 'industrial electrical panels', 'AVR parts']

  const metaTitle = data.metaTitle || title
  const metaDescription = data.metaDescription || data.intro

  return {
    title: metaTitle,
    description: metaDescription,
    keywords,
    alternates: buildAlternates({ locale, path: '/products' }),
    openGraph: mergeOpenGraph({
      type: 'website',
      siteName: 'TBM Group',
      locale: openGraphLocale(locale),
      alternateLocale: openGraphAlternateLocales(locale),
      title: metaTitle,
      description: metaDescription,
      url: canonical,
      images: [{ url: data.image }],
    }),
    twitter: {
      card: 'summary_large_image',
      title: metaTitle,
      description: metaDescription,
      images: [resolveSocialImage(data.image)],
    },
    robots: INDEX_ROBOTS,
  }
}

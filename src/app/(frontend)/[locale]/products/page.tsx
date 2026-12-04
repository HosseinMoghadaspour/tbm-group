import type { Metadata } from 'next'
import { ProductCatalogPage } from '@/components/MarketingPage/ReferencePages'
import { marketingPages } from '@/data/marketing'
import type { Locale } from '@/i18n/routing'
import { getCMSPage, toMarketingPageData } from '@/utilities/cmsContent'

type Props = { params: Promise<{ locale: Locale }> }

export default async function ProductsPage({ params }: Props) {
  const { locale } = await params
  const page = await getCMSPage('products', locale)
  const data = toMarketingPageData(page) ?? marketingPages[locale].products
  return <ProductCatalogPage locale={locale} data={data} />
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const page = await getCMSPage('products', locale)
  const data = toMarketingPageData(page) ?? marketingPages[locale].products
  const canonical = '/' + locale + '/products'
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
    alternates: {
      canonical,
      languages: { 'fa-IR': '/fa/products', en: '/en/products', ar: '/ar/products', 'x-default': '/fa/products' },
    },
    openGraph: {
      type: 'website',
      siteName: 'TBM Group',
      title: metaTitle,
      description: metaDescription,
      url: canonical,
      images: [{ url: data.image }],
    },
    twitter: { card: 'summary_large_image', title: metaTitle, description: metaDescription },
  }
}

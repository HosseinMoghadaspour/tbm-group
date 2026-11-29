import type { Metadata } from 'next'
import { MarketingPage } from '@/components/MarketingPage'
import { marketingPages } from '@/data/marketing'
import type { Locale } from '@/i18n/routing'

type Props = { params: Promise<{ locale: Locale }> }

export default async function ProductsPage({ params }: Props) {
  const { locale } = await params
  return <MarketingPage locale={locale} path="/products" data={marketingPages[locale].products} />
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const data = marketingPages[locale].products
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

  return {
    title,
    description: data.intro,
    keywords,
    alternates: {
      canonical,
      languages: { 'fa-IR': '/fa/products', en: '/en/products', ar: '/ar/products', 'x-default': '/fa/products' },
    },
    openGraph: {
      type: 'website',
      siteName: 'TBM Group',
      title: data.title,
      description: data.intro,
      url: canonical,
      images: [{ url: data.image }],
    },
    twitter: { card: 'summary_large_image', title: data.title, description: data.intro },
  }
}

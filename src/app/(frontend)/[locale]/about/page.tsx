import type { Metadata } from 'next'
import { MarketingPage } from '@/components/MarketingPage'
import { marketingPages } from '@/data/marketing'
import type { Locale } from '@/i18n/routing'
import { getCMSPage, toMarketingPageData } from '@/utilities/cmsContent'

type Props = { params: Promise<{ locale: Locale }> }

export default async function AboutPage({ params }: Props) {
  const { locale } = await params
  const page = await getCMSPage('about', locale)
  const data = toMarketingPageData(page) ?? marketingPages[locale].about
  return <MarketingPage locale={locale} path="/about" data={data} />
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const page = await getCMSPage('about', locale)
  const data = toMarketingPageData(page) ?? marketingPages[locale].about
  const canonical = '/' + locale + '/about'
  const title =
    locale === 'en'
      ? 'About TBM Industrial Group | Power Electronics Manufacturer'
      : locale === 'ar'
        ? 'عن مجموعة TBM الصناعية | تصنيع إلكترونيات القدرة'
        : 'درباره گروه صنعتی TBM | تولیدکننده تجهیزات الکترونیک قدرت'

  const metaTitle = data.metaTitle || title
  const metaDescription = data.metaDescription || data.intro

  return {
    title: metaTitle,
    description: metaDescription,
    alternates: {
      canonical,
      languages: { 'fa-IR': '/fa/about', en: '/en/about', ar: '/ar/about', 'x-default': '/fa/about' },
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

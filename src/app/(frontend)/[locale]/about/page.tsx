import type { Metadata } from 'next'
import { MarketingPage } from '@/components/MarketingPage'
import { marketingPages } from '@/data/marketing'
import type { Locale } from '@/i18n/routing'

type Props = { params: Promise<{ locale: Locale }> }

export default async function AboutPage({ params }: Props) {
  const { locale } = await params
  return <MarketingPage locale={locale} path="/about" data={marketingPages[locale].about} />
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const data = marketingPages[locale].about
  const canonical = '/' + locale + '/about'
  const title =
    locale === 'en'
      ? 'About TBM Industrial Group | Power Electronics Manufacturer'
      : locale === 'ar'
        ? 'عن مجموعة TBM الصناعية | تصنيع إلكترونيات القدرة'
        : 'درباره گروه صنعتی TBM | تولیدکننده تجهیزات الکترونیک قدرت'

  return {
    title,
    description: data.intro,
    alternates: {
      canonical,
      languages: { 'fa-IR': '/fa/about', en: '/en/about', ar: '/ar/about', 'x-default': '/fa/about' },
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

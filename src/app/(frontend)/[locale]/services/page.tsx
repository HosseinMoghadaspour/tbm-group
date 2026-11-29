import type { Metadata } from 'next'
import { MarketingPage } from '@/components/MarketingPage'
import { marketingPages } from '@/data/marketing'
import type { Locale } from '@/i18n/routing'

type Props = { params: Promise<{ locale: Locale }> }

export default async function ServicesPage({ params }: Props) {
  const { locale } = await params
  return <MarketingPage locale={locale} path="/services" data={marketingPages[locale].services} />
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const data = marketingPages[locale].services
  const canonical = '/' + locale + '/services'
  const title =
    locale === 'en'
      ? 'Technical Services | TBM Industrial Group'
      : locale === 'ar'
        ? 'خدمات مجموعة TBM الصناعية'
        : 'خدمات گروه صنعتی TBM | مشاوره، نصب و خدمات پس از فروش'

  return {
    title,
    description: data.intro,
    alternates: {
      canonical,
      languages: { 'fa-IR': '/fa/services', en: '/en/services', ar: '/ar/services', 'x-default': '/fa/services' },
    },
    openGraph: {
      type: 'website',
      siteName: 'TBM Group',
      title: data.title,
      description: data.intro,
      url: canonical,
      images: [{ url: data.image }],
    },
  }
}

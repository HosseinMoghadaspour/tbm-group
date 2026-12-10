import type { Metadata } from 'next'
import { ServicesLandingPage } from '@/components/MarketingPage/ReferencePages'
import { marketingPages } from '@/data/marketing'
import type { Locale } from '@/i18n/routing'
import { getCMSPage, toMarketingPageData } from '@/utilities/cmsContent'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

type Props = { params: Promise<{ locale: Locale }> }

export default async function ServicesPage({ params }: Props) {
  const { locale } = await params
  const page = await getCMSPage('services', locale)
  const data = toMarketingPageData(page) ?? marketingPages[locale].services
  return <ServicesLandingPage locale={locale} data={data} />
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const page = await getCMSPage('services', locale)
  const data = toMarketingPageData(page) ?? marketingPages[locale].services
  const canonical = '/' + locale + '/services'
  const title =
    locale === 'en'
      ? 'Technical Services | TBM Industrial Group'
      : locale === 'ar'
        ? 'خدمات مجموعة TBM الصناعية'
        : 'خدمات گروه صنعتی TBM | مشاوره، نصب و خدمات پس از فروش'

  const metaTitle = data.metaTitle || title
  const metaDescription = data.metaDescription || data.intro

  return {
    title: metaTitle,
    description: metaDescription,
    alternates: {
      canonical,
      languages: { 'fa-IR': '/fa/services', en: '/en/services', ar: '/ar/services', 'x-default': '/fa/services' },
    },
    openGraph: mergeOpenGraph({
      type: 'website',
      siteName: 'TBM Group',
      title: metaTitle,
      description: metaDescription,
      url: canonical,
      images: [{ url: data.image }],
    }),
  }
}

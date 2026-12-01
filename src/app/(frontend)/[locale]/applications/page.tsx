import type { Metadata } from 'next'
import { MarketingPage } from '@/components/MarketingPage'
import { marketingPages } from '@/data/marketing'
import type { Locale } from '@/i18n/routing'
import { getCMSPage, toMarketingPageData } from '@/utilities/cmsContent'

type Props = { params: Promise<{ locale: Locale }> }

export default async function ApplicationsPage({ params }: Props) {
  const { locale } = await params
  const page = await getCMSPage('applications', locale) ?? await getCMSPage('projects', locale)
  const data = toMarketingPageData(page) ?? marketingPages[locale].projects
  return <MarketingPage locale={locale} path="/applications" data={data} />
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const page = await getCMSPage('applications', locale) ?? await getCMSPage('projects', locale)
  const data = toMarketingPageData(page) ?? marketingPages[locale].projects
  const canonical = '/' + locale + '/applications'
  const title =
    locale === 'en'
      ? 'Industrial Applications and Solutions | TBM Group'
      : locale === 'ar'
        ? 'مجالات الاستخدام والحلول | TBM'
        : 'حوزه‌های کاربرد و راهکارهای صنعتی | گروه صنعتی TBM'

  const metaTitle = data.metaTitle || title
  const metaDescription = data.metaDescription || data.intro

  return {
    title: metaTitle,
    description: metaDescription,
    alternates: {
      canonical,
      languages: {
        'fa-IR': '/fa/applications',
        en: '/en/applications',
        ar: '/ar/applications',
        'x-default': '/fa/applications',
      },
    },
    openGraph: {
      type: 'website',
      siteName: 'TBM Group',
      title: metaTitle,
      description: metaDescription,
      url: canonical,
      images: [{ url: data.image }],
    },
  }
}

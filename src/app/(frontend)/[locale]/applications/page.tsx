import type { Metadata } from 'next'
import { MarketingPage } from '@/components/MarketingPage'
import { marketingPages } from '@/data/marketing'
import type { Locale } from '@/i18n/routing'

type Props = { params: Promise<{ locale: Locale }> }

export default async function ApplicationsPage({ params }: Props) {
  const { locale } = await params
  return <MarketingPage locale={locale} path="/applications" data={marketingPages[locale].projects} />
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const data = marketingPages[locale].projects
  const canonical = '/' + locale + '/applications'
  const title =
    locale === 'en'
      ? 'Industrial Applications and Solutions | TBM Group'
      : locale === 'ar'
        ? 'مجالات الاستخدام والحلول | TBM'
        : 'حوزه‌های کاربرد و راهکارهای صنعتی | گروه صنعتی TBM'

  return {
    title,
    description: data.intro,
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
      title: data.title,
      description: data.intro,
      url: canonical,
      images: [{ url: data.image }],
    },
  }
}

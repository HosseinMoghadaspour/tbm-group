import type { Metadata } from 'next'
import { PortfolioPage } from '@/components/PortfolioPage'
import { marketingPages } from '@/data/marketing'
import type { Locale } from '@/i18n/routing'
import { getCMSPage, toMarketingPageData } from '@/utilities/cmsContent'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { getServerSideURL } from '@/utilities/getURL'

type Props = { params: Promise<{ locale: Locale }> }

export default async function ApplicationsPage({ params }: Props) {
  const { locale } = await params
  const base = getServerSideURL()
  const url = base + '/' + locale + '/applications'
  const title =
    locale === 'en'
      ? 'Industrial Applications and Solutions'
      : locale === 'ar'
        ? 'مجالات الاستخدام والحلول'
        : 'حوزه‌های کاربرد و راهکارهای صنعتی'
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': url + '#webpage',
        url,
        name: title,
        inLanguage: locale,
        isPartOf: { '@id': base + '/#website' },
        about: { '@id': base + '/#business' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: locale === 'en' ? 'Home' : locale === 'ar' ? 'الرئيسية' : 'صفحه اصلی', item: base + '/' + locale },
          { '@type': 'ListItem', position: 2, name: title, item: url },
        ],
      },
    ],
  }
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />
      <PortfolioPage locale={locale} />
    </>
  )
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

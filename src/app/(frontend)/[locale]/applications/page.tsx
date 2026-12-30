import type { Metadata } from 'next'
import { PortfolioPage } from '@/components/PortfolioPage'
import { marketingPages } from '@/data/marketing'
import type { Locale } from '@/i18n/routing'
import { getCMSPage, toMarketingPageData } from '@/utilities/cmsContent'
import { mergeOpenGraph, resolveSocialImage } from '@/utilities/mergeOpenGraph'
import { getServerSideURL } from '@/utilities/getURL'
import {
  buildAlternates,
  localizedUrl,
  openGraphAlternateLocales,
  openGraphLocale,
  schemaLanguage,
} from '@/utilities/seo'
import { portfolioContent } from '@/data/portfolio'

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
  const portfolio = portfolioContent[locale] ?? portfolioContent.fa
  const projects = portfolio.groups.flatMap((group) =>
    group.projects.map((project) => ({ project, group })),
  )
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': url + '#webpage',
        url,
        name: title,
        description: portfolio.subtitle,
        inLanguage: schemaLanguage(locale),
        isPartOf: { '@id': base + '/#website' },
        about: { '@id': base + '/#business' },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: projects.length,
          itemListElement: projects.map(({ project, group }, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: project.name,
            item: {
              '@type': 'Thing',
              name: project.name,
              description: `${group.title} — ${project.city}`,
            },
          })),
        },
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
  const canonical = localizedUrl(locale, '/applications')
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
    alternates: buildAlternates({ locale, path: '/applications' }),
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
  }
}

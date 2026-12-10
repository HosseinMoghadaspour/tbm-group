import type { Metadata } from 'next'
import { MarketingPage } from '@/components/MarketingPage'
import { AboutCompanyPage } from '@/components/AboutCompanyPage'
import { aboutContentFa } from '@/data/about-content-fa'
import { marketingPages } from '@/data/marketing'
import type { Locale } from '@/i18n/routing'
import { getCMSPage, toMarketingPageData } from '@/utilities/cmsContent'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

type Props = { params: Promise<{ locale: Locale }> }

export default async function AboutPage({ params }: Props) {
  const { locale } = await params

  // The supplied Persian company profile is the canonical Persian page copy.
  // Other locales continue to use their editable Payload CMS content.
  if (locale === 'fa') return <AboutCompanyPage />

  const page = await getCMSPage('about', locale)
  const data = toMarketingPageData(page) ?? marketingPages[locale].about
  return <MarketingPage locale={locale} path="/about" data={data} />
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const canonical = '/' + locale + '/about'

  if (locale === 'fa') {
    return {
      title: aboutContentFa.metaTitle,
      description: aboutContentFa.metaDescription,
      alternates: {
        canonical,
        languages: { 'fa-IR': '/fa/about', en: '/en/about', ar: '/ar/about', 'x-default': '/fa/about' },
      },
      openGraph: mergeOpenGraph({
        type: 'website',
        siteName: 'TBM Group',
        title: aboutContentFa.metaTitle,
        description: aboutContentFa.metaDescription,
        url: canonical,
        images: [{ url: aboutContentFa.heroImage }],
      }),
      twitter: {
        card: 'summary_large_image',
        title: aboutContentFa.metaTitle,
        description: aboutContentFa.metaDescription,
      },
    }
  }

  const page = await getCMSPage('about', locale)
  const data = toMarketingPageData(page) ?? marketingPages[locale].about
  const title =
    locale === 'en'
      ? 'About TBM Industrial Group | Power Electronics Manufacturer'
      : 'عن مجموعة TBM الصناعية | تصنيع إلكترونيات القدرة'

  const metaTitle = data.metaTitle || title
  const metaDescription = data.metaDescription || data.intro

  return {
    title: metaTitle,
    description: metaDescription,
    alternates: {
      canonical,
      languages: { 'fa-IR': '/fa/about', en: '/en/about', ar: '/ar/about', 'x-default': '/fa/about' },
    },
    openGraph: mergeOpenGraph({
      type: 'website',
      siteName: 'TBM Group',
      title: metaTitle,
      description: metaDescription,
      url: canonical,
      images: [{ url: data.image }],
    }),
    twitter: { card: 'summary_large_image', title: metaTitle, description: metaDescription },
  }
}

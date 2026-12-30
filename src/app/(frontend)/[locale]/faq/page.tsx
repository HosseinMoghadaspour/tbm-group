import type { Metadata } from 'next'
import { FAQPage } from '@/components/FAQPage'
import type { Locale } from '@/i18n/routing'
import { faqContent } from '@/data/faq-content'
import { faqContentFa } from '@/data/faq-content-fa'
import { extraCustomerFaqGroups } from '@/data/faq-extra'
import { getCMSFaqContent } from '@/utilities/cmsContent'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import {
  buildAlternates,
  localizedUrl,
  openGraphAlternateLocales,
  openGraphLocale,
} from '@/utilities/seo'

type Props = { params: Promise<{ locale: Locale }> }

async function getFAQPageContent(locale: Locale) {
  const base = locale === 'fa' ? faqContentFa : ((await getCMSFaqContent(locale)) ?? faqContent[locale])
  return {
    ...base,
    groups: [...base.groups, ...(extraCustomerFaqGroups[locale] ?? [])],
  }
}

export default async function FaqRoute({ params }: Props) {
  const { locale } = await params
  const content = await getFAQPageContent(locale)
  return <FAQPage locale={locale} content={content} />
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const content = await getFAQPageContent(locale)
  const title =
    content.metaTitle ||
    content.title ||
    (locale === 'en'
      ? 'FAQ | Voltage Stabilizers, UPS and TBM Services'
      : locale === 'ar'
        ? 'الأسئلة الشائعة | مثبتات الجهد وأنظمة UPS وخدمات TBM'
        : 'پرسش‌های متداول UPS و استابلایزر | گروه صنعتی TBM')
  const description =
    content.metaDescription ||
    content.intro ||
    'پاسخ پرسش‌های متداول درباره تجهیزات برق و انرژی گروه صنعتی TBM.'
  const canonical = localizedUrl(locale, '/faq')

  return {
    title,
    description,
    alternates: buildAlternates({ locale, path: '/faq' }),
    openGraph: mergeOpenGraph({
      type: 'website',
      siteName: 'TBM Group',
      locale: openGraphLocale(locale),
      alternateLocale: openGraphAlternateLocales(locale),
      title,
      description,
      url: canonical,
    }),
    twitter: { card: 'summary_large_image', title, description, images: ['/og/tbm-og.png'] },
  }
}

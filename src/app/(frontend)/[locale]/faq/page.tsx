import type { Metadata } from 'next'
import { FAQPage } from '@/components/FAQPage'
import type { Locale } from '@/i18n/routing'
import { faqContent } from '@/data/faq-content'
import { faqContentFa } from '@/data/faq-content-fa'
import { getCMSFaqContent } from '@/utilities/cmsContent'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

type Props = { params: Promise<{ locale: Locale }> }

async function getFAQPageContent(locale: Locale) {
  if (locale === 'fa') return faqContentFa
  return (await getCMSFaqContent(locale)) ?? faqContent[locale]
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
  const canonical = '/' + locale + '/faq'

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: { 'fa-IR': '/fa/faq', en: '/en/faq', ar: '/ar/faq', 'x-default': '/fa/faq' },
    },
    openGraph: mergeOpenGraph({
      type: 'website',
      siteName: 'TBM Group',
      title,
      description,
      url: canonical,
    }),
    twitter: { card: 'summary_large_image', title, description },
  }
}

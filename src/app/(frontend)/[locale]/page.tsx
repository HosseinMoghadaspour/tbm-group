import type { Metadata } from 'next'
import { TbmHome } from '@/components/TbmHome'
import type { Locale } from '@/i18n/routing'
import { getCMSHomeCopy } from '@/utilities/cmsContent'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import {
  buildAlternates,
  INDEX_ROBOTS,
  localizedUrl,
  openGraphAlternateLocales,
  openGraphLocale,
} from '@/utilities/seo'


type PageArgs = {
  params: Promise<{ locale: Locale }>
}

export const revalidate = 600

const seoByLocale: Record<Locale, { title: string; description: string; keywords: string[] }> = {
  fa: {
    title: 'گروه صنعتی TBM | تولید استابلایزر، UPS و تجهیزات برق صنعتی',
    description:
      'گروه صنعتی TBM از سال ۱۳۸۶ طراح و تولیدکننده ادوات الکترونیک قدرت، استابلایزر، UPS و تجهیزات برق صنعتی است؛ همراه با مشاوره، نصب و خدمات پس از فروش.',
    keywords: [
      'گروه صنعتی TBM',
      'استابلایزر',
      'تثبیت کننده ولتاژ',
      'یو پی اس',
      'UPS',
      'تابلو برق صنعتی',
      'دیزل ژنراتور',
      'تجهیزات الکترونیک قدرت',
      'خدمات برق صنعتی',
    ],
  },
  en: {
    title: 'TBM Industrial Group | Stabilizers, UPS and Power Equipment',
    description:
      'TBM Industrial Group designs and supplies power electronics, stabilizers, UPS systems, panels and power equipment, with installation and after-sales support.',
    keywords: [
      'TBM Industrial Group',
      'voltage stabilizer',
      'UPS systems',
      'industrial electrical panels',
      'diesel generator parts',
      'power electronics',
    ],
  },
  ar: {
    title: 'مجموعة TBM الصناعية | مثبتات الجهد وأنظمة UPS',
    description:
      'مجموعة TBM الصناعية تصمم وتورد إلكترونيات القدرة ومثبتات الجهد وأنظمة UPS واللوحات الصناعية، مع الاستشارات والتركيب وخدمات ما بعد البيع.',
    keywords: [
      'مجموعة TBM الصناعية',
      'مثبت الجهد',
      'أنظمة UPS',
      'لوحات كهربائية صناعية',
      'إلكترونيات القدرة',
    ],
  },
}

export default async function HomePage({ params }: PageArgs) {
  const { locale } = await params
  return <TbmHome locale={locale} />
}

export async function generateMetadata({ params }: PageArgs): Promise<Metadata> {
  const { locale } = await params
  const cms = await getCMSHomeCopy(locale)
  const fallback = seoByLocale[locale] ?? seoByLocale.fa
  const seo = {
    title: cms?.metaTitle || cms?.title || fallback.title,
    description: cms?.metaDescription || cms?.description || fallback.description,
    keywords: fallback.keywords,
  }
  const canonical = localizedUrl(locale, '')
  const alternates = buildAlternates({ locale, path: '' })

  return {
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    alternates,
    openGraph: mergeOpenGraph({
      type: 'website',
      siteName: 'TBM Group',
      locale: openGraphLocale(locale),
      alternateLocale: openGraphAlternateLocales(locale),
      title: seo.title,
      description: seo.description,
      url: canonical,
    }),
    twitter: {
      card: 'summary_large_image',
      title: seo.title,
      description: seo.description,
      images: ['/og/tbm-og.png'],
    },
    robots: INDEX_ROBOTS,
  }
}

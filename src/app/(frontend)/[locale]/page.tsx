import type { Metadata } from 'next'
import { TbmHome } from '@/components/TbmHome'
import type { Locale } from '@/i18n/routing'
import { getCMSHomeCopy } from '@/utilities/cmsContent'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

type PageArgs = {
  params: Promise<{ locale: Locale }>
}

const seoByLocale: Record<Locale, { title: string; description: string; keywords: string[] }> = {
  fa: {
    title: 'گروه صنعتی TBM | تولید استابلایزر، UPS و تجهیزات برق صنعتی',
    description:
      'گروه صنعتی TBM از سال ۱۳۸۶ در زمینه طراحی و تولید تجهیزات الکترونیک قدرت، استابلایزر، یو پی اس، تابلو برق صنعتی و تأمین تجهیزات برق فعالیت می‌کند. مشاوره، نصب و خدمات پس از فروش.',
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
    title: 'TBM Industrial Group | Voltage Stabilizers, UPS and Industrial Power Equipment',
    description:
      'Since 2007, TBM Industrial Group has designed and supplied power electronics, voltage stabilizers, UPS systems, industrial electrical panels and power equipment, with consultation, installation and after-sales support.',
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
    title: 'مجموعة TBM الصناعية | مثبتات الجهد وأنظمة UPS ومعدات الطاقة الصناعية',
    description:
      'منذ عام 2007، تعمل مجموعة TBM الصناعية في تصميم وتوريد إلكترونيات القدرة ومثبتات الجهد وأنظمة UPS واللوحات الكهربائية الصناعية، مع الاستشارات والتركيب وخدمات ما بعد البيع.',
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
  const canonicalPath = `/${locale}`

  return {
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    alternates: {
      canonical: canonicalPath,
      languages: {
        'fa-IR': '/fa',
        'en': '/en',
        'ar': '/ar',
        'x-default': '/fa',
      },
    },
    openGraph: mergeOpenGraph({
      type: 'website',
      siteName: 'TBM Group',
      locale: locale === 'fa' ? 'fa_IR' : locale === 'ar' ? 'ar_AR' : 'en_US',
      title: seo.title,
      description: seo.description,
      url: canonicalPath,
    }),
    twitter: {
      card: 'summary_large_image',
      title: seo.title,
      description: seo.description,
    },
    robots: {
      index: true,
      follow: true,
    },
  }
}

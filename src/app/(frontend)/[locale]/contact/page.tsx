import type { Metadata } from 'next'
import type { Locale } from '@/i18n/routing'
import { ContactPage } from '@/components/ContactPage'
import { getCMSContactContent } from '@/utilities/cmsContent'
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

const metadataByLocale: Record<Locale, { title: string; description: string }> = {
  fa: {
    title: 'تماس با گروه صنعتی TBM | تلفن و دفتر مرکزی',
    description:
      'راه‌های ارتباط با گروه صنعتی TBM؛ تلفن تهران و دزفول، ایمیل فروش و پشتیبانی، نشانی کارخانه و فرم ثبت درخواست، شکایت و مشاوره.',
  },
  en: {
    title: 'Contact TBM Industrial Group | Sales, Support and Head Office',
    description:
      'Contact TBM Industrial Group about stabilizers, UPS systems and power equipment. Call sales or support, email us, or submit a request.',
  },
  ar: {
    title: 'اتصل بمجموعة TBM الصناعية | المبيعات والدعم والمكتب الرئيسي',
    description:
      'تواصل مع مجموعة TBM الصناعية للاستفسار عن مثبتات الجهد وأنظمة UPS ومعدات الطاقة. أرقام المبيعات والدعم والبريد الإلكتروني ونموذج الطلب.',
  },
}

export default async function ContactRoute({ params }: PageArgs) {
  const { locale } = await params
  const content = await getCMSContactContent(locale)
  return <ContactPage locale={locale} content={content} />
}

export async function generateMetadata({ params }: PageArgs): Promise<Metadata> {
  const { locale } = await params
  const content = await getCMSContactContent(locale)
  const fallback = metadataByLocale[locale] ?? metadataByLocale.fa
  const meta = {
    title: content?.metaTitle || content?.title || fallback.title,
    description: content?.metaDescription || content?.intro || fallback.description,
  }
  const canonical = localizedUrl(locale, '/contact')

  return {
    title: meta.title,
    description: meta.description,
    alternates: buildAlternates({ locale, path: '/contact' }),
    openGraph: mergeOpenGraph({
      type: 'website',
      siteName: 'TBM Group',
      locale: openGraphLocale(locale),
      alternateLocale: openGraphAlternateLocales(locale),
      title: meta.title,
      description: meta.description,
      url: canonical,
    }),
    twitter: {
      card: 'summary_large_image',
      title: meta.title,
      description: meta.description,
      images: ['/og/tbm-og.png'],
    },
    robots: INDEX_ROBOTS,
  }
}

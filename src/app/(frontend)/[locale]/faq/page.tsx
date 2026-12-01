import type { Metadata } from 'next'
import { FAQPage } from '@/components/FAQPage'
import type { Locale } from '@/i18n/routing'
import { getCMSFaqContent } from '@/utilities/cmsContent'

type Props = { params: Promise<{ locale: Locale }> }

const meta = {
  fa: {
    title: 'سوالات متداول استابلایزر و UPS | راهنمای خرید و خدمات TBM',
    description: 'پاسخ پرسش‌های متداول درباره انتخاب استابلایزر، تفاوت UPS و تثبیت‌کننده ولتاژ، قیمت، نصب، گارانتی و خدمات پس از فروش گروه صنعتی TBM.',
  },
  en: {
    title: 'FAQ | Voltage Stabilizers, UPS and TBM Services',
    description: 'Answers about voltage stabilizer selection, UPS systems, quotations, installation, warranty and after-sales support from TBM Industrial Group.',
  },
  ar: {
    title: 'الأسئلة الشائعة | مثبتات الجهد وأنظمة UPS وخدمات TBM',
    description: 'إجابات حول اختيار مثبت الجهد وأنظمة UPS والأسعار والتركيب والضمان وخدمات ما بعد البيع من مجموعة TBM الصناعية.',
  },
} satisfies Record<Locale, { title: string; description: string }>

export default async function FaqRoute({ params }: Props) {
  const { locale } = await params
  const content = await getCMSFaqContent(locale)
  return <FAQPage locale={locale} content={content} />
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const content = await getCMSFaqContent(locale)
  const title = content?.metaTitle || content?.title || meta[locale].title
  const description = content?.metaDescription || content?.intro || meta[locale].description
  const canonical = '/' + locale + '/faq'
  return {
    title,
    description,
    alternates: {
      canonical,
      languages: { 'fa-IR': '/fa/faq', en: '/en/faq', ar: '/ar/faq', 'x-default': '/fa/faq' },
    },
    openGraph: {
      type: 'website',
      siteName: 'TBM Group',
      title,
      description,
      url: canonical,
    },
  }
}

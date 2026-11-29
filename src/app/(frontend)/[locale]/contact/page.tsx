import type { Metadata } from 'next'
import type { Locale } from '@/i18n/routing'
import { ContactPage } from '@/components/ContactPage'

type PageArgs = {
  params: Promise<{ locale: Locale }>
}

const metadataByLocale: Record<Locale, { title: string; description: string }> = {
  fa: {
    title: 'تماس با گروه صنعتی TBM | تلفن فروش، خدمات پس از فروش و دفتر مرکزی',
    description:
      'راه‌های ارتباط با گروه صنعتی TBM؛ تلفن دفتر تهران و دفتر مرکزی دزفول، ایمیل فروش و پشتیبانی، نشانی کارخانه، نقشه و فرم ثبت درخواست، شکایت و مشاوره استابلایزر و UPS.',
  },
  en: {
    title: 'Contact TBM Industrial Group | Sales, Support and Head Office',
    description:
      'Contact TBM Industrial Group for voltage stabilizers, UPS systems and industrial power equipment. Find sales and support phone numbers, email addresses, the Dezful office location and request form.',
  },
  ar: {
    title: 'اتصل بمجموعة TBM الصناعية | المبيعات والدعم والمكتب الرئيسي',
    description:
      'تواصل مع مجموعة TBM الصناعية للاستفسار عن مثبتات الجهد وأنظمة UPS ومعدات الطاقة الصناعية. تعرّف على أرقام المبيعات والدعم والبريد الإلكتروني وعنوان مكتب دزفول ونموذج الطلب.',
  },
}

export default async function ContactRoute({ params }: PageArgs) {
  const { locale } = await params
  return <ContactPage locale={locale} />
}

export async function generateMetadata({ params }: PageArgs): Promise<Metadata> {
  const { locale } = await params
  const meta = metadataByLocale[locale] ?? metadataByLocale.fa
  const canonical = '/' + locale + '/contact'

  return {
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical,
      languages: {
        'fa-IR': '/fa/contact',
        en: '/en/contact',
        ar: '/ar/contact',
        'x-default': '/fa/contact',
      },
    },
    openGraph: {
      type: 'website',
      siteName: 'TBM Group',
      locale: locale === 'fa' ? 'fa_IR' : locale === 'ar' ? 'ar_AR' : 'en_US',
      title: meta.title,
      description: meta.description,
      url: canonical,
    },
    twitter: {
      card: 'summary_large_image',
      title: meta.title,
      description: meta.description,
    },
    robots: { index: true, follow: true },
  }
}

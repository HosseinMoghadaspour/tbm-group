import type { Metadata } from 'next'

import { CrmPage } from '@/components/CrmPage'
import type { Locale } from '@/i18n/routing'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

type Props = {
  params: Promise<{ locale: Locale }>
}

const meta = {
  fa: {
    title: 'ثبت درخواست و پیگیری مشتری | گروه صنعتی TBM',
    description:
      'ثبت درخواست مشتریان TBM؛ استعلام قیمت، مشاوره خرید، پشتیبانی، خدمات پس از فروش و ثبت شکایت با کد پیگیری.',
  },
  en: {
    title: 'Customer Request and Follow-up | TBM Industrial Group',
    description:
      'Submit a TBM customer request: quotation, technical consultation, support, after-sales service or complaint with professional follow-up.',
  },
  ar: {
    title: 'تسجيل طلب العميل ومتابعته | مجموعة TBM الصناعية',
    description:
      'تسجيل طلبات عملاء TBM: عرض سعر، استشارة فنية، دعم، خدمات ما بعد البيع أو شكوى مع متابعة احترافية.',
  },
} satisfies Record<Locale, { title: string; description: string }>

export default async function Page({ params }: Props) {
  const { locale } = await params
  return <CrmPage locale={locale} />
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = meta[locale] ?? meta.fa
  const canonical = '/' + locale + '/crm'

  return {
    title: t.title,
    description: t.description,
    alternates: {
      canonical,
      languages: {
        'fa-IR': '/fa/crm',
        en: '/en/crm',
        ar: '/ar/crm',
        'x-default': '/fa/crm',
      },
    },
    openGraph: mergeOpenGraph({
      type: 'website',
      siteName: 'TBM Group',
      title: t.title,
      description: t.description,
      url: canonical,
    }),
  }
}

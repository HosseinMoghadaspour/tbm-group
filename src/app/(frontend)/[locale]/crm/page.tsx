import type { Metadata } from 'next'

import { CrmPage } from '@/components/CrmPage'
import type { Locale } from '@/i18n/routing'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { getServerSideURL } from '@/utilities/getURL'
import {
  buildAlternates,
  localizedUrl,
  openGraphAlternateLocales,
  openGraphLocale,
  schemaLanguage,
} from '@/utilities/seo'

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
  const t = meta[locale] ?? meta.fa
  const base = getServerSideURL()
  const pageUrl = localizedUrl(locale, '/crm')
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': pageUrl + '#webpage',
        url: pageUrl,
        name: t.title,
        description: t.description,
        inLanguage: schemaLanguage(locale),
        isPartOf: { '@id': base + '/#website' },
        about: { '@id': base + '/#business' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: locale === 'en' ? 'Home' : locale === 'ar' ? 'الرئيسية' : 'صفحه اصلی',
            item: base + '/' + locale,
          },
          { '@type': 'ListItem', position: 2, name: t.title, item: pageUrl },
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
      <CrmPage locale={locale} />
    </>
  )
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = meta[locale] ?? meta.fa
  const canonical = localizedUrl(locale, '/crm')

  return {
    title: t.title,
    description: t.description,
    alternates: buildAlternates({ locale, path: '/crm' }),
    openGraph: mergeOpenGraph({
      type: 'website',
      siteName: 'TBM Group',
      locale: openGraphLocale(locale),
      alternateLocale: openGraphAlternateLocales(locale),
      title: t.title,
      description: t.description,
      url: canonical,
    }),
    twitter: {
      card: 'summary_large_image',
      title: t.title,
      description: t.description,
      images: ['/og/tbm-og.png'],
    },
  }
}

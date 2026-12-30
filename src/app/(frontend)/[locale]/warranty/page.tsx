import type { Metadata } from 'next'

import { WarrantyPage } from '@/components/WarrantyPage'
import type { Locale } from '@/i18n/routing'
import { mergeOpenGraph, resolveSocialImage } from '@/utilities/mergeOpenGraph'
import {
  buildAlternates,
  localizedUrl,
  openGraphAlternateLocales,
  openGraphLocale,
} from '@/utilities/seo'

type Props = {
  params: Promise<{ locale: Locale }>
}

const meta = {
  fa: {
    title: 'گارانتی، خدمات و خدمات پس از فروش | گروه صنعتی TBM',
    description:
      'قوانین گارانتی، شرایط و قوانین شرکت، خدمات پس از فروش، ثبت شکایات و بازرسی، حریم خصوصی و پیگیری درخواست‌های مشتریان گروه صنعتی TBM.',
  },
  en: {
    title: 'Warranty, Service and After-Sales | TBM Industrial Group',
    description:
      'Warranty rules, company terms, after-sales service, complaints, privacy and customer request tracking at TBM Industrial Group.',
  },
  ar: {
    title: 'الضمان والخدمة وخدمات ما بعد البيع | مجموعة TBM الصناعية',
    description:
      'قواعد الضمان وشروط الشركة وخدمات ما بعد البيع والشكاوى والخصوصية ومتابعة طلبات العملاء في مجموعة TBM الصناعية.',
  },
} satisfies Record<Locale, { title: string; description: string }>

export default async function Page({ params }: Props) {
  const { locale } = await params
  return <WarrantyPage locale={locale} />
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = meta[locale] ?? meta.fa
  const canonical = localizedUrl(locale, '/warranty')

  return {
    title: t.title,
    description: t.description,
    alternates: buildAlternates({ locale, path: '/warranty' }),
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
      images: [resolveSocialImage('/og/tbm-og.png')],
    },
  }
}

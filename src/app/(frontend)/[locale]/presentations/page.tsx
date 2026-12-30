import type { Metadata } from 'next'
import Link from 'next/link'

import { BrandLogo } from '@/components/BrandLogo'
import { DepthDecor } from '@/components/DepthDecor'
import type { Locale } from '@/i18n/routing'
import { withBrand } from '@/utilities/seoTitle'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { getServerSideURL } from '@/utilities/getURL'
import { getPresentationsCatalog } from '@/utilities/archiveContent'
import {
  buildAlternates,
  localizedUrl,
  openGraphAlternateLocales,
  openGraphLocale,
} from '@/utilities/seo'

export const revalidate = 600

type Args = {
  params: Promise<{ locale: Locale }>
}

type PresentationCard = {
  id: number
  title: string
  slug: string
  description?: string | null
  coverImage?: { url?: string | null; alt?: string | null } | number | null
  file?: { url?: string | null; filename?: string | null; filesize?: number | null } | number | null
  publishedAt?: string | null
}

const copy = {
  fa: {
    eyebrow: 'مرکز دانش فنی TBM',
    title: 'ارائه‌ها و اسلایدهای آموزشی',
    description:
      'فایل‌های پاورپوینت قابل ویرایش که همراه مقالات فنی گروه صنعتی TBM تهیه شده‌اند.',
    empty: 'هنوز ارائه‌ای منتشر نشده است.',
    download: 'دانلود پاورپوینت',
    view: 'مشاهده جزئیات',
    articles: 'بازگشت به مقالات',
  },
  en: {
    eyebrow: 'TBM knowledge center',
    title: 'Technical presentations and slides',
    description:
      'Editable PowerPoint decks prepared alongside TBM Industrial Group technical articles.',
    empty: 'No presentations have been published yet.',
    download: 'Download PowerPoint',
    view: 'View details',
    articles: 'Back to articles',
  },
  ar: {
    eyebrow: 'مركز المعرفة الفني TBM',
    title: 'العروض التقديمية والشرائح التعليمية',
    description:
      'ملفات PowerPoint قابلة للتحرير أُعدت مع مقالات مجموعة TBM الصناعية الفنية.',
    empty: 'لم يتم نشر أي عرض تقديمي بعد.',
    download: 'تنزيل PowerPoint',
    view: 'عرض التفاصيل',
    articles: 'العودة إلى المقالات',
  },
} satisfies Record<Locale, Record<string, string>>

export default async function PresentationsPage({ params }: Args) {
  const { locale } = await params
  const presentations = (await getPresentationsCatalog(locale)) as unknown as PresentationCard[]
  const t = copy[locale]
  const base = getServerSideURL()
  const canonical = base + '/' + locale + '/presentations'
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': canonical + '#webpage',
        url: canonical,
        name: t.title,
        description: t.description,
        inLanguage: locale === 'fa' ? 'fa-IR' : locale,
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
          { '@type': 'ListItem', position: 2, name: t.title, item: canonical },
        ],
      },
      ...(presentations.length
        ? [
            {
              '@type': 'ItemList',
              itemListElement: presentations.map((presentation, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                name: presentation.title,
                url: base + '/' + locale + '/presentations/' + presentation.slug,
              })),
            },
          ]
        : []),
    ],
  }

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#061729] px-5 pb-20 pt-32 text-[#f4f7fa] md:pt-36">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />
      <DepthDecor variant="both" side="end" bounded />
      <div className="relative z-[2] mx-auto max-w-6xl">
        <div className="relative mb-5 w-[146px] rounded-2xl border border-[#fff6e0]/90 bg-gradient-to-br from-[#fffaf0] via-[#ead9bb] to-[#d4ba8c] px-4 pb-3 pt-2.5 shadow-[0_18px_38px_rgba(0,0,0,.38),0_0_0_5px_rgba(201,157,85,.1)]">
          <BrandLogo
            className="block h-auto w-full object-contain"
            width={146}
            height={53}
            priority
            alt={locale === 'en' ? 'TBM Industrial Group' : locale === 'ar' ? 'مجموعة TBM الصناعية' : 'گروه صنعتی TBM'}
          />
        </div>
        <p className="text-xs font-black tracking-[0.25em] text-[#efd39d]">{t.eyebrow}</p>
        <h1 className="mt-3 text-3xl font-black text-[#f4f7fa] md:text-5xl">{t.title}</h1>
        <p className="mt-4 max-w-2xl text-sm leading-8 text-[#aebdcb] md:text-base">
          {t.description}
        </p>
        <div className="mt-6">
          <Link
            href={`/${locale}/posts`}
            className="text-sm font-bold text-[#efd39d] underline decoration-[#c99d55] underline-offset-4"
          >
            {t.articles}
          </Link>
        </div>

        {presentations.length === 0 ? (
          <p className="mt-12 rounded-xl border border-dashed border-[#c99d55]/40 bg-[#081f33] p-8 text-center text-sm text-[#aebdcb]">
            {t.empty}
          </p>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {presentations.map((presentation) => {
              const cover =
                presentation.coverImage && typeof presentation.coverImage === 'object'
                  ? presentation.coverImage
                  : null
              const file =
                presentation.file && typeof presentation.file === 'object'
                  ? presentation.file
                  : null

              return (
                <article
                  key={presentation.id}
                  className="flex h-full flex-col overflow-hidden rounded-xl border border-[#c99d55]/30 bg-[#081f33] shadow-[0_10px_26px_rgba(0,0,0,.2)] transition duration-300 hover:-translate-y-1 hover:border-[#c99d55]/70 hover:shadow-[0_20px_42px_rgba(0,0,0,.34)]"
                >
                  {cover?.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={cover.url}
                      alt={cover.alt || presentation.title}
                      className="aspect-[16/9] w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="aspect-[16/9] w-full bg-gradient-to-br from-[#0a1e32] via-[#153653] to-[#a77b3c]" />
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="text-lg font-extrabold text-[#f4f7fa]">{presentation.title}</h2>
                    {presentation.description ? (
                      <p className="mt-2 line-clamp-3 text-sm leading-7 text-[#aebdcb]">
                        {presentation.description}
                      </p>
                    ) : null}
                    <div className="mt-auto flex flex-wrap gap-3 pt-5">
                      <Link
                        href={`/${locale}/presentations/${presentation.slug}`}
                        className="inline-flex min-h-11 items-center rounded-lg border border-[#c99d55]/40 px-4 text-xs font-bold text-[#efd39d]"
                      >
                        {t.view}
                      </Link>
                      {file?.url ? (
                        <a
                          href={file.url}
                          download={file.filename || undefined}
                          className="inline-flex min-h-11 items-center rounded-lg bg-[#c99d55] px-4 text-xs font-bold text-[#061729]"
                        >
                          {t.download}
                        </a>
                      ) : null}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale } = await params
  const t = copy[locale]
  const canonical = localizedUrl(locale, '/presentations')
  const title = withBrand(t.title)
  return {
    title: { absolute: title },
    description: t.description,
    alternates: buildAlternates({ locale, path: '/presentations' }),
    openGraph: mergeOpenGraph({
      type: 'website',
      siteName: 'TBM Group',
      locale: openGraphLocale(locale),
      alternateLocale: openGraphAlternateLocales(locale),
      title,
      description: t.description,
      url: canonical,
    }),
    twitter: {
      card: 'summary_large_image',
      title,
      description: t.description,
      images: ['/og/tbm-og.png'],
    },
  }
}

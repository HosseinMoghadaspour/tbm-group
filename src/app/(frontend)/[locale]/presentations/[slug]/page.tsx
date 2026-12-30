import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { FileDown } from 'lucide-react'

import { DepthDecor } from '@/components/DepthDecor'
import type { Locale } from '@/i18n/routing'
import { getServerSideURL } from '@/utilities/getURL'
import { mergeOpenGraph, resolveSocialImage } from '@/utilities/mergeOpenGraph'
import { withBrand } from '@/utilities/seoTitle'
import {
  getAvailablePresentationLocales,
  getPresentationBySlug,
} from '@/utilities/archiveContent'
import {
  buildAlternates,
  INDEX_ROBOTS,
  localizedUrl,
  NOINDEX_ROBOTS,
  openGraphAlternateLocales,
  openGraphLocale,
} from '@/utilities/seo'

export const revalidate = 600

type Args = {
  params: Promise<{ locale: Locale; slug: string }>
}

type PresentationDetail = {
  id: number
  title: string
  slug: string
  description?: string | null
  coverImage?: { url?: string | null; alt?: string | null } | number | null
  file?: { url?: string | null; filename?: string | null; filesize?: number | null } | number | null
  relatedPost?: { slug?: string | null; title?: string | null } | number | null
  publishedAt?: string | null
  updatedAt?: string | null
}

const copy = {
  fa: {
    back: 'همه ارائه‌ها',
    download: 'دانلود فایل پاورپوینت',
    related: 'مشاهده مقاله مرتبط',
    noFile: 'فایل این ارائه در دسترس نیست.',
  },
  en: {
    back: 'All presentations',
    download: 'Download PowerPoint file',
    related: 'Read the related article',
    noFile: 'The file for this presentation is not available.',
  },
  ar: {
    back: 'جميع العروض',
    download: 'تنزيل ملف PowerPoint',
    related: 'قراءة المقال المرتبط',
    noFile: 'ملف هذا العرض غير متاح.',
  },
} satisfies Record<Locale, Record<string, string>>

async function queryPresentation(slug: string, locale: Locale) {
  return (await getPresentationBySlug(slug, locale)) as unknown as PresentationDetail | null
}

export default async function PresentationDetailPage({ params }: Args) {
  const { locale, slug } = await params
  const presentation = await queryPresentation(decodeURIComponent(slug), locale)
  if (!presentation) notFound()

  const t = copy[locale]
  const cover =
    presentation.coverImage && typeof presentation.coverImage === 'object'
      ? presentation.coverImage
      : null
  const file =
    presentation.file && typeof presentation.file === 'object' ? presentation.file : null
  const relatedPost =
    presentation.relatedPost && typeof presentation.relatedPost === 'object'
      ? presentation.relatedPost
      : null
  const base = getServerSideURL()
  const pageUrl = base + '/' + locale + '/presentations/' + presentation.slug
  const fileUrl = file?.url ? (/^https?:\/\//i.test(file.url) ? file.url : base + file.url) : undefined
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'PresentationDigitalDocument',
        '@id': pageUrl + '#presentation',
        url: pageUrl,
        name: presentation.title,
        description: presentation.description || presentation.title,
        inLanguage: locale === 'fa' ? 'fa-IR' : locale,
        ...(presentation.publishedAt ? { datePublished: presentation.publishedAt } : {}),
        ...(presentation.updatedAt ? { dateModified: presentation.updatedAt } : {}),
        ...(fileUrl
          ? {
              encoding: {
                '@type': 'MediaObject',
                contentUrl: fileUrl,
                encodingFormat:
                  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
              },
            }
          : {}),
        publisher: { '@id': base + '/#business' },
        isPartOf: { '@type': 'WebPage', '@id': pageUrl + '#webpage' },
      },
      {
        '@type': 'WebPage',
        '@id': pageUrl + '#webpage',
        url: pageUrl,
        name: presentation.title,
        description: presentation.description || undefined,
        inLanguage: locale === 'fa' ? 'fa-IR' : locale,
        isPartOf: { '@id': base + '/#website' },
        about: { '@id': base + '/#business' },
        mainEntity: { '@id': pageUrl + '#presentation' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: locale === 'fa' ? 'صفحه اصلی' : locale === 'ar' ? 'الرئيسية' : 'Home', item: base + '/' + locale },
          { '@type': 'ListItem', position: 2, name: t.back, item: base + '/' + locale + '/presentations' },
          { '@type': 'ListItem', position: 3, name: presentation.title, item: pageUrl },
        ],
      },
    ],
  }

  return (
    <main className="container relative isolate min-h-screen overflow-hidden bg-[#061729] pb-20 pt-32 text-[#f4f7fa] md:pt-36">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />
      <DepthDecor variant="orbit" />
      <article className="relative z-[2] mx-auto max-w-4xl">
        <Link
          href={`/${locale}/presentations`}
          className="text-sm font-bold text-[#efd39d] underline decoration-[#c99d55] underline-offset-4"
        >
          {t.back}
        </Link>

        <header className="mt-6">
          <h1 className="text-3xl font-black leading-tight text-[#f4f7fa] md:text-5xl">
            {presentation.title}
          </h1>
          {presentation.description ? (
            <p className="mt-4 text-base leading-8 text-[#aebdcb]">{presentation.description}</p>
          ) : null}
        </header>

        {cover?.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover.url}
            alt={cover.alt || presentation.title}
            className="mt-8 aspect-[16/9] w-full rounded-xl border border-[#c99d55]/30 object-cover shadow-[0_24px_50px_rgba(0,0,0,.34)] transition duration-300 hover:-translate-y-1 hover:border-[#c99d55]/60"
          />
        ) : null}

        <div className="mt-8 flex flex-wrap gap-3">
          {file?.url ? (
            <a
              href={file.url}
              download={file.filename || undefined}
              className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#c99d55] px-5 text-sm font-bold text-[#061729] transition hover:bg-[#efd39d]"
            >
              <FileDown size={18} />
              {t.download}
            </a>
          ) : (
            <p className="text-sm text-[#aebdcb]">{t.noFile}</p>
          )}

          {relatedPost?.slug ? (
            <Link
              href={`/${locale}/posts/${relatedPost.slug}`}
              className="inline-flex min-h-12 items-center rounded-lg border border-[#c99d55]/40 px-5 text-sm font-bold text-[#efd39d]"
            >
              {t.related}
            </Link>
          ) : null}
        </div>
      </article>
    </main>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale, slug } = await params
  const presentation = await queryPresentation(decodeURIComponent(slug), locale)
  if (!presentation) {
    return { title: 'Presentation | TBM Group', robots: NOINDEX_ROBOTS }
  }

  const path = '/presentations/' + presentation.slug
  const canonical = localizedUrl(locale, path)
  const availableLocales = await getAvailablePresentationLocales(presentation.slug)
  const cover =
    presentation.coverImage && typeof presentation.coverImage === 'object'
      ? presentation.coverImage
      : null
  const title = withBrand(presentation.title)
  const image = cover?.url || '/og/tbm-og.png'
  return {
    metadataBase: new URL(getServerSideURL()),
    title: { absolute: title },
    description: presentation.description || undefined,
    alternates: buildAlternates({ locale, path, availableLocales }),
    openGraph: mergeOpenGraph({
      type: 'article',
      siteName: 'TBM Group',
      locale: openGraphLocale(locale),
      alternateLocale: openGraphAlternateLocales(locale, availableLocales),
      title,
      description: presentation.description || undefined,
      url: canonical,
      images: [{ url: image, alt: presentation.title }],
    }),
    twitter: {
      card: 'summary_large_image',
      title,
      description: presentation.description || undefined,
      images: [resolveSocialImage(image)],
    },
    robots: INDEX_ROBOTS,
  }
}

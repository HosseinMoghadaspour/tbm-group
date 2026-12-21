import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { FileDown } from 'lucide-react'
import { getPayload } from 'payload'

import configPromise from '@payload-config'
import { DepthDecor } from '@/components/DepthDecor'
import type { Locale } from '@/i18n/routing'
import { getServerSideURL } from '@/utilities/getURL'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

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
  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection: 'presentations',
    depth: 1,
    limit: 1,
    locale,
    overrideAccess: false,
    pagination: false,
    where: {
      and: [{ slug: { equals: slug } }, { locale: { equals: locale } }],
    },
  })
  return (result.docs?.[0] as unknown as PresentationDetail | undefined) || null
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

  return (
    <main className="container relative isolate min-h-screen overflow-hidden bg-[#061729] pb-20 pt-32 text-[#f4f7fa] md:pt-36">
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
    return { title: 'Presentation | TBM Group', robots: { index: false, follow: true } }
  }

  const canonical = `/${locale}/presentations/${presentation.slug}`
  return {
    title: presentation.title + ' | TBM Group',
    description: presentation.description || undefined,
    alternates: { canonical },
    openGraph: mergeOpenGraph({
      type: 'article',
      siteName: 'TBM Group',
      title: presentation.title,
      description: presentation.description || undefined,
      url: getServerSideURL() + canonical,
    }),
  }
}

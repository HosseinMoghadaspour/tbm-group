import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'

import type { Locale } from '@/i18n/routing'
import { Link } from '@/i18n/navigation'
import { SupportPhoneList } from '@/components/SupportBand/SupportPhoneList'
import { withBrand } from '@/utilities/seoTitle'
import { mergeOpenGraph, resolveSocialImage } from '@/utilities/mergeOpenGraph'
import { getServerSideURL } from '@/utilities/getURL'
import {
  getArchiveVideoBySlug,
  getArchiveVideos,
  getAvailableVideoLocales,
} from '@/utilities/archiveContent'
import {
  buildAlternates,
  INDEX_ROBOTS,
  localizedUrl,
  NOINDEX_ROBOTS,
  openGraphAlternateLocales,
  openGraphLocale,
  schemaLanguage,
} from '@/utilities/seo'

type Props = { params: Promise<{ locale: Locale; slug: string }> }

const copy = {
  fa: {
    eyebrow: 'گروه صنعتی TBM / ویدیو',
    home: 'ویدیوها',
    watch: 'تماشا',
    details: 'درباره این ویدیو',
    ctaTitle: 'درباره این محصول یا کاربرد سؤال دارید؟',
    ctaText: 'کارشناسان TBM برای انتخاب مدل، بررسی کاربرد و استعلام قیمت در دسترس هستند.',
    cta: 'درخواست مشاوره',
    related: 'ویدیوهای دیگر',
    ai: 'این ویدیو با هوش مصنوعی تولید شده است.',
  },
  en: {
    eyebrow: 'TBM GROUP / VIDEO',
    home: 'Videos',
    watch: 'Watch',
    details: 'About this video',
    ctaTitle: 'Questions about this product or application?',
    ctaText: 'TBM specialists are available for model selection, application review and quotations.',
    cta: 'Request a consultation',
    related: 'More videos',
    ai: 'This video was generated with AI.',
  },
  ar: {
    eyebrow: 'مجموعة TBM الصناعية / فيديو',
    home: 'الفيديوهات',
    watch: 'مشاهدة',
    details: 'عن هذا الفيديو',
    ctaTitle: 'هل لديكم أسئلة حول هذا المنتج أو التطبيق؟',
    ctaText: 'خبراء TBM متاحون لاختيار الموديل ومراجعة التطبيق وطلب السعر.',
    cta: 'طلب استشارة',
    related: 'فيديوهات أخرى',
    ai: 'تم إنتاج هذا الفيديو بالذكاء الاصطناعي.',
  },
} as const

const formatDuration = (seconds: number): string => {
  const total = Math.max(0, Math.round(seconds))
  return String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0')
}

const findVideo = async (slug: string, locale: Locale) => getArchiveVideoBySlug(slug, locale)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const video = await findVideo(slug, locale)
  if (!video) return { title: 'Video not found', robots: NOINDEX_ROBOTS }

  const canonical = localizedUrl(locale, '/videos/' + slug)
  const availableLocales = await getAvailableVideoLocales(slug)
  const poster =
    video.poster && typeof video.poster === 'object' ? video.poster.url : undefined
  const title = String(video.title || '')
  const description = String(video.description || video.title || '')
  const socialTitle = withBrand(title)

  return {
    metadataBase: new URL(getServerSideURL()),
    title: { absolute: socialTitle },
    description,
    alternates: buildAlternates({ locale, path: '/videos/' + slug, availableLocales }),
    openGraph: mergeOpenGraph({
      type: 'video.other',
      locale: openGraphLocale(locale),
      alternateLocale: openGraphAlternateLocales(locale, availableLocales),
      title,
      description,
      url: canonical,
      ...(poster ? { images: [{ url: poster, alt: title }] } : {}),
    }),
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      images: [resolveSocialImage(poster || '/og/tbm-og.png')],
    },
    robots: INDEX_ROBOTS,
  }
}

export default async function VideoPage({ params }: Props) {
  const { locale, slug } = await params
  const video = await findVideo(slug, locale)
  if (!video) notFound()

  const t = copy[locale] ?? copy.fa
  const rtl = locale !== 'en'
  const base = getServerSideURL()
  const pageUrl = base + '/' + locale + '/videos/' + slug

  const media = video.video && typeof video.video === 'object' ? video.video : null
  const posterDoc = video.poster && typeof video.poster === 'object' ? video.poster : null
  const videoUrl = media?.url ? (/^https?:\/\//i.test(media.url) ? media.url : base + media.url) : ''
  const posterUrl = posterDoc?.url ? (/^https?:\/\//i.test(posterDoc.url) ? posterDoc.url : base + posterDoc.url) : undefined
  const title = String(video.title || '')
  const ratio = (video.aspectRatio || '16:9').replace(':', '/')
  const thumbnailUrl = posterUrl || base + '/og/tbm-og.png'
  const uploadDate = video.publishedAt || video.createdAt || video.updatedAt || undefined

  const archiveVideos = await getArchiveVideos(locale)
  const related = {
    docs: archiveVideos.filter((item) => item.id !== video.id).slice(0, 3),
  }

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoObject',
        '@id': pageUrl + '#video',
        name: title,
        description: String(video.description || title),
        thumbnailUrl: [thumbnailUrl],
        ...(uploadDate ? { uploadDate } : {}),
        duration: 'PT' + Math.max(1, Math.round(Number(video.duration || 0))) + 'S',
        ...(videoUrl ? { contentUrl: videoUrl } : {}),
        inLanguage: schemaLanguage(locale),
        publisher: { '@id': base + '/#business' },
        isPartOf: { '@id': base + '/#website' },
        mainEntityOfPage: { '@id': pageUrl + '#webpage' },
      },
      {
        '@type': 'WebPage',
        '@id': pageUrl + '#webpage',
        url: pageUrl,
        name: title,
        description: String(video.description || title),
        inLanguage: schemaLanguage(locale),
        isPartOf: { '@id': base + '/#website' },
        about: { '@id': base + '/#business' },
        mainEntity: { '@id': pageUrl + '#video' },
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
          { '@type': 'ListItem', position: 2, name: t.home, item: base + '/' + locale + '/videos' },
          { '@type': 'ListItem', position: 3, name: title, item: pageUrl },
        ],
      },
    ],
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl bg-[#061729] px-5 pb-20 pt-32 text-white md:pt-36" dir={rtl ? 'rtl' : 'ltr'}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />

      <nav className="mb-5 flex items-center gap-2 text-xs text-white/45">
        <Link href="/videos" className="text-[#c99d55] no-underline hover:text-[#efd39d]">
          {t.home}
        </Link>
        <span>/</span>
        <span className="truncate">{title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-2xl border border-[#c99d55]/25 bg-black shadow-[0_24px_50px_rgba(0,0,0,.32)] transition duration-300 hover:border-[#c99d55]/50">
          {media?.url ? (
            <video
              controls
              playsInline
              preload="metadata"
              poster={posterUrl}
              className="h-full w-full bg-black"
              style={{ aspectRatio: ratio, maxHeight: '72vh' }}
            >
              <source src={media.url} type={media.mimeType || 'video/mp4'} />
            </video>
          ) : (
            <div className="flex aspect-video items-center justify-center text-sm text-white/50">
              {t.details}
            </div>
          )}
        </div>

        <aside className="flex flex-col">
          <p className="mb-2 text-xs font-black tracking-[0.16em] text-[#c99d55]">{t.eyebrow}</p>
          <h1 className="mb-3 text-2xl font-black leading-tight text-white md:text-3xl">{title}</h1>
          <p className="mb-4 text-xs text-white/45">
            {formatDuration(Number(video.duration || 0))} · {video.aspectRatio}
          </p>
          {video.description ? (
            <p className="text-sm leading-8 text-white/70">{video.description}</p>
          ) : null}
          {video.aiGenerated ? (
            <p className="mt-3 rounded-lg border border-[#c99d55]/25 bg-[#081f33] px-3 py-2 text-xs leading-6 text-[#efd39d]">
              {t.ai}
              {video.aiTool ? ' · ' + video.aiTool : ''}
            </p>
          ) : null}

          <div className="mt-6 rounded-2xl border border-[#c99d55]/25 bg-[#081f33] p-5 shadow-[0_16px_34px_rgba(0,0,0,.2)] transition duration-300 hover:-translate-y-1 hover:border-[#c99d55]/60 hover:shadow-[0_22px_44px_rgba(0,0,0,.32)]">
            <strong className="mb-2 block text-sm font-extrabold text-white">{t.ctaTitle}</strong>
            <p className="mb-4 text-xs leading-7 text-white/60">{t.ctaText}</p>
            <Link
              href="/contact"
              className="inline-block rounded-lg bg-[#c99d55] px-4 py-2 text-xs font-black text-[#061729] no-underline"
            >
              {t.cta}
            </Link>
            <div className="mt-4">
              <SupportPhoneList locale={locale} ids={['tehran', 'salesPrimary', 'afterSales']} />
            </div>
          </div>
        </aside>
      </div>

      {related.docs.length ? (
        <section className="mt-14">
          <h2 className="mb-5 text-lg font-extrabold text-white">{t.related}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.docs.map((item) => {
              const poster =
                item.poster && typeof item.poster === 'object'
                  ? item.poster.sizes?.medium?.url || item.poster.url
                  : null
              return (
                <Link
                  key={item.id}
                  href={'/videos/' + item.slug}
                  className="group overflow-hidden rounded-xl border border-[#c99d55]/20 bg-[#081f33] no-underline hover:border-[#c99d55]/60"
                >
                  <div className="relative aspect-video overflow-hidden bg-[#04101d]">
                    {poster ? (
                      <Image
                        src={poster}
                        alt={String(item.title || '')}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-2xl text-[#c99d55]/60">▶</div>
                    )}
                    <span className="absolute bottom-2 left-2 rounded bg-[#04101d]/85 px-1.5 py-0.5 text-xs font-bold text-[#efd39d]">
                      {formatDuration(Number(item.duration || 0))}
                    </span>
                  </div>
                  <h3 className="p-3 text-xs font-extrabold leading-6 text-white">{item.title}</h3>
                </Link>
              )
            })}
          </div>
        </section>
      ) : null}
    </main>
  )
}

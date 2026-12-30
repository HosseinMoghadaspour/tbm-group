import type { Metadata } from 'next'
import Image from 'next/image'

import type { Locale } from '@/i18n/routing'
import { Link } from '@/i18n/navigation'
import { getArchiveVideos } from '@/utilities/archiveContent'
import { BrandLogo } from '@/components/BrandLogo'
import { DepthDecor } from '@/components/DepthDecor'
import { withBrand } from '@/utilities/seoTitle'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { getServerSideURL } from '@/utilities/getURL'
import {
  buildAlternates,
  INDEX_ROBOTS,
  localizedUrl,
  openGraphAlternateLocales,
  openGraphLocale,
  schemaLanguage,
} from '@/utilities/seo'

type Props = { params: Promise<{ locale: Locale }> }

const copy = {
  fa: {
    eyebrow: 'گروه صنعتی TBM / ویدیوها',
    title: 'ویدیوهای TBM',
    metaTitle: 'ویدیوهای آموزشی و معرفی محصولات TBM | گروه صنعتی TBM',
    intro: 'معرفی محصولات، راهنماهای فنی و نمونه‌های کاربرد؛ ویدیوهای منتشرشده توسط تیم TBM.',
    metaDescription: 'تماشای ویدیوهای معرفی محصولات، راهنماهای فنی و نمونه‌های کاربرد تجهیزات برق و الکترونیک قدرت گروه صنعتی TBM.',
    emptyTitle: 'هنوز ویدیویی منتشر نشده است',
    emptyText: 'به‌زودی ویدیوهای معرفی محصولات و راهنماهای فنی در این صفحه قرار می‌گیرد.',
    contact: 'درخواست مشاوره',
    watch: 'تماشای ویدیو',
    duration: 'مدت',
    ai: 'تولیدشده با هوش مصنوعی',
  },
  en: {
    eyebrow: 'TBM GROUP / VIDEOS',
    title: 'TBM videos',
    metaTitle: 'TBM Videos | Product Overviews and Technical Guides',
    intro: 'Product introductions, technical guides and application examples published by the TBM team.',
    metaDescription: 'Watch TBM videos on power electronics products, voltage stabilizers, UPS systems and practical technical guides for industrial applications.',
    emptyTitle: 'No videos published yet',
    emptyText: 'Product introduction videos and technical guides will appear here soon.',
    contact: 'Request a consultation',
    watch: 'Watch video',
    duration: 'Duration',
    ai: 'AI generated',
  },
  ar: {
    eyebrow: 'مجموعة TBM الصناعية / الفيديوهات',
    title: 'فيديوهات TBM',
    metaTitle: 'فيديوهات TBM | تعريف بالمنتجات وأدلة فنية',
    intro: 'تعريف بالمنتجات وأدلة فنية وأمثلة تطبيقية ينشرها فريق TBM.',
    metaDescription: 'شاهد فيديوهات مجموعة TBM الصناعية لتعريف المنتجات ومثبتات الجهد وأنظمة UPS والأدلة الفنية التطبيقية.',
    emptyTitle: 'لا توجد فيديوهات منشورة بعد',
    emptyText: 'ستظهر هنا قريباً فيديوهات تعريف المنتجات والأدلة الفنية.',
    contact: 'طلب استشارة',
    watch: 'مشاهدة الفيديو',
    duration: 'المدة',
    ai: 'مُنتج بالذكاء الاصطناعي',
  },
} as const

const formatDuration = (seconds: number): string => {
  const total = Math.max(0, Math.round(seconds))
  const minutes = Math.floor(total / 60)
  const rest = total % 60
  return String(minutes).padStart(2, '0') + ':' + String(rest).padStart(2, '0')
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = copy[locale] ?? copy.fa
  const canonical = localizedUrl(locale, '/videos')

  return {
    title: { absolute: withBrand(t.metaTitle) },
    description: t.metaDescription,
    alternates: buildAlternates({ locale, path: '/videos' }),
    openGraph: mergeOpenGraph({
      type: 'website',
      title: t.metaTitle,
      description: t.metaDescription,
      url: canonical,
      locale: openGraphLocale(locale),
      alternateLocale: openGraphAlternateLocales(locale),
    }),
    twitter: {
      card: 'summary_large_image',
      title: t.metaTitle,
      description: t.metaDescription,
      images: ['/og/tbm-og.png'],
    },
    robots: INDEX_ROBOTS,
  }
}

export default async function VideosPage({ params }: Props) {
  const { locale } = await params
  const t = copy[locale] ?? copy.fa
  const rtl = locale !== 'en'

  const videos = await getArchiveVideos(locale)
  const base = getServerSideURL()
  const canonical = base + '/' + locale + '/videos'
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': canonical + '#webpage',
        url: canonical,
        name: t.title,
        description: t.intro,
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
          { '@type': 'ListItem', position: 2, name: t.title, item: canonical },
        ],
      },
      ...(videos.length
        ? [
            {
              '@type': 'ItemList',
              itemListElement: videos.map((video, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                name: video.title,
                url: base + '/' + locale + '/videos/' + video.slug,
              })),
            },
          ]
        : []),
    ],
  }

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#061729] px-5 pb-20 pt-32 text-white md:pt-36" dir={rtl ? 'rtl' : 'ltr'}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />
      <DepthDecor variant="both" side="end" bounded />
      <div className="relative z-[2] mx-auto max-w-6xl">
      <header className="mb-10 max-w-2xl">
        <div className="relative mb-5 w-[146px] rounded-2xl border border-[#fff6e0]/90 bg-gradient-to-br from-[#fffaf0] via-[#ead9bb] to-[#d4ba8c] px-4 pb-3 pt-2.5 shadow-[0_18px_38px_rgba(0,0,0,.38),0_0_0_5px_rgba(201,157,85,.1)]">
          <BrandLogo
            className="block h-auto w-full object-contain"
            width={146}
            height={53}
            priority
            alt={locale === 'en' ? 'TBM Industrial Group' : locale === 'ar' ? 'مجموعة TBM الصناعية' : 'گروه صنعتی TBM'}
          />
        </div>
        <p className="mb-3 text-xs font-black tracking-[0.18em] text-[#c99d55]">{t.eyebrow}</p>
        <h1 className="mb-4 text-3xl font-black leading-tight text-white md:text-4xl">{t.title}</h1>
        <p className="text-sm leading-8 text-white/70">{t.intro}</p>
      </header>

      {videos.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((video) => {
            const poster =
              video.poster && typeof video.poster === 'object'
                ? video.poster.sizes?.medium?.url || video.poster.url
                : null
            const title = String(video.title || '')
            return (
              <Link
                key={video.id}
                href={'/videos/' + video.slug}
                className="group overflow-hidden rounded-2xl border border-[#c99d55]/20 bg-[#081f33] no-underline shadow-[0_10px_24px_rgba(0,0,0,.16)] transition duration-300 hover:-translate-y-1 hover:border-[#c99d55]/60 hover:shadow-[0_20px_42px_rgba(0,0,0,.32)]"
              >
                <div className="relative aspect-video overflow-hidden bg-[#04101d]">
                  {poster ? (
                    <Image
                      src={poster}
                      alt={title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-3xl text-[#c99d55]/60">▶</div>
                  )}
                  <span className="absolute bottom-3 left-3 rounded-md bg-[#04101d]/85 px-2 py-1 text-xs font-bold text-[#efd39d]">
                    {formatDuration(Number(video.duration || 0))}
                  </span>
                  {video.aspectRatio === '9:16' ? (
                    <span className="absolute top-3 right-3 rounded-md bg-[#04101d]/85 px-2 py-1 text-xs font-bold text-white/70">
                      9:16
                    </span>
                  ) : null}
                  {video.aiGenerated ? (
                    <span className="absolute top-3 left-3 rounded-md bg-[#c99d55]/90 px-2 py-1 text-xs font-black text-[#061729]">
                      {locale === 'en' ? 'AI' : locale === 'ar' ? 'ذكاء اصطناعي' : 'هوش مصنوعی'}
                    </span>
                  ) : null}
                </div>
                <div className="p-4">
                  <h2 className="mb-2 text-sm font-extrabold leading-6 text-white">{title}</h2>
                  {video.description ? (
                    <p className="line-clamp-2 text-xs leading-6 text-white/60">{video.description}</p>
                  ) : null}
                  <span className="mt-3 inline-block text-xs font-bold text-[#efd39d]">{t.watch} ↗</span>
                </div>
              </Link>
            )
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#c99d55]/25 bg-[#081f33] p-8 text-center">
          <p className="mb-2 text-lg font-extrabold text-[#efd39d]">{t.emptyTitle}</p>
          <p className="mx-auto mb-6 max-w-lg text-sm leading-8 text-white/60">{t.emptyText}</p>
          <Link
            href="/contact"
            className="inline-block rounded-lg bg-[#c99d55] px-5 py-2.5 text-xs font-black text-[#061729] no-underline"
          >
            {t.contact}
          </Link>
        </div>
      )}
      </div>
    </main>
  )
}

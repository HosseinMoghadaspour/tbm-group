import type { Metadata } from 'next'
import { RelatedPosts } from '@/blocks/RelatedPosts/Component'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import { defaultPostSlugs } from '@/data/defaultPosts'
import {
  getArchivePostBySlug,
  getAvailablePostLocales,
} from '@/utilities/archiveContent'
import { schemaLanguage } from '@/utilities/seo'
import {
  buildReviewedBySchema,
  formatEditorialDate,
  resolveEditorialProfile,
} from '@/utilities/editorial'
import { draftMode } from 'next/headers'
import { cache } from 'react'
import RichText from '@/components/RichText'
import type { Post as PostType } from '@/payload-types'
import { PostHero } from '@/heros/PostHero'
import { routing, type Locale } from '@/i18n/routing'
import { generateMeta } from '@/utilities/generateMeta'
import PageClient from './page.client'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { getServerSideURL } from '@/utilities/getURL'
import { FileDown } from 'lucide-react'
import type { Media } from '@/payload-types'

const editorialCopy = {
  fa: {
    summary: 'خلاصه مهندسی',
    author: 'نویسنده',
    reviewer: 'بازبینی فنی',
    reviewedAt: 'تاریخ بازبینی',
    note:
      'این مقاله بر پایه اطلاعات تأییدشده و اصول عمومی مهندسی تهیه شده است؛ مشخصات مدل و شرایط محل نصب را پیش از خرید با کارشناسان TBM بررسی کنید.',
  },
  en: {
    summary: 'Engineering summary',
    author: 'Author',
    reviewer: 'Technical review',
    reviewedAt: 'Reviewed',
    note:
      'This article is based on verified information and general engineering principles. Confirm model specifications and site conditions with TBM specialists before purchase.',
  },
  ar: {
    summary: 'الملخص الهندسي',
    author: 'الكاتب',
    reviewer: 'المراجعة الفنية',
    reviewedAt: 'تاريخ المراجعة',
    note:
      'أُعد هذا المقال استناداً إلى معلومات موثقة ومبادئ هندسية عامة. تأكدوا من مواصفات الطراز وظروف الموقع مع متخصصي TBM قبل الشراء.',
  },
} as const

const extractText = (value: unknown): string => {
  if (typeof value === 'string') return value
  if (Array.isArray(value)) return value.map(extractText).filter(Boolean).join(' ')
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    if (typeof record.text === 'string') return record.text
    return Object.values(record).map(extractText).filter(Boolean).join(' ')
  }
  return ''
}

export async function generateStaticParams() {
  const params = new Map<string, { locale: Locale; slug: string }>()
  for (const locale of routing.locales) {
    for (const slug of defaultPostSlugs) params.set(locale + ':' + slug, { locale, slug })
  }
  try {
    const { getPayload } = await import('payload')
    const { default: config } = await import('@payload-config')
    const payload = await getPayload({ config })
    await Promise.all(
      routing.locales.map(async (locale) => {
        const posts = await payload.find({
          collection: 'posts',
          draft: false,
          locale,
          fallbackLocale: false,
          limit: 1000,
          overrideAccess: false,
          pagination: false,
          where: { _status: { equals: 'published' } },
          select: { slug: true, title: true, content: true },
        })
        for (const post of posts.docs as { slug?: string | null; title?: string | null; content?: unknown }[]) {
          if (post.slug && post.title && post.content) {
            params.set(locale + ':' + post.slug, { locale, slug: post.slug })
          }
        }
      }),
    )
  } catch {
    // Bundled default articles are still generated when the CMS is unavailable.
  }
  return [...params.values()]
}

type Args = { params: Promise<{ locale: Locale; slug?: string }> }

export default async function PostPage({ params }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { locale, slug = '' } = await params
  const decodedSlug = decodeURIComponent(slug)
  const url = '/' + locale + '/posts/' + decodedSlug
  const post = await queryPostBySlug({ slug: decodedSlug, locale, draft })

  if (!post) return <PayloadRedirects url={url} />

  const heroImage =
    post.heroImage && typeof post.heroImage === 'object' && post.heroImage.url
      ? new URL(post.heroImage.url, getServerSideURL()).toString()
      : undefined
  const socialImage = heroImage || new URL('/og/tbm-og.png', getServerSideURL()).toString()
  const authorName = post.populatedAuthors?.find((author) => Boolean(author.name))?.name
  const editorial = resolveEditorialProfile(locale, post.editorial)
  const reviewerName = editorial.reviewerName
  const reviewerRole = editorial.reviewerRole
  const reviewerNote = editorial.reviewNote
  const reviewedAtLabel = formatEditorialDate(editorial.reviewedAt, locale)
  const reviewedBy = buildReviewedBySchema({ locale, reviewerName, reviewerRole })
  const canonical = getServerSideURL() + url
  const articleBody = extractText(post.content)
    .replace(/\s+/g, ' ')
    .trim()
  const articleExcerpt = articleBody
    .split(' ')
    .slice(0, 32)
    .join(' ')
  const articleDescription = post.meta?.description || articleExcerpt || String(post.title)
  const presentationRelations = (post as PostType & {
    downloadablePresentations?: (number | Media)[] | null
  }).downloadablePresentations || []
  const presentationFiles = presentationRelations
    .map((item) => typeof item === 'object' && item !== null ? item : null)
    .filter((item): item is Media => Boolean(item?.url))
    .filter((item) => !item.filename || item.filename.endsWith('-' + locale + '.pptx'))

  const authorDisplayName = editorial.authorName || authorName || 'TBM Industrial Group'
  const authorIsOrganization = /تیم|team|فريق|TBM/i.test(authorDisplayName)
  const businessId = getServerSideURL() + '/#business'

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': canonical + '#article',
        url: canonical,
        headline: String(post.title),
        description: articleDescription,
        image: [socialImage],
        datePublished: post.publishedAt || post.createdAt,
        ...(post.updatedAt ? { dateModified: post.updatedAt } : {}),
        ...(editorial.reviewedAt ? { dateReviewed: editorial.reviewedAt } : {}),
        inLanguage: schemaLanguage(locale),
        articleBody: articleBody.slice(0, 20000),
        mainEntityOfPage: { '@type': 'WebPage', '@id': canonical + '#webpage' },
        author: authorIsOrganization
          ? {
              '@type': 'Organization',
              name: authorDisplayName,
              ...(editorial.authorBio ? { description: editorial.authorBio } : {}),
              parentOrganization: { '@id': businessId },
            }
          : {
              '@type': 'Person',
              name: authorDisplayName,
              ...(editorial.authorRole ? { jobTitle: editorial.authorRole } : {}),
              ...(editorial.authorBio ? { description: editorial.authorBio } : {}),
              worksFor: { '@id': businessId },
            },
        ...(reviewedBy ? { reviewedBy } : {}),
        publisher: { '@id': businessId },
        articleSection: post.categories?.flatMap((category) =>
          typeof category === 'object' && category !== null ? [category.title] : [],
        ),
      },
      {
        '@type': 'WebPage',
        '@id': canonical + '#webpage',
        url: canonical,
        name: post.meta?.title || post.title,
        description: articleDescription,
        inLanguage: schemaLanguage(locale),
        isPartOf: { '@id': getServerSideURL() + '/#website' },
        mainEntity: { '@id': canonical + '#article' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: locale === 'en' ? 'Home' : locale === 'ar' ? 'الرئيسية' : 'صفحه اصلی', item: getServerSideURL() + '/' + locale },
          { '@type': 'ListItem', position: 2, name: locale === 'en' ? 'Articles' : locale === 'ar' ? 'المقالات' : 'مقالات', item: getServerSideURL() + '/' + locale + '/posts' },
          { '@type': 'ListItem', position: 3, name: post.title, item: canonical },
        ],
      },
    ],
  }

  return (
    <>
      <PageClient />
      <PayloadRedirects disableNotFound url={url} />
      {draft && <LivePreviewListener />}
      <article className="min-h-screen bg-[#061729] text-[#f4f7fa]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
        />
        <PostHero post={post} locale={locale} />
        <div className="container py-12 md:py-16">
          <div className="mx-auto mb-7 max-w-[52rem] rounded-2xl border border-[#c99d55]/30 bg-[#081f33] p-5 md:p-6">
            {post.meta?.description ? (
              <div className="mb-5 border-b border-[#c99d55]/20 pb-4">
                <p className="m-0 mb-1 text-xs font-extrabold text-[#eed19a]">
                  {editorialCopy[locale].summary}
                </p>
                <p className="m-0 text-sm leading-7 text-[#cbd7e2]">{post.meta.description}</p>
              </div>
            ) : null}
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <p className="m-0 mb-1 text-[11px] font-extrabold text-[#eed19a]">
                  {editorialCopy[locale].author}
                </p>
                <strong className="block text-sm text-[#f4f7fa]">{editorial.authorName}</strong>
                {editorial.authorRole ? (
                  <span className="mt-0.5 block text-xs text-[#aebdcb]">{editorial.authorRole}</span>
                ) : null}
                {editorial.authorBio ? (
                  <p className="mt-2 text-xs leading-6 text-[#9fb1c2]">{editorial.authorBio}</p>
                ) : null}
              </div>
              <div className="rounded-xl border border-[#eed19a]/20 bg-[#0a263d] p-4">
                <p className="m-0 mb-1 text-[11px] font-extrabold text-[#eed19a]">
                  {editorialCopy[locale].reviewer}
                </p>
                <strong className="block text-sm text-[#f4f7fa]">{reviewerName}</strong>
                {reviewerRole ? (
                  <span className="mt-0.5 block text-xs text-[#aebdcb]">{reviewerRole}</span>
                ) : null}
                {reviewedAtLabel ? (
                  <span className="mt-1 block text-[11px] text-[#8ea3b7]">
                    {editorialCopy[locale].reviewedAt}: {reviewedAtLabel}
                  </span>
                ) : null}
                <p className="mt-2 text-xs leading-6 text-[#9fb1c2]">{reviewerNote}</p>
              </div>
            </div>
            <p className="m-0 mt-4 border-t border-[#c99d55]/15 pt-3 text-[11px] leading-6 text-[#879aad]">
              {editorialCopy[locale].note}
            </p>
          </div>
          <div className="prose prose-invert prose-lg mx-auto max-w-[52rem] prose-headings:font-extrabold prose-headings:text-[#f4f7fa] prose-p:text-[#c9d6e2] prose-a:text-[#efd39d] prose-strong:text-white prose-blockquote:border-[#c99d55] prose-img:rounded-xl">
            <RichText data={post.content} enableGutter={false} />
          </div>
          {presentationFiles.length > 0 && (
            <section className="mx-auto mt-10 max-w-[52rem] rounded-xl border border-[#c99d55]/30 bg-[#081f33] p-5 md:p-7" aria-label={locale === 'en' ? 'Presentation downloads' : locale === 'ar' ? 'تنزيلات العروض' : 'دریافت فایل‌های ارائه'}>
              <h2 className="m-0 text-lg font-extrabold text-[#f4f7fa]">
                {locale === 'en' ? 'Download presentation files' : locale === 'ar' ? 'تنزيل ملفات العرض' : 'دریافت فایل‌های ارائه'}
              </h2>
              <p className="mt-2 text-sm leading-7 text-[#aebdcb]">
                {locale === 'en' ? 'Editable PowerPoint files prepared alongside this article.' : locale === 'ar' ? 'ملفات PowerPoint قابلة للتحرير تم إعدادها مع هذا المقال.' : 'فایل‌های پاورپوینت قابل ویرایش که همراه این مقاله آماده شده‌اند.'}
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                {presentationFiles.map((file) => (
                  <a
                    key={file.id}
                    href={file.url || '#'}
                    download={file.filename || undefined}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#102a43] px-4 text-xs font-bold text-white no-underline transition hover:bg-[#1a3b58]"
                  >
                    <FileDown size={16} />
                    {file.alt || file.filename || (locale === 'en' ? 'Download PowerPoint' : locale === 'ar' ? 'تنزيل العرض' : 'دریافت پاورپوینت')}
                  </a>
                ))}
                <a
                  href={'/' + locale + '/presentations'}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#c99d55]/40 px-4 text-xs font-bold text-[#efd39d] no-underline transition hover:bg-[#0a263c]"
                >
                  {locale === 'en' ? 'All presentations' : locale === 'ar' ? 'جميع العروض' : 'همه ارائه‌ها'}
                </a>
              </div>
            </section>
          )}
          {post.relatedPosts && post.relatedPosts.length > 0 && (
            <RelatedPosts
              className="mx-auto mt-16 max-w-[62rem]"
              docs={post.relatedPosts.filter((related) => typeof related === 'object' && related !== null)}
            />
          )}
          <div className="mx-auto mt-14 max-w-[52rem] rounded-xl border border-[#c99d55]/30 bg-[#081f33] p-6 md:p-8">
            <h2 className="m-0 text-xl font-extrabold text-[#f4f7fa]">
              {locale === 'en' ? 'Need help choosing equipment?' : locale === 'ar' ? 'هل تحتاج إلى مساعدة في اختيار المعدات؟' : 'برای انتخاب تجهیزات مناسب به راهنمایی نیاز دارید؟'}
            </h2>
            <p className="mt-2 text-sm leading-7 text-[#aebdcb]">
              {locale === 'en' ? 'Share your load details and site conditions with TBM specialists.' : locale === 'ar' ? 'شارك تفاصيل الأحمال وظروف الموقع مع متخصصي TBM.' : 'مشخصات بار و شرایط برق محل نصب را با کارشناسان TBM مطرح کنید.'}
            </p>
            <a href={'/' + locale + '/contact#contact-form'} className="mt-4 inline-flex min-h-11 items-center justify-center rounded-lg border border-[#c99d55]/40 bg-[#0a263c] px-5 text-xs font-bold text-[#efd39d] no-underline transition hover:bg-[#123a55]">
              {locale === 'en' ? 'Request technical advice' : locale === 'ar' ? 'اطلب استشارة فنية' : 'درخواست مشاوره فنی'}
            </a>
          </div>
        </div>
      </article>
    </>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale, slug = '' } = await params
  const decodedSlug = decodeURIComponent(slug)
  const post = await queryPostBySlug({ slug: decodedSlug, locale, draft: false })
  if (!post) return { title: 'Article | TBM Group', robots: { index: false, follow: true } }

  const availableLocales = await getAvailablePostLocales(decodedSlug)
  return generateMeta({
    doc: post,
    locale,
    pathname: '/' + locale + '/posts/' + decodedSlug,
    availableLocales,
  })
}

const queryPostBySlug = cache(async ({ slug, locale, draft }: { slug: string; locale: Locale; draft: boolean }) => {
  return (await getArchivePostBySlug(slug, locale, draft)) as PostType | null
})

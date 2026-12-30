import { describe, expect, it } from 'vitest'

import { normalizeCMSImageURL } from '@/utilities/cmsContent'
import { buildBusinessSchema } from '@/utilities/schema'
import {
  buildAlternates,
  buildSitemapAlternateRefs,
  hreflangFor,
  INDEX_ROBOTS,
  localizedPath,
  openGraphAlternateLocales,
  openGraphLocale,
} from '@/utilities/seo'
import { buildPostsSitemapFields, buildVideoSitemapFields } from '@/lib/seo/sitemap'
import {
  defaultProductCategoriesByLocale,
  hasLocalizedProductTaxonomy,
} from '@/data/productCategories'
import { editorialProfileByLocale } from '@/data/defaultPosts'
import {
  buildReviewedBySchema,
  formatEditorialDate,
  resolveEditorialProfile,
} from '@/utilities/editorial'
import { localeUrls } from '@/lib/seo/indexnow'
import { contactContent } from '@/data/contact-content'
import { buildAiTxt, buildLlmsFullTxt, buildLlmsTxt, buildRobotsTxt } from '@/utilities/aeoFiles'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

describe('multilingual SEO helpers', () => {
  it('builds canonical and hreflang only for valid translations', () => {
    const alternates = buildAlternates({
      locale: 'en',
      path: '/products/ups',
      availableLocales: ['fa', 'en'],
    })

    expect(alternates.canonical.endsWith('/en/products/ups')).toBe(true)
    expect(Object.keys(alternates.languages).sort()).toEqual(['en', 'fa-IR', 'x-default'])
    expect(alternates.languages.en.endsWith('/en/products/ups')).toBe(true)
    expect(alternates.languages['fa-IR'].endsWith('/fa/products/ups')).toBe(true)
    expect(alternates.languages['x-default'].endsWith('/fa/products/ups')).toBe(true)
    expect(alternates.languages.ar).toBeUndefined()
  })

  it('defaults x-default to the first available locale when Persian is missing', () => {
    const alternates = buildAlternates({
      locale: 'ar',
      path: '/posts/guide',
      availableLocales: ['ar'],
    })
    expect(Object.keys(alternates.languages).sort()).toEqual(['ar', 'x-default'])
    expect(alternates.languages['x-default'].endsWith('/ar/posts/guide')).toBe(true)
  })

  it('builds sitemap alternate refs without advertising missing locales', () => {
    const refs = buildSitemapAlternateRefs('/videos/demo', ['en', 'ar'])
    expect(refs.map((item) => item.hreflang).sort()).toEqual(['ar', 'en', 'x-default'])
    expect(refs.find((item) => item.hreflang === 'x-default')?.href.endsWith('/en/videos/demo')).toBe(true)
  })

  it('normalizes localized paths and language tags', () => {
    expect(localizedPath('fa', '/')).toBe('/fa')
    expect(localizedPath('en', 'products/')).toBe('/en/products')
    expect(hreflangFor('fa')).toBe('fa-IR')
    expect(hreflangFor('ar')).toBe('ar')
  })

  it('only advertises paginated hreflang for locales where that page exists', () => {
    const alternates = buildAlternates({
      locale: 'en',
      path: '/posts/page/2',
      availableLocales: ['en', 'ar'],
    })

    expect(alternates.canonical.endsWith('/en/posts/page/2')).toBe(true)
    expect(Object.keys(alternates.languages).sort()).toEqual(['ar', 'en', 'x-default'])
    expect(alternates.languages['x-default'].endsWith('/en/posts/page/2')).toBe(true)
    expect(alternates.languages['fa-IR']).toBeUndefined()
  })
})

describe('article editorial metadata', () => {
  it('never invents a review date and preserves non-empty editorial fallbacks', () => {
    const editorial = resolveEditorialProfile('fa', {
      authorName: '   ',
      reviewerName: null,
      reviewedAt: null,
    })

    expect(editorial.authorName).toBe(editorialProfileByLocale.fa.authorName)
    expect(editorial.reviewerName).toBe(editorialProfileByLocale.fa.reviewerName)
    expect(editorial.reviewedAt).toBeUndefined()
    expect(formatEditorialDate(editorial.reviewedAt, 'fa')).toBeUndefined()
    expect(resolveEditorialProfile('en', { reviewedAt: '2026-12-20' }).reviewedAt).toBe(
      '2026-12-20T00:00:00.000Z',
    )
    expect(resolveEditorialProfile('en', { reviewedAt: 'not-a-date' }).reviewedAt).toBeUndefined()
  })

  it('models team reviewers as the business-affiliated Organization and individuals as Person', () => {
    const originalURL = process.env.NEXT_PUBLIC_SERVER_URL
    process.env.NEXT_PUBLIC_SERVER_URL = 'https://tbmgroup.ir'
    try {
      expect(
        buildReviewedBySchema({
          locale: 'en',
          reviewerName: 'TBM Technical Review Desk',
          reviewerRole: 'Technical review',
        }),
      ).toEqual({
        '@type': 'Organization',
        name: 'TBM Technical Review Desk',
        url: 'https://tbmgroup.ir/en/about',
        description: 'Technical review',
        parentOrganization: { '@id': 'https://tbmgroup.ir/#business' },
      })

      expect(
        buildReviewedBySchema({
          locale: 'fa',
          reviewerName: 'مهندس علی رضایی',
          reviewerRole: 'کارشناس ارشد',
        }),
      ).toEqual({
        '@type': 'Person',
        name: 'مهندس علی رضایی',
        jobTitle: 'کارشناس ارشد',
        worksFor: { '@id': 'https://tbmgroup.ir/#business' },
      })
    } finally {
      if (originalURL === undefined) Reflect.deleteProperty(process.env, 'NEXT_PUBLIC_SERVER_URL')
      else process.env.NEXT_PUBLIC_SERVER_URL = originalURL
    }
  })
})

describe('IndexNow localized URL submissions', () => {
  it('submits only locales where the document is actually published', () => {
    const originalURL = process.env.NEXT_PUBLIC_SERVER_URL
    process.env.NEXT_PUBLIC_SERVER_URL = 'https://example.com/'
    try {
      expect(localeUrls('/posts/guide', ['fa'])).toEqual(['https://example.com/fa/posts/guide'])
      expect(localeUrls('/videos/demo', ['ar', 'en'])).toEqual([
        'https://example.com/en/videos/demo',
        'https://example.com/ar/videos/demo',
      ])
      expect(localeUrls('', ['fa', 'ar'])).toEqual([
        'https://example.com/fa',
        'https://example.com/ar',
      ])
      expect(localeUrls('/posts/guide', [])).toEqual([])
    } finally {
      if (originalURL === undefined) Reflect.deleteProperty(process.env, 'NEXT_PUBLIC_SERVER_URL')
      else process.env.NEXT_PUBLIC_SERVER_URL = originalURL
    }
  })
})

describe('CMS image normalization', () => {
  it('keeps local and same-origin image paths', () => {
    expect(normalizeCMSImageURL('/images/tbm/ups-online.webp')).toBe('/images/tbm/ups-online.webp')
    expect(normalizeCMSImageURL('https://tbmgroup.ir/images/tbm/panel-room.webp')).toBe(
      '/images/tbm/panel-room.webp',
    )
  })

  it('maps legacy external product images to bundled local assets', () => {
    expect(
      normalizeCMSImageURL('https://tbmgroup.ir/wp-content/uploads/2019/05/ups-online.jpg'),
    ).toBe('/images/tbm/ups-online.webp')
    expect(
      normalizeCMSImageURL('https://old.example.com/assets/relay-stabilizer.jpg'),
    ).toBe('/images/tbm/stabilizer-relay.webp')
    expect(
      normalizeCMSImageURL('https://images.unsplash.com/photo-1581092160607-ee22621dd758'),
    ).toBe('/images/tbm/engineering.webp')
  })

  it('never returns untrusted external or protocol-relative URLs', () => {
    expect(normalizeCMSImageURL('//cdn.example.com/a.jpg', '/fallback.webp')).toBe('/fallback.webp')
    expect(normalizeCMSImageURL('http://cdn.example.com/unknown.jpg', '/fallback.webp')).toBe(
      '/fallback.webp',
    )
    expect(normalizeCMSImageURL('https://unknown.example.com/thing.webp', '/fallback.webp')).toBe(
      '/fallback.webp',
    )
  })
})

describe('unified business schema', () => {
  it('emits one Organization + LocalBusiness entity with shared NAP data', () => {
    const schema = buildBusinessSchema({ contact: contactContent.fa })
    expect(schema['@type']).toEqual(['Organization', 'LocalBusiness'])
    expect(schema['@id']).toMatch(/#business$/)
    expect(schema.url).toMatch(/\/fa$/)
    expect(typeof schema.telephone).toBe('string')
    expect(schema.telephone).toMatch(/^\+98/)
    expect(Array.isArray(schema.knowsAbout)).toBe(true)
    expect(schema.address).toMatchObject({
      '@type': 'PostalAddress',
      addressLocality: 'دزفول',
      addressCountry: 'IR',
    })
    expect(schema.geo).toMatchObject({ latitude: 32.375985, longitude: 48.392542 })
    expect(Array.isArray(schema.contactPoint)).toBe(true)
  })
})

describe('indexing and social metadata defaults', () => {
  it('keeps large-image and full-snippet directives in the shared index policy', () => {
    expect(INDEX_ROBOTS).toMatchObject({
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    })
    expect(openGraphLocale('fa')).toBe('fa_IR')
    expect(openGraphLocale('en')).toBe('en_US')
    expect(openGraphLocale('ar')).toBe('ar_AR')
  })

  it('lists alternate Open Graph locales without repeating the current one', () => {
    expect(openGraphAlternateLocales('en', ['fa', 'en'])).toEqual(['fa_IR'])
    expect(openGraphAlternateLocales('ar', ['ar'])).toEqual([])
  })

  it('never advertises Persian default taxonomy as an English or Arabic translation', () => {
    expect(hasLocalizedProductTaxonomy(defaultProductCategoriesByLocale.fa.groups, 'fa')).toBe(true)
    expect(hasLocalizedProductTaxonomy(defaultProductCategoriesByLocale.en.groups, 'en')).toBe(true)
    expect(hasLocalizedProductTaxonomy(defaultProductCategoriesByLocale.ar.groups, 'ar')).toBe(true)
    expect(hasLocalizedProductTaxonomy(defaultProductCategoriesByLocale.fa.groups, 'en')).toBe(false)
    expect(hasLocalizedProductTaxonomy(defaultProductCategoriesByLocale.en.groups, 'ar')).toBe(false)
  })
})

describe('localized sitemap builders', () => {
  it('adds paginated article pages only for locales that have enough posts', () => {
    const originalURL = process.env.NEXT_PUBLIC_SERVER_URL
    process.env.NEXT_PUBLIC_SERVER_URL = 'https://example.com'
    try {
      const entries = Array.from({ length: 10 }, (_, index) => ({
        slug: 'post-' + index,
        locales: (index === 9 ? ['en'] : ['fa', 'en', 'ar']) as ('fa' | 'en' | 'ar')[],
        updatedAt: '2026-01-0' + ((index % 9) + 1) + 'T00:00:00.000Z',
      }))
      const fields = buildPostsSitemapFields(entries)
      expect(fields.some((field) => field.loc === 'https://example.com/fa/posts/post-0')).toBe(true)
      const pageTwo = fields.filter((field) => field.loc.includes('/posts/page/2'))
      expect(pageTwo.map((field) => field.loc)).toEqual(['https://example.com/en/posts/page/2'])
      expect(pageTwo[0].alternateRefs?.map((ref) => ref.hreflang).sort()).toEqual(['en', 'x-default'])
    } finally {
      if (originalURL === undefined) Reflect.deleteProperty(process.env, 'NEXT_PUBLIC_SERVER_URL')
      else process.env.NEXT_PUBLIC_SERVER_URL = originalURL
    }
  })

  it('adds localized video metadata and alternates to the video sitemap', () => {
    const originalURL = process.env.NEXT_PUBLIC_SERVER_URL
    process.env.NEXT_PUBLIC_SERVER_URL = 'https://example.com'
    try {
      const fields = buildVideoSitemapFields([
        {
          slug: 'demo',
          locales: ['fa', 'en'],
          updatedAt: '2026-01-02T00:00:00.000Z',
          meta: {
            fa: {
              title: 'ویدیو آزمایشی',
              description: 'توضیح',
              thumbnailUrl: 'https://example.com/poster.webp',
              contentUrl: 'https://example.com/video.webm',
              duration: 7,
              publishedAt: '2026-01-01T00:00:00.000Z',
            },
            en: {
              title: 'Demo video',
              description: 'Description',
              thumbnailUrl: 'https://example.com/poster.webp',
              contentUrl: 'https://example.com/video.webm',
              duration: 7,
            },
          },
        },
      ])
      expect(fields.map((field) => field.loc)).toEqual([
        'https://example.com/fa/videos/demo',
        'https://example.com/en/videos/demo',
      ])
      expect(fields[0].alternateRefs?.map((ref) => ref.hreflang).sort()).toEqual([
        'en',
        'fa-IR',
        'x-default',
      ])
      expect(fields[0].videos?.[0]).toMatchObject({
        title: 'ویدیو آزمایشی',
        duration: 7,
        familyFriendly: true,
      })
      expect(fields[0].videos?.[0].thumbnailLoc.toString()).toBe('https://example.com/poster.webp')
    } finally {
      if (originalURL === undefined) Reflect.deleteProperty(process.env, 'NEXT_PUBLIC_SERVER_URL')
      else process.env.NEXT_PUBLIC_SERVER_URL = originalURL
    }
  })
})

describe('crawler and answer-engine text endpoints', () => {
  it('builds robots.txt with OAI-SearchBot and origin-aware sitemaps', () => {
    const robots = buildRobotsTxt('https://example.com/')
    expect(robots).toContain('User-agent: OAI-SearchBot')
    expect(robots).toContain('User-agent: ClaudeBot')
    expect(robots).toContain('User-agent: Claude-SearchBot')
    expect(robots).toContain('Disallow: /next/')
    expect(robots).toContain('Allow: /api/media/file/')
    expect(robots).toContain('Allow: /api/indexnow/key')
    expect(robots).toContain('Disallow: /api/*')
    expect(robots).toContain('Disallow: /admin/*')
    expect(robots).toContain('Sitemap: https://example.com/sitemap.xml')
    expect(robots).toContain('Sitemap: https://example.com/pages-sitemap.xml')
    expect(robots).not.toContain('https://tbmgroup.ir/sitemap')
  })

  it('replaces WebP social previews with the branded PNG fallback', () => {
    const originalURL = process.env.NEXT_PUBLIC_SERVER_URL
    process.env.NEXT_PUBLIC_SERVER_URL = 'https://example.com'
    try {
      const og = mergeOpenGraph({
        images: [{ url: '/images/tbm/stabilizer-hybrid.webp', alt: 'Product' }],
      })
      const image = (Array.isArray(og?.images) ? og.images[0] : og?.images) as {
        url?: string
        width?: number
        height?: number
        alt?: string
      }
      expect(image).toMatchObject({
        url: 'https://example.com/og/tbm-og.png',
        width: 1200,
        height: 630,
        alt: 'Product',
      })

      const png = mergeOpenGraph({ images: [{ url: 'https://cdn.example.com/og.png' }] })
      const pngImage = (Array.isArray(png?.images) ? png.images[0] : png?.images) as {
        url?: string
      }
      expect(pngImage).toMatchObject({ url: 'https://cdn.example.com/og.png' })
    } finally {
      if (originalURL === undefined) Reflect.deleteProperty(process.env, 'NEXT_PUBLIC_SERVER_URL')
      else process.env.NEXT_PUBLIC_SERVER_URL = originalURL
    }
  })

  it('rewrites llms.txt, llms-full.txt and ai.txt links to the active origin', () => {
    const llms = buildLlmsTxt('https://example.com')
    expect(llms).toContain('https://example.com/fa/products/ups')
    expect(llms).toContain('https://example.com/llms-full.txt')
    expect(llms).toContain('https://example.com/fa/products/categories')
    expect(llms).toContain('https://example.com/en/products')
    expect(llms).toContain('https://example.com/ar/contact')
    expect(llms).toContain('## Quick answers')
    expect(llms).toContain('https://example.com/videos-sitemap.xml')
    expect(llms).not.toContain('https://tbmgroup.ir/')
    expect(buildAiTxt('https://example.com')).toContain(
      'SITEMAP: https://example.com/sitemap.xml',
    )
    expect(buildAiTxt('https://example.com')).toContain(
      'ROBOTS: https://example.com/robots.txt',
    )
    expect(buildAiTxt('https://example.com')).toContain('LANGUAGES: fa, en, ar')
    expect(buildLlmsFullTxt('https://example.com')).toContain(
      'https://example.com/fa/services',
    )
    expect(buildLlmsFullTxt('https://example.com')).toContain(
      'https://example.com/en/contact',
    )
  })
})

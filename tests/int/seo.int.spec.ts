import { describe, expect, it } from 'vitest'

import { normalizeCMSImageURL } from '@/utilities/cmsContent'
import { buildBusinessSchema } from '@/utilities/schema'
import {
  buildAlternates,
  buildSitemapAlternateRefs,
  hreflangFor,
  localizedPath,
} from '@/utilities/seo'
import { contactContent } from '@/data/contact-content'
import { buildAiTxt, buildLlmsFullTxt, buildLlmsTxt, buildRobotsTxt } from '@/utilities/aeoFiles'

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
    expect(schema.address).toMatchObject({
      '@type': 'PostalAddress',
      addressLocality: 'دزفول',
      addressCountry: 'IR',
    })
    expect(schema.geo).toMatchObject({ latitude: 32.375985, longitude: 48.392542 })
    expect(Array.isArray(schema.contactPoint)).toBe(true)
  })
})

describe('crawler and answer-engine text endpoints', () => {
  it('builds robots.txt with OAI-SearchBot and origin-aware sitemaps', () => {
    const robots = buildRobotsTxt('https://example.com/')
    expect(robots).toContain('User-agent: OAI-SearchBot')
    expect(robots).toContain('Sitemap: https://example.com/sitemap.xml')
    expect(robots).toContain('Sitemap: https://example.com/pages-sitemap.xml')
    expect(robots).not.toContain('https://tbmgroup.ir/sitemap')
  })

  it('rewrites llms.txt, llms-full.txt and ai.txt links to the active origin', () => {
    const llms = buildLlmsTxt('https://example.com')
    expect(llms).toContain('https://example.com/fa/products/ups')
    expect(llms).not.toContain('https://tbmgroup.ir/')
    expect(buildAiTxt('https://example.com')).toContain(
      'SITEMAP: https://example.com/sitemap.xml',
    )
    expect(buildLlmsFullTxt('https://example.com')).toContain(
      'https://example.com/fa/services',
    )
  })
})

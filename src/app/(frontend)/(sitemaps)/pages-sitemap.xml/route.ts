import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'
import { routing, type Locale } from '@/i18n/routing'
import { productCatalog } from '@/data/marketing'
import {
  getCMSProductCatalog,
  getPublishedBlockPagesForLocale,
} from '@/utilities/cmsContent'
import { buildSitemapAlternateRefs, localizedUrl } from '@/utilities/seo'

const RESERVED_SLUGS = new Set([
  'home',
  'about',
  'products',
  'services',
  'applications',
  'projects',
  'contact',
  'faq',
  'posts',
  'search',
  'privacy',
  'newsletter',
  'crm',
  'warranty',
  'presentations',
  'videos',
])

const STATIC_ROUTES = [
  '',
  '/about',
  '/products',
  '/products/categories',
  '/services',
  '/applications',
  '/contact',
  '/faq',
  '/crm',
  '/posts',
  '/videos',
  '/presentations',
  '/privacy',
  '/warranty',
]

export async function GET() {
  const allLocales = [...routing.locales]

  const staticEntries = routing.locales.flatMap((locale) =>
    STATIC_ROUTES.map((route) => ({
      loc: localizedUrl(locale, route),
      alternateRefs: buildSitemapAlternateRefs(route, allLocales),
    })),
  )

  // Published block pages: only advertise locales where the translated title
  // and layout actually exist. Never fall back to another language.
  const blockPages = new Map<string, { locales: Set<Locale>; updatedAt?: string | null }>()
  await Promise.all(
    routing.locales.map(async (locale) => {
      const pages = await getPublishedBlockPagesForLocale(locale)
      for (const page of pages) {
        if (!page.slug || RESERVED_SLUGS.has(page.slug)) continue
        const current = blockPages.get(page.slug) ?? { locales: new Set<Locale>() }
        current.locales.add(locale)
        if (page.updatedAt && (!current.updatedAt || page.updatedAt > current.updatedAt)) {
          current.updatedAt = page.updatedAt
        }
        blockPages.set(page.slug, current)
      }
    }),
  )

  const cmsPageEntries = [...blockPages.entries()].flatMap(([slug, entry]) => {
    const available = allLocales.filter((locale) => entry.locales.has(locale))
    if (!available.length) return []
    const route = '/' + slug
    const alternateRefs = buildSitemapAlternateRefs(route, available)
    return available.map((locale) => ({
      loc: localizedUrl(locale, route),
      lastmod: entry.updatedAt || undefined,
      alternateRefs,
    }))
  })

  // Product URLs exist only in locales with a bundled or valid CMS translation.
  const productLocales = new Map<string, Set<Locale>>()
  const addProductSlug = (slug: string, locale: Locale) => {
    const current = productLocales.get(slug) ?? new Set<Locale>()
    current.add(locale)
    productLocales.set(slug, current)
  }

  for (const locale of routing.locales) {
    for (const product of productCatalog[locale] ?? []) addProductSlug(product.slug, locale)
    for (const product of await getCMSProductCatalog(locale)) addProductSlug(product.slug, locale)
  }

  const productLastmod = new Map<string, string | null>()
  try {
    const payload = await getPayload({ config })
    const productUpdates = await payload.find({
      collection: 'products',
      draft: false,
      depth: 0,
      limit: 1000,
      pagination: false,
      overrideAccess: false,
      where: { isActive: { equals: true } },
      select: { slug: true, updatedAt: true },
    })
    for (const product of productUpdates.docs as { slug?: string; updatedAt?: string | null }[]) {
      if (product.slug) productLastmod.set(product.slug, product.updatedAt || null)
    }
  } catch {
    // CMS unavailable: still publish bundled products.
  }

  const productEntries = [...productLocales.entries()].flatMap(([slug, localesSet]) => {
    const available = allLocales.filter((locale) => localesSet.has(locale))
    if (!available.length) return []
    const route = '/products/' + slug
    const alternateRefs = buildSitemapAlternateRefs(route, available)
    return available.map((locale) => ({
      loc: localizedUrl(locale, route),
      ...(productLastmod.get(slug) ? { lastmod: productLastmod.get(slug) || undefined } : {}),
      alternateRefs,
    }))
  })

  const uniqueEntries = new Map(
    [...staticEntries, ...productEntries, ...cmsPageEntries].map(
      (entry) => [entry.loc, entry] as const,
    ),
  )

  return getServerSideSitemap([...uniqueEntries.values()], {
    'Content-Type': 'application/xml; charset=utf-8',
    'Cache-Control': 'public, max-age=300, s-maxage=300',
  })
}

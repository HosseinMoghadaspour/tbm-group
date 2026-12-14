import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'
import { routing } from '@/i18n/routing'
import { getServerSideURL } from '@/utilities/getURL'
import { productCatalog } from '@/data/marketing'
import { getCMSProductCatalog } from '@/utilities/cmsContent'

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
  '/posts',
  '/videos',
  '/presentations',
  '/privacy',
  '/warranty',
]

export async function GET() {
  const payload = await getPayload({ config })
  const siteUrl = getServerSideURL()
  const altRefs = (route: string) => [
    { href: siteUrl + '/fa' + route, hreflang: 'fa-IR' },
    { href: siteUrl + '/en' + route, hreflang: 'en' },
    { href: siteUrl + '/ar' + route, hreflang: 'ar' },
    { href: siteUrl + '/fa' + route, hreflang: 'x-default' },
  ]

  const results = await payload.find({
    collection: 'pages',
    overrideAccess: false,
    draft: false,
    depth: 0,
    limit: 1000,
    pagination: false,
    where: { _status: { equals: 'published' } },
    select: { slug: true, updatedAt: true },
  })

  const staticEntries = routing.locales.flatMap((locale) =>
    STATIC_ROUTES.map((route) => ({
      loc: siteUrl + '/' + locale + route,
      alternateRefs: altRefs(route),
    })),
  )

  const cmsEntries = results.docs
    .filter((page) => Boolean(page?.slug) && !RESERVED_SLUGS.has(String(page.slug)))
    .flatMap((page) =>
      routing.locales.map((locale) => ({
        loc: siteUrl + '/' + locale + '/' + page.slug,
        lastmod: page.updatedAt || undefined,
        alternateRefs: altRefs('/' + page.slug),
      })),
    )

  // Include both bundled fallback products and every published CMS product,
  // so newly added product slugs are discoverable without editing this route.
  const productUpdates = await payload.find({
    collection: 'products',
    draft: true,
    depth: 0,
    limit: 1000,
    pagination: false,
    overrideAccess: true,
    select: { slug: true, updatedAt: true },
  })
  const productLastmod = new Map(
    productUpdates.docs
      .filter((product) => Boolean(product.slug))
      .map((product) => [String(product.slug), product.updatedAt] as const),
  )

  const productEntriesByLocale = await Promise.all(
    routing.locales.map(async (locale) => {
      const products = new Map(
        (productCatalog[locale] ?? []).map((product) => [product.slug, product] as const),
      )
      for (const product of await getCMSProductCatalog(locale)) {
        products.set(product.slug, product)
      }
      return [...products.keys()].map((slug) => ({
        loc: siteUrl + '/' + locale + '/products/' + slug,
        ...(productLastmod.get(slug) ? { lastmod: productLastmod.get(slug) } : {}),
        alternateRefs: altRefs('/products/' + slug),
      }))
    }),
  )

  const uniqueEntries = new Map(
    [...staticEntries, ...productEntriesByLocale.flat(), ...cmsEntries].map(
      (entry) => [entry.loc, entry] as const,
    ),
  )

  return getServerSideSitemap([...uniqueEntries.values()])
}

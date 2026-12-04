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
])

const STATIC_ROUTES = [
  '',
  '/about',
  '/products',
  '/services',
  '/applications',
  '/contact',
  '/faq',
  '/posts',
]

export async function GET() {
  const payload = await getPayload({ config })
  const siteUrl = getServerSideURL()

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
    })),
  )

  const cmsEntries = results.docs
    .filter((page) => Boolean(page?.slug) && !RESERVED_SLUGS.has(String(page.slug)))
    .flatMap((page) =>
      routing.locales.map((locale) => ({
        loc: siteUrl + '/' + locale + '/' + page.slug,
        lastmod: page.updatedAt || undefined,
      })),
    )

  // Include both bundled fallback products and every published CMS product,
  // so newly added product slugs are discoverable without editing this route.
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
      }))
    }),
  )

  const uniqueEntries = new Map(
    [...staticEntries, ...productEntriesByLocale.flat(), ...cmsEntries].map((entry) => [entry.loc, entry] as const),
  )

  return getServerSideSitemap([...uniqueEntries.values()])
}

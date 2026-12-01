import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'
import { routing } from '@/i18n/routing'
import { getServerSideURL } from '@/utilities/getURL'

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

const PRODUCT_SLUGS = [
  'hybrid-stabilizer',
  'servo-stabilizer',
  'relay-stabilizer',
  'static-stabilizer',
  'ups',
  'special-ups',
  'generator-avr',
  'industrial-panels',
]

const STATIC_ROUTES = [
  '',
  '/about',
  '/products',
  '/services',
  '/applications',
  '/contact',
  '/faq',
  '/posts',
  ...PRODUCT_SLUGS.map((slug) => '/products/' + slug),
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

  return getServerSideSitemap([...staticEntries, ...cmsEntries])
}

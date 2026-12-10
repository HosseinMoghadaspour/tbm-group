import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'

import config from '@payload-config'
import { routing } from '@/i18n/routing'
import { getServerSideURL } from '@/utilities/getURL'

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
    collection: 'videos',
    overrideAccess: false,
    draft: false,
    depth: 0,
    limit: 1000,
    pagination: false,
    sort: '-updatedAt',
    where: { _status: { equals: 'published' } },
    select: { slug: true, updatedAt: true },
  })

  const entries = results.docs
    .filter((video) => Boolean(video?.slug))
    .flatMap((video) =>
      routing.locales.map((locale) => ({
        loc: siteUrl + '/' + locale + '/videos/' + video.slug,
        lastmod: video.updatedAt || undefined,
        alternateRefs: altRefs('/videos/' + video.slug),
      })),
    )

  return getServerSideSitemap(entries)
}

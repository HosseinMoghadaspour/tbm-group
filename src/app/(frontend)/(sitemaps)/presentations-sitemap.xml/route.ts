import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'

import config from '@payload-config'
import { getServerSideURL } from '@/utilities/getURL'

export async function GET() {
  const payload = await getPayload({ config })
  const siteUrl = getServerSideURL()

  const results = await payload.find({
    collection: 'presentations',
    overrideAccess: false,
    depth: 0,
    limit: 1000,
    pagination: false,
    sort: '-updatedAt',
    select: { slug: true, updatedAt: true, locale: true },
  })

  const entries = results.docs
    .filter((presentation) => Boolean(presentation.slug && presentation.locale))
    .map((presentation) => ({
      loc: `${siteUrl}/${presentation.locale}/presentations/${presentation.slug}`,
      lastmod: presentation.updatedAt || undefined,
    }))

  return getServerSideSitemap(entries)
}

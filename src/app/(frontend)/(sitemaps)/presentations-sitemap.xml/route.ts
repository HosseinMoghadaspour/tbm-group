import { getServerSideSitemap } from 'next-sitemap'
import { getServerSideURL } from '@/utilities/getURL'
import { getAllPresentationSitemapEntries } from '@/utilities/archiveContent'

export async function GET() {
  const siteUrl = getServerSideURL()
  const entries = (await getAllPresentationSitemapEntries())
    .filter((presentation) => Boolean(presentation.slug && presentation.locale))
    .map((presentation) => ({
      loc: `${siteUrl}/${presentation.locale}/presentations/${presentation.slug}`,
      lastmod: presentation.updatedAt || undefined,
    }))

  return getServerSideSitemap(entries)
}

import { getServerSideSitemap } from 'next-sitemap'
import { getAllPresentationSitemapEntries } from '@/utilities/archiveContent'
import { buildSitemapAlternateRefs, localizedUrl } from '@/utilities/seo'

export async function GET() {
  const entries = (await getAllPresentationSitemapEntries())
    .filter((presentation) => Boolean(presentation?.slug && presentation.locales?.length))
    .flatMap((presentation) => {
      const route = '/presentations/' + presentation.slug
      const alternateRefs = buildSitemapAlternateRefs(route, presentation.locales)
      return presentation.locales.map((locale) => ({
        loc: localizedUrl(locale, route),
        lastmod: presentation.updatedAt || undefined,
        alternateRefs,
      }))
    })

  return getServerSideSitemap(entries, {
    'Content-Type': 'application/xml; charset=utf-8',
    'Cache-Control': 'public, max-age=300, s-maxage=300',
  })
}

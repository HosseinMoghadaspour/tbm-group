import { getServerSideSitemap } from 'next-sitemap'
import { getAllVideoSitemapEntries } from '@/utilities/archiveContent'
import { buildSitemapAlternateRefs, localizedUrl } from '@/utilities/seo'

export async function GET() {
  const entries = (await getAllVideoSitemapEntries())
    .filter((video) => Boolean(video?.slug && video.locales?.length))
    .flatMap((video) => {
      const route = '/videos/' + video.slug
      const alternateRefs = buildSitemapAlternateRefs(route, video.locales)
      return video.locales.map((locale) => ({
        loc: localizedUrl(locale, route),
        lastmod: video.updatedAt || undefined,
        alternateRefs,
      }))
    })

  return getServerSideSitemap(entries, { 'Cache-Control': 'public, max-age=300, s-maxage=300' })
}

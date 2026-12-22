import { getServerSideSitemap } from 'next-sitemap'
import { routing } from '@/i18n/routing'
import { getServerSideURL } from '@/utilities/getURL'
import { getAllVideoSitemapEntries } from '@/utilities/archiveContent'

export async function GET() {
  const siteUrl = getServerSideURL()
  const altRefs = (route: string) => [
    { href: siteUrl + '/fa' + route, hreflang: 'fa-IR' },
    { href: siteUrl + '/en' + route, hreflang: 'en' },
    { href: siteUrl + '/ar' + route, hreflang: 'ar' },
    { href: siteUrl + '/fa' + route, hreflang: 'x-default' },
  ]

  const entries = (await getAllVideoSitemapEntries())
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

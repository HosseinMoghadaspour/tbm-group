import { getServerSideSitemap } from 'next-sitemap'
import { routing } from '@/i18n/routing'
import { getServerSideURL } from '@/utilities/getURL'
import { getAllPostSitemapEntries } from '@/utilities/archiveContent'

export async function GET() {
  const siteUrl = getServerSideURL()
  const altRefs = (route: string) => [
    { href: siteUrl + '/fa' + route, hreflang: 'fa-IR' },
    { href: siteUrl + '/en' + route, hreflang: 'en' },
    { href: siteUrl + '/ar' + route, hreflang: 'ar' },
    { href: siteUrl + '/fa' + route, hreflang: 'x-default' },
  ]

  const entries = (await getAllPostSitemapEntries())
    .filter((post) => Boolean(post?.slug))
    .flatMap((post) =>
      routing.locales.map((locale) => ({
        loc: siteUrl + '/' + locale + '/posts/' + post.slug,
        lastmod: post.updatedAt || undefined,
        alternateRefs: altRefs('/posts/' + post.slug),
      })),
    )

  return getServerSideSitemap(entries)
}

import { getServerSideSitemap } from 'next-sitemap'
import { getAllPostSitemapEntries } from '@/utilities/archiveContent'
import { buildSitemapAlternateRefs, localizedUrl } from '@/utilities/seo'

export async function GET() {
  const entries = (await getAllPostSitemapEntries())
    .filter((post) => Boolean(post?.slug && post.locales?.length))
    .flatMap((post) => {
      const route = '/posts/' + post.slug
      const alternateRefs = buildSitemapAlternateRefs(route, post.locales)
      return post.locales.map((locale) => ({
        loc: localizedUrl(locale, route),
        lastmod: post.updatedAt || undefined,
        alternateRefs,
      }))
    })

  return getServerSideSitemap(entries, { 'Cache-Control': 'public, max-age=300, s-maxage=300' })
}

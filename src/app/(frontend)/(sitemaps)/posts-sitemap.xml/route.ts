import { getServerSideSitemap } from 'next-sitemap'
import { getAllPostSitemapEntries } from '@/utilities/archiveContent'
import { buildPostsSitemapFields } from '@/lib/seo/sitemap'

export async function GET() {
  const entries = await getAllPostSitemapEntries()
  return getServerSideSitemap(buildPostsSitemapFields(entries), {
    'Content-Type': 'application/xml; charset=utf-8',
    'Cache-Control': 'public, max-age=300, s-maxage=300',
  })
}

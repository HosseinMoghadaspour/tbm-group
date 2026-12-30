import { getServerSideSitemap } from 'next-sitemap'
import { getAllVideoSitemapEntries } from '@/utilities/archiveContent'
import { buildVideoSitemapFields } from '@/lib/seo/sitemap'

export async function GET() {
  const entries = await getAllVideoSitemapEntries()
  return getServerSideSitemap(buildVideoSitemapFields(entries), {
    'Content-Type': 'application/xml; charset=utf-8',
    'Cache-Control': 'public, max-age=300, s-maxage=300',
  })
}

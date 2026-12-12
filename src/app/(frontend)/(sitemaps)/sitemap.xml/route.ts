import { getServerSideURL } from '@/utilities/getURL'

export async function GET() {
  const base = getServerSideURL().replace(/\/+$/, '')
  const sitemaps = [
    'pages-sitemap.xml',
    'posts-sitemap.xml',
    'presentations-sitemap.xml',
    'videos-sitemap.xml',
  ]

  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>' +
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    sitemaps.map((name) => `<sitemap><loc>${base}/${name}</loc></sitemap>`).join('') +
    '</sitemapindex>'

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300',
    },
  })
}

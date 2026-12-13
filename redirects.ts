import type { NextConfig } from 'next'
import { legacyRedirects } from './src/lib/seo/legacy-redirects'

type Redirect = NonNullable<Awaited<ReturnType<NonNullable<NextConfig['redirects']>>>>[number]

/**
 * Permanent (301) redirect used for the legacy WordPress URLs. 301 is kept
 * explicit because search engines and old inbound links expect the classic
 * permanent status for a domain migration.
 */
const permanent = (source: string, destination: string): Redirect => ({
  source,
  destination,
  statusCode: 301,
})

/**
 * WordPress / WooCommerce infrastructure paths that have no equivalent on the
 * new site. They must not 404 because they are still linked from old emails,
 * feeds and external websites.
 */
const infrastructureRedirects: Redirect[] = [
  // WooCommerce shop pagination, e.g. /shop/page/2/
  permanent('/shop/page/:page*', '/fa/products'),

  // Customer account and checkout flow. The new site uses the CRM request form.
  permanent('/my-account/:rest*', '/fa/crm'),
  permanent('/order-received/:rest*', '/fa/contact'),
  permanent('/order-pay/:rest*', '/fa/contact'),
  permanent('/wc-api/:rest*', '/fa'),

  // WordPress feeds.
  permanent('/feed', '/fa/posts'),
  permanent('/feed/:rest*', '/fa/posts'),
  permanent('/comments/feed', '/fa/posts'),

  // WordPress admin, login and API endpoints.
  permanent('/wp-login.php', '/fa'),
  permanent('/wp-admin', '/fa'),
  permanent('/wp-admin/:rest*', '/fa'),
  permanent('/xmlrpc.php', '/fa'),
  permanent('/wp-json/:rest*', '/fa'),

  // WordPress sitemaps: keep crawlers pointed at the real sitemap index.
  permanent('/sitemap_index.xml', '/sitemap.xml'),
  permanent('/wp-sitemap.xml', '/sitemap.xml'),
  permanent('/wp-sitemap-:rest(.*)', '/sitemap.xml'),

  // Old WordPress homepage pagination.
  permanent('/page/:page*', '/fa'),

  // Old site search. WordPress used ?s= on the homepage; the new search page
  // reads ?q=, so the value is carried over.
  {
    source: '/',
    has: [{ type: 'query', key: 's', value: '(?<query>.*)' }],
    destination: '/fa/search?q=:query',
    statusCode: 301,
  },
]

export const redirects: NextConfig['redirects'] = async () => {
  const internetExplorerRedirect: Redirect = {
    destination: '/ie-incompatible.html',
    has: [
      {
        type: 'header',
        key: 'user-agent',
        value: '(.*Trident.*)', // all ie browsers
      },
    ],
    permanent: false,
    source: '/:path((?!ie-incompatible.html$).*)', // all pages except the incompatibility page
  }

  return [
    ...infrastructureRedirects,
    ...legacyRedirects.map(({ source, destination }) => permanent(source, destination)),
    internetExplorerRedirect,
  ]
}

const configuredURL = process.env.NEXT_PUBLIC_SERVER_URL?.trim()
const vercelURL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL
  : undefined
const isLocalURL = (value) => /(?:localhost|127\.0\.0\.1)(?::\d+)?/i.test(value)

const SITE_URL = (
  configuredURL && !isLocalURL(configuredURL)
    ? configuredURL
    : vercelURL || 'https://tbmgroup.ir'
).replace(/\/+$/, '')

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: SITE_URL,
  generateRobotsTxt: true,
  exclude: [
    '/pages-sitemap.xml',
    '/posts-sitemap.xml',
    '/presentations-sitemap.xml',
    '/videos-sitemap.xml',
    '/admin',
    '/admin/*',
    '/api/*',
    '/fa/search',
    '/en/search',
    '/ar/search',
    '/fa/posts/*',
    '/en/posts/*',
    '/ar/posts/*',
    '/fa/projects',
    '/en/projects',
    '/ar/projects',
    '/fa/newsletter/*',
    '/en/newsletter/*',
    '/ar/newsletter/*',
    '/fa/videos/*',
    '/en/videos/*',
    '/ar/videos/*',
  ],
  robotsTxtOptions: {
    policies: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/admin/*', '/api/*', '/next/preview'],
      },
    ],
    additionalSitemaps: [
      SITE_URL + '/pages-sitemap.xml',
      SITE_URL + '/posts-sitemap.xml',
      SITE_URL + '/presentations-sitemap.xml',
      SITE_URL + '/videos-sitemap.xml',
    ],
  },
  transform: async (config, path) => {
    const clean = path.split('?')[0].replace(/^https?:\/\/[^/]+/, '')
    const route = clean.replace(/^\/(fa|en|ar)(?=\/|$)/, '')
    const alternateRefs = [
      { href: SITE_URL + '/fa' + route, hreflang: 'fa-IR', hrefIsAbsolute: true },
      { href: SITE_URL + '/en' + route, hreflang: 'en', hrefIsAbsolute: true },
      { href: SITE_URL + '/ar' + route, hreflang: 'ar', hrefIsAbsolute: true },
      { href: SITE_URL + '/fa' + route, hreflang: 'x-default', hrefIsAbsolute: true },
    ]
    // Do not emit a synthetic lastmod here: CMS sitemaps carry the real
    // updatedAt, and a build-time timestamp would mark every page as changed
    // on each deploy.
    return {
      loc: clean || '/',
      changefreq: 'weekly',
      priority: clean.includes('/products/') ? 0.8 : 0.7,
      alternateRefs,
    }
  },
}

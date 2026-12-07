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
    ],
  },
}

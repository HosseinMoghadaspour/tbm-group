const configuredURL = process.env.NEXT_PUBLIC_SERVER_URL
const vercelURL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL
  : undefined

const SITE_URL =
  configuredURL && !configuredURL.includes('localhost')
    ? configuredURL
    : vercelURL || 'https://tbmgroup.ir'

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: SITE_URL,
  generateRobotsTxt: true,
  exclude: [
    '/pages-sitemap.xml',
    '/posts-sitemap.xml',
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
    ],
  },
}

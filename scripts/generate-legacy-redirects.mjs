/**
 * Generates `src/lib/seo/legacy-redirects.ts` from the live WordPress site.
 *
 * The old site (tbmgroup.ir) exposed its content through the WordPress REST
 * API, so we can enumerate every legacy URL and map it to the closest new page
 * instead of guessing slugs. Run this again before the final launch if new
 * content was published on the old site:
 *
 *   node scripts/generate-legacy-redirects.mjs
 */
import { writeFile } from 'node:fs/promises'
import path from 'node:path'

const WP_API = 'https://tbmgroup.ir/wp-json/wp/v2'

const fetchAll = async (endpoint, fields) => {
  const items = []
  for (let page = 1; page <= 20; page += 1) {
    const url = `${WP_API}/${endpoint}?per_page=100&page=${page}&_fields=${fields}`
    const response = await fetch(url)
    if (!response.ok) break
    const batch = await response.json()
    if (!Array.isArray(batch) || batch.length === 0) break
    items.push(...batch)
    if (batch.length < 100) break
  }
  return items
}

const decode = (value) => {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

/** WordPress post/page slugs are already percent-encoded in the API. */
const asSource = (slug) => '/' + slug.replace(/^\/+/, '')

const productDestination = (slug) => {
  const value = decode(slug).toLowerCase()
  if (value.includes('smart-ups') || value.includes('ninja') || value.includes('upkss')) {
    return '/fa/products/special-ups'
  }
  if (
    value.includes('hsf') ||
    value.includes('hybrid') ||
    value.includes('هیبرید') ||
    value.includes('هایبرید')
  ) {
    return '/fa/products/hybrid-stabilizer'
  }
  if (
    value.includes('avr-ranger') ||
    value.includes('avr_ranger') ||
    value === 'ranger_12000va_rs'
  ) {
    return '/fa/products/relay-stabilizer'
  }
  if (
    value.includes('golden') ||
    value.includes('سروو') ||
    value.includes('سروموتور') ||
    value === 'ranger600c3p'
  ) {
    return '/fa/products/servo-stabilizer'
  }
  if (value.includes('industrial-ups')) return '/fa/products/ups'
  if (value.includes('avr') || value.includes('دیزل') || value.includes('ژنراتور')) {
    return '/fa/products/generator-avr'
  }
  return '/fa/products'
}

const categoryDestination = (slug) => {
  const value = decode(slug).toLowerCase()
  if (
    value.startsWith('stbquestion') ||
    value.startsWith('upsquestion') ||
    value.startsWith('general-questions')
  ) {
    return '/fa/faq'
  }
  if (value.startsWith('of-you') || value.startsWith('image-exhibitions')) return '/fa/applications'
  if (value.startsWith('سیم-پیچی')) return '/fa/services'
  if (value.startsWith('تابلو-برق-صنعتی')) return '/fa/products/industrial-panels'
  if (value.startsWith('استابلایزر-هیبرید')) return '/fa/products/hybrid-stabilizer'
  if (value.startsWith('video')) return '/fa/videos'
  if (value.startsWith('about-us')) return '/fa/about'
  return '/fa/posts'
}

const PAGE_DESTINATIONS = new Map([
  ['about-us', '/fa/about'],
  ['contact-us', '/fa/contact'],
  ['shop', '/fa/products'],
  ['cart', '/fa/products'],
  ['checkout', '/fa/contact'],
  ['my-account', '/fa/crm'],
  ['blog', '/fa/faq'],
  ['exhibitions', '/fa/applications'],
  ['electrical-enclosure', '/fa/products/industrial-panels'],
  ['services-winding', '/fa/services'],
  ['yith-compare', '/fa/products'],
  // صفحه اصلی
  ['%d8%b5%d9%81%d8%ad%d9%87-%d8%a7%d8%b5%d9%84%db%8c', '/fa'],
  // خدمات پس از فروش
  [
    '%d8%ae%d8%af%d9%85%d8%a7%d8%aa-%d9%be%d8%b3-%d8%a7%d8%b2-%d9%81%d8%b1%d9%88%d8%b4',
    '/fa/warranty',
  ],
  // استابلایزر
  ['%d8%a7%d8%b3%d8%aa%d8%a7%d8%a8%d9%84%d8%a7%db%8c%d8%b2%d8%b1', '/fa/products'],
  // ساخت تابلو برق دیزل ژنراتور
  [
    '%d8%b3%d8%a7%d8%ae%d8%aa-%d8%aa%d8%a7%d8%a8%d9%84%d9%88-%d8%a8%d8%b1%d9%82-%d8%af%db%8c%d8%b2%d9%84-%da%98%d9%86%d8%b1%d8%a7%d8%aa%d9%88%d8%b1',
    '/fa/products/industrial-panels',
  ],
])

/**
 * WooCommerce product-category archives use nested paths
 * (/product-category/parent/child), so the full legacy path is the key.
 */
const PRODUCT_CATEGORY_DESTINATIONS = new Map([
  ['diesel-generator', '/fa/products/generator-avr'],
  ['diesel-generator/diesel-generator-installation', '/fa/products/generator-avr'],
  [
    'diesel-generator/electrical-accessories-and-electronic-wires-generators',
    '/fa/products/generator-avr',
  ],
  ['diesel-generator/diesel-generator-parts', '/fa/products/generator-avr'],
  ['stabilizer', '/fa/products/categories'],
  ['stabilizer/stb-hyb', '/fa/products/hybrid-stabilizer'],
  ['stabilizer/servo-motor-stabilizer', '/fa/products/servo-stabilizer'],
  ['stabilizer/relay-stabilizar', '/fa/products/relay-stabilizer'],
  ['stabilizer/stb-static', '/fa/products/static-stabilizer'],
  ['ups', '/fa/products/ups'],
  ['ups/ups-ups', '/fa/products/ups'],
  ['ups/ups-smart', '/fa/products/special-ups'],
  ['products', '/fa/products'],
])

/** Categories that have a clear equivalent elsewhere on the new site. */
const CATEGORY_DESTINATIONS = new Map([
  ['stbquestion', '/fa/faq'],
  ['upsquestion', '/fa/faq'],
  ['general-questions', '/fa/faq'],
  ['of-you', '/fa/applications'],
  ['image-exhibitions', '/fa/applications'],
  ['%d8%b3%db%8c%d9%85-%d9%be%db%8c%da%86%db%8c', '/fa/services'],
  [
    '%d8%aa%d8%a7%d8%a8%d9%84%d9%88-%d8%a8%d8%b1%d9%82-%d8%b5%d9%86%d8%b9%d8%aa%db%8c',
    '/fa/products/industrial-panels',
  ],
  [
    '%d8%a7%d8%b3%d8%aa%d8%a7%d8%a8%d9%84%d8%a7%db%8c%d8%b2%d8%b1-%d9%87%db%8c%d8%a8%d8%b1%db%8c%d8%af',
    '/fa/products/hybrid-stabilizer',
  ],
  ['video', '/fa/videos'],
  ['about-us', '/fa/about'],
])

const POST_CATEGORY_DESTINATIONS = new Map([
  [556, '/fa/faq'], // stbquestion
  [555, '/fa/faq'], // upsquestion
  [20, '/fa/faq'], // general-questions
  [577, '/fa/applications'], // image-exhibitions
  [576, '/fa/applications'], // of-you
  [22, '/fa/services'], // سیم پیچی
  [19, '/fa/products/industrial-panels'], // تابلو برق صنعتی
  [18, '/fa/products/hybrid-stabilizer'], // استابلایزر هیبرید
  [16, '/fa/videos'], // video
  [21, '/fa/about'], // about-us
])

const postDestination = (categories) => {
  for (const id of categories ?? []) {
    const destination = POST_CATEGORY_DESTINATIONS.get(id)
    if (destination) return destination
  }
  return '/fa/posts'
}

const uniqueBySource = (entries) => {
  const seen = new Map()
  for (const entry of entries) {
    if (!seen.has(entry.source)) seen.set(entry.source, entry)
  }
  return [...seen.values()]
}

const main = async () => {
  const [products, posts, pages, categories] = await Promise.all([
    fetchAll('product', 'slug'),
    fetchAll('posts', 'slug,categories'),
    fetchAll('pages', 'slug'),
    fetchAll('categories', 'slug'),
  ])

  const unmappedProducts = []

  // Exact page redirects first: they must win over any prefix fallback.
  const pageRedirects = pages.flatMap(({ slug }) => {
    const destination = PAGE_DESTINATIONS.get(slug)
    if (!destination) {
      console.warn(`No destination for legacy page: ${slug}`)
      return []
    }
    return [{ source: asSource(slug), destination }]
  })

  // Product-category archives (including their paginated variants). Deeper
  // paths must come first, otherwise the parent wildcard swallows the child.
  const sortedProductCategories = [...PRODUCT_CATEGORY_DESTINATIONS].sort(
    (a, b) => b[0].split('/').length - a[0].split('/').length,
  )
  const productCategoryRedirects = sortedProductCategories.flatMap(([slug, destination]) => [
    { source: `/product-category/${slug}`, destination },
    { source: `/product-category/${slug}/:rest*`, destination },
  ])

  // Category archives (including their paginated variants).
  const categoryRedirects = categories.flatMap(({ slug }) => {
    const destination = CATEGORY_DESTINATIONS.get(slug) ?? categoryDestination(slug)
    return [
      { source: `/category/${slug}`, destination },
      { source: `/category/${slug}/:rest*`, destination },
    ]
  })

  // Individual products, one exact rule per legacy SKU page.
  const productRedirects = products.flatMap(({ slug }) => {
    const destination = productDestination(slug)
    if (destination === '/fa/products') unmappedProducts.push(slug)
    return [{ source: `/product/${slug}`, destination }]
  })

  // Legacy articles. Root-level permalinks, so each slug is an exact match.
  // When an article is migrated to the CMS, point its entry at the new post
  // URL instead of the archive.
  const postRedirects = posts.map(({ slug, categories: postCategories }) => ({
    source: asSource(slug),
    destination: postDestination(postCategories),
  }))

  // Prefix fallbacks last, so unknown legacy URLs never 404.
  const fallbacks = [
    { source: '/product-category/:slug*', destination: '/fa/products' },
    { source: '/product-tag/:slug*', destination: '/fa/products' },
    { source: '/product/:slug*', destination: '/fa/products' },
    { source: '/category/:slug*', destination: '/fa/posts' },
    { source: '/tag/:slug*', destination: '/fa/posts' },
    { source: '/author/:slug*', destination: '/fa/posts' },
  ]

  const legacyRedirects = uniqueBySource([
    ...pageRedirects,
    ...productCategoryRedirects,
    ...categoryRedirects,
    ...productRedirects,
    ...postRedirects,
    ...fallbacks,
  ])

  const header = `// This file is generated by scripts/generate-legacy-redirects.mjs.
// It maps every URL that existed on the WordPress site (tbmgroup.ir) to the
// closest page on the new site. Re-run the generator before launch if the old
// site published new content, then review the output before committing.
//
// Do not hand-edit individual entries here. Edit the mapping rules in the
// generator instead, so the list stays in sync with the old site.

export type LegacyRedirect = {
  source: string
  destination: string
}

export const legacyRedirects: LegacyRedirect[] = ${JSON.stringify(legacyRedirects, null, 2)}
`

  const outputPath = path.join(process.cwd(), 'src', 'lib', 'seo', 'legacy-redirects.ts')
  await writeFile(outputPath, header, 'utf8')

  console.log(`Legacy redirects written: ${legacyRedirects.length}`)
  console.log(`  pages: ${pageRedirects.length}`)
  console.log(`  product categories: ${productCategoryRedirects.length}`)
  console.log(`  post categories: ${categoryRedirects.length}`)
  console.log(`  products: ${productRedirects.length}`)
  console.log(`  posts: ${postRedirects.length}`)
  console.log(`  fallbacks: ${fallbacks.length}`)
  if (unmappedProducts.length) {
    console.log(`  products sent to /fa/products (no family match): ${unmappedProducts.join(', ')}`)
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})

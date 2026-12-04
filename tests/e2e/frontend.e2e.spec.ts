import { test, expect } from '@playwright/test'

const locales = ['fa', 'en', 'ar'] as const

const publicRoutes = [
  { path: '', name: 'homepage' },
  { path: '/about', name: 'about page' },
  { path: '/products', name: 'product catalog' },
  { path: '/products/hybrid-stabilizer', name: 'hybrid stabilizer detail' },
  { path: '/products/servo-stabilizer', name: 'servo stabilizer detail' },
  { path: '/products/relay-stabilizer', name: 'relay stabilizer detail' },
  { path: '/products/static-stabilizer', name: 'static stabilizer detail' },
  { path: '/products/ups', name: 'UPS detail' },
  { path: '/products/special-ups', name: 'special UPS detail' },
  { path: '/products/generator-avr', name: 'generator and AVR detail' },
  { path: '/products/industrial-panels', name: 'industrial panels detail' },
  { path: '/services', name: 'services page' },
  { path: '/applications', name: 'industrial applications' },
  { path: '/contact', name: 'contact page' },
  { path: '/faq', name: 'FAQ page' },
  { path: '/posts', name: 'article archive' },
  { path: '/search', name: 'search page' },
]

const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
]

const compactRoutes = ['', '/products', '/services', '/contact']

async function assertPageHealth(page: import('@playwright/test').Page, path: string, viewportName: string) {
  const main = page.locator('main').first()
  await expect(main, `${path} should render its main content on ${viewportName}`).toBeVisible()
  await expect(main.locator('h1').first(), `${path} should expose a primary heading on ${viewportName}`).toBeVisible()

  const dimensions = await page.evaluate(() => ({
    documentWidth: document.documentElement.scrollWidth,
    viewportWidth: document.documentElement.clientWidth,
  }))

  expect(
    dimensions.documentWidth,
    `${path} overflows horizontally on ${viewportName} (${dimensions.documentWidth}px > ${dimensions.viewportWidth}px)`,
  ).toBeLessThanOrEqual(dimensions.viewportWidth + 1)
}

test.describe('Localized public pages: desktop and mobile', () => {
  for (const locale of locales) {
    for (const route of publicRoutes) {
      const path = `/${locale}${route.path}`

      test(`${locale}: ${route.name} renders at desktop and mobile sizes`, async ({ page }) => {
        for (const viewport of viewports) {
          await page.setViewportSize({ width: viewport.width, height: viewport.height })
          const response = await page.goto(path, { waitUntil: 'domcontentloaded' })

          expect(
            response?.status(),
            `${path} should return a successful response on ${viewport.name}`,
          ).toBeLessThan(400)

          await assertPageHealth(page, path, viewport.name)

          const description = await page.locator('meta[name="description"]').getAttribute('content')
          expect(description?.trim().length || 0, `${path} should have a meta description`).toBeGreaterThan(20)

          const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
          expect(canonical).toBe(`https://tbmgroup.ir${path || '/' }`)

          if (route.path === '/search') {
            await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/i)
          } else {
            await expect(page.locator('link[rel="alternate"][hreflang="fa-IR"]')).toHaveAttribute('href', /\/fa(?:\/|$)/)
            const validStructuredData = await page.evaluate(() => {
              const scripts = Array.from(document.querySelectorAll('script[type="application/ld+json"]'))
              if (scripts.length === 0) return false
              return scripts.every((script) => {
                try {
                  const parsed = JSON.parse(script.textContent || '')
                  return parsed && parsed['@context'] === 'https://schema.org'
                } catch {
                  return false
                }
              })
            })
            expect(validStructuredData, \`\${path} should expose valid Schema.org JSON-LD\`).toBe(true)
          }
        }
      })
    }
  }

  for (const locale of locales) {
    for (const route of compactRoutes) {
      const path = `/${locale}${route}`

      test(`${locale}: ${route || 'homepage'} fits a 320px viewport`, async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 720 })
        const response = await page.goto(path, { waitUntil: 'domcontentloaded' })
        expect(response?.status()).toBeLessThan(400)
        await assertPageHealth(page, path, '320px compact mobile')
      })
    }
  }

  test('Persian mobile navigation opens and reaches the product catalog', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/fa')

    const menuButton = page.locator('button[aria-controls="primary-navigation"]')
    await expect(menuButton).toBeVisible()
    await menuButton.click()

    const navigation = page.locator('#primary-navigation')
    await expect(navigation).toBeVisible()
    await navigation.getByRole('link', { name: 'محصولات' }).click()
    await expect(page).toHaveURL(/\/fa\/products$/)
    await expect(page.locator('main h1').first()).toBeVisible()
  })
})

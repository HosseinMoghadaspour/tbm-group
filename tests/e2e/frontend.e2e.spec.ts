import { test, expect } from '@playwright/test'

const publicPages = [
  { path: '/fa', name: 'homepage' },
  { path: '/fa/about', name: 'about page' },
  { path: '/fa/products', name: 'product catalog' },
  { path: '/fa/products/ups', name: 'UPS product detail' },
  { path: '/fa/services', name: 'services page' },
  { path: '/fa/applications', name: 'industrial applications' },
  { path: '/fa/contact', name: 'contact page' },
  { path: '/fa/faq', name: 'FAQ page' },
]

const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
  { name: 'small mobile', width: 320, height: 720 },
]

test.describe('Public website responsive pages', () => {
  for (const route of publicPages) {
    test(`${route.name} renders without horizontal overflow`, async ({ page }) => {
      for (const viewport of viewports) {
        await page.setViewportSize({ width: viewport.width, height: viewport.height })
        const response = await page.goto(route.path, { waitUntil: 'domcontentloaded' })

        expect(response?.status(), `${route.path} should return a successful response on ${viewport.name}`).toBeLessThan(400)
        await expect(page.locator('main').first(), `${route.path} should render its main content`).toBeVisible()
        await expect(page.locator('main h1').first(), `${route.path} should expose a primary heading`).toBeVisible()

        const dimensions = await page.evaluate(() => ({
          documentWidth: document.documentElement.scrollWidth,
          viewportWidth: document.documentElement.clientWidth,
        }))

        expect(
          dimensions.documentWidth,
          `${route.path} overflows horizontally on ${viewport.name} (${dimensions.documentWidth}px > ${dimensions.viewportWidth}px)`,
        ).toBeLessThanOrEqual(dimensions.viewportWidth + 1)
      }
    })
  }

  test('mobile navigation opens and navigates to the product catalog', async ({ page }) => {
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

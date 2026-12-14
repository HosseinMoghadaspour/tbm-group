import { describe, expect, it } from 'vitest'

import { redirects } from '../../redirects'

const rules = await redirects!()
const find = (source: string) => rules.find((rule) => rule.source === source)

describe('legacy WordPress redirects', () => {
  it('is a permanent (301) redirect map', () => {
    expect(rules.length).toBeGreaterThan(200)

    for (const rule of rules) {
      if (rule.source.includes('ie-incompatible')) continue
      expect(rule.statusCode).toBe(301)
      expect(rule.destination.startsWith('/')).toBe(true)
      expect(rule.destination).not.toBe(rule.source)
    }
  })

  it('has no duplicate sources', () => {
    const sources = rules.map((rule) => rule.source)
    expect(new Set(sources).size).toBe(sources.length)
  })

  it.each([
    ['/about-us', '/fa/about'],
    ['/contact-us', '/fa/contact'],
    ['/shop', '/fa/products'],
    ['/services-winding', '/fa/services'],
    ['/electrical-enclosure', '/fa/products/industrial-panels'],
    ['/exhibitions', '/fa/applications'],
    ['/product/tbm-stb-hsf-200k-t', '/fa/products/hybrid-stabilizer'],
    ['/product/tbm-avr-ranger-10k-s', '/fa/products/relay-stabilizer'],
    ['/product/avr_sx440', '/fa/products/generator-avr'],
    ['/product-category/stabilizer/stb-hyb', '/fa/products/hybrid-stabilizer'],
    ['/product-category/stabilizer/stb-static', '/fa/products/static-stabilizer'],
    ['/product-category/ups/ups-smart', '/fa/products/special-ups'],
    ['/category/stbquestion', '/fa/faq'],
    ['/category/image-exhibitions', '/fa/applications'],
    ['/wp-admin', '/fa'],
  ] as [string, string][])('redirects %s to %s', (source, destination) => {
    expect(find(source)?.destination).toBe(destination)
  })

  it.each([
    ['/product/:slug*', '/fa/products'],
    ['/product-category/:slug*', '/fa/products'],
    ['/category/:slug*', '/fa/posts'],
    ['/tag/:slug*', '/fa/posts'],
    ['/wp-sitemap-:rest(.*)', '/sitemap.xml'],
  ] as [string, string][])('keeps the %s fallback', (source, destination) => {
    expect(find(source)?.destination).toBe(destination)
  })
})

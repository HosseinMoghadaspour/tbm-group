import { describe, expect, it } from 'vitest'

import { buildUtmUrl, utmPresets } from '@/lib/marketing/utm'

describe('UTM builder', () => {
  it('builds a localized URL with campaign parameters', () => {
    const url = new URL(
      buildUtmUrl({
        baseUrl: 'https://tbmgroup.ir',
        path: '/fa/contact',
        source: 'linkedin',
        medium: 'social',
        campaign: 'ups-q4',
        term: 'stabilizer',
        content: 'banner-a',
      }),
    )

    expect(url.origin).toBe('https://tbmgroup.ir')
    expect(url.pathname).toBe('/fa/contact')
    expect(url.searchParams.get('utm_source')).toBe('linkedin')
    expect(url.searchParams.get('utm_medium')).toBe('social')
    expect(url.searchParams.get('utm_campaign')).toBe('ups-q4')
    expect(url.searchParams.get('utm_term')).toBe('stabilizer')
    expect(url.searchParams.get('utm_content')).toBe('banner-a')
  })

  it('omits empty parameters and keeps the path intact', () => {
    const url = new URL(
      buildUtmUrl({
        baseUrl: 'https://tbmgroup.ir',
        path: '/en/products',
        source: 'telegram',
        medium: '',
        campaign: '',
      }),
    )

    expect(url.pathname).toBe('/en/products')
    expect(url.searchParams.get('utm_source')).toBe('telegram')
    expect(url.searchParams.has('utm_medium')).toBe(false)
    expect(url.searchParams.has('utm_campaign')).toBe(false)
  })

  it('replaces stale UTM values instead of duplicating them', () => {
    const url = new URL(
      buildUtmUrl({
        baseUrl: 'https://tbmgroup.ir/fa?utm_source=old&utm_medium=old',
        path: '/fa',
        source: 'google',
        medium: 'cpc',
      }),
    )

    expect(url.searchParams.getAll('utm_source')).toEqual(['google'])
    expect(url.searchParams.getAll('utm_medium')).toEqual(['cpc'])
  })

  it('fails closed for invalid or unsafe base URLs', () => {
    expect(buildUtmUrl({ baseUrl: 'not a url', path: '/fa' })).toBe('')
    expect(buildUtmUrl({ baseUrl: 'javascript:alert(1)', path: '/' })).toBe('')
  })

  it('exposes the supported channel presets', () => {
    expect(utmPresets.map((preset) => preset.key)).toContain('linkedin')
    expect(utmPresets.every((preset) => preset.source && preset.medium)).toBe(true)
  })
})

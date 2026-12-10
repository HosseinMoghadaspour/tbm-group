import { describe, expect, it } from 'vitest'

import {
  createNewsletterToken,
  hashNewsletterToken,
  newsletterConfirmUrl,
  newsletterLocale,
  normalizeEmail,
} from '@/lib/marketing/newsletter'

describe('newsletter helpers', () => {
  it('normalizes valid email addresses', () => {
    expect(normalizeEmail('  User@Example.COM ')).toBe('user@example.com')
  })

  it('rejects malformed email addresses', () => {
    for (const value of ['', 'user', 'user@', '@example.com', 'user@example', 'a b@example.com']) {
      expect(normalizeEmail(value)).toBeNull()
    }
  })

  it('falls back to Persian for unknown locales', () => {
    expect(newsletterLocale('en')).toBe('en')
    expect(newsletterLocale('ar')).toBe('ar')
    expect(newsletterLocale('de')).toBe('fa')
    expect(newsletterLocale(undefined)).toBe('fa')
  })

  it('hashes tokens deterministically without storing the raw token', () => {
    const token = createNewsletterToken()
    expect(token).toMatch(/^[a-f0-9]{64}$/)

    const hash = hashNewsletterToken(token)
    expect(hash).toHaveLength(64)
    expect(hash).not.toBe(token)
    expect(hashNewsletterToken(token)).toBe(hash)
  })

  it('builds encoded confirmation and unsubscribe links', () => {
    const url = newsletterConfirmUrl('abc 123')
    expect(url).toContain('/api/newsletter/confirm?token=abc%20123')
  })
})

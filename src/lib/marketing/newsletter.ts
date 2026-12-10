import { createHash, randomBytes } from 'crypto'

export type NewsletterLocale = 'fa' | 'en' | 'ar'

const LOCALES = new Set<NewsletterLocale>(['fa', 'en', 'ar'])

export const newsletterLocale = (value: unknown): NewsletterLocale =>
  LOCALES.has(String(value) as NewsletterLocale) ? (String(value) as NewsletterLocale) : 'fa'

export const normalizeEmail = (value: unknown): string | null => {
  const email = String(value ?? '').trim().toLowerCase().slice(0, 160)
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? email : null
}

export const hashNewsletterToken = (token: string): string =>
  createHash('sha256').update(token).digest('hex')

export const createNewsletterToken = () => randomBytes(32).toString('hex')

export const newsletterBaseUrl = () =>
  (process.env.NEXT_PUBLIC_SERVER_URL || 'https://tbmgroup.ir').replace(/\/+$/, '')

export const newsletterConfirmUrl = (token: string) =>
  newsletterBaseUrl() + '/api/newsletter/confirm?token=' + encodeURIComponent(token)

export const newsletterUnsubscribeUrl = (token: string) =>
  newsletterConfirmUrl(token) + '&action=unsubscribe'

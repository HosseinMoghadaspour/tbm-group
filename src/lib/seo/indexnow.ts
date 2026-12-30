import { routing, type Locale } from '@/i18n/routing'
import { getServerSideURL } from '@/utilities/getURL'

type IndexNowResult =
  | { submitted: true; status: number }
  | { submitted: false; reason: string }

const MAX_URLS = 10_000

const siteBase = () => getServerSideURL().replace(/\/+$/, '')

const normalizeIndexPath = (path = ''): string => {
  const trimmed = String(path || '').trim()
  if (!trimmed || trimmed === '/') return ''
  const withLeadingSlash = trimmed.startsWith('/') ? trimmed : '/' + trimmed
  return withLeadingSlash.replace(/\/+$/, '')
}

/**
 * Builds absolute URLs only for the locales where the changed document is
 * actually published. Passing the published locales prevents IndexNow from
 * receiving fallback or untranslated URLs that would return 404.
 */
export const localeUrls = (path: string, locales: Iterable<Locale>): string[] => {
  const allowed = new Set(locales)
  const normalizedPath = normalizeIndexPath(path)
  return routing.locales
    .filter((locale) => allowed.has(locale))
    .map((locale) => siteBase() + '/' + locale + normalizedPath)
}

/**
 * Submits published URLs to IndexNow (Bing, Yandex, Seznam and other
 * participating engines). The key file is served by /api/indexnow/key.
 */
export async function submitIndexNow(urls: string[]): Promise<IndexNowResult> {
  const key = process.env.INDEXNOW_KEY?.trim()
  if (!key) return { submitted: false, reason: 'INDEXNOW_KEY is not configured.' }

  const urlList = [...new Set(urls)]
    .filter((url) => url.startsWith('https://'))
    .slice(0, MAX_URLS)
  if (!urlList.length) return { submitted: false, reason: 'No HTTPS URLs to submit.' }

  try {
    const response = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        host: new URL(siteBase()).hostname,
        key,
        keyLocation: siteBase() + '/api/indexnow/key',
        urlList,
      }),
      signal: AbortSignal.timeout(8000),
    })

    if (!response.ok) {
      return { submitted: false, reason: 'IndexNow returned HTTP ' + response.status }
    }
    return { submitted: true, status: response.status }
  } catch (error) {
    return {
      submitted: false,
      reason: error instanceof Error ? error.message : 'IndexNow request failed.',
    }
  }
}

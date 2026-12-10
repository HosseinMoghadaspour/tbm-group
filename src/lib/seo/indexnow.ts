type IndexNowResult =
  | { submitted: true; status: number }
  | { submitted: false; reason: string }

const MAX_URLS = 10_000

const siteBase = () =>
  (process.env.NEXT_PUBLIC_SERVER_URL || 'https://tbmgroup.ir').replace(/\/+$/, '')

export const localeUrls = (path: string): string[] =>
  ['fa', 'en', 'ar'].map((locale) => siteBase() + '/' + locale + path)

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

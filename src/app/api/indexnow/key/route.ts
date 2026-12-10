export const runtime = 'nodejs'

/**
 * Serves the IndexNow verification key as plain text. Set INDEXNOW_KEY in the
 * deployment environment; the same value is used by the submission utility.
 */
export async function GET() {
  const key = process.env.INDEXNOW_KEY?.trim()
  if (!key) {
    return new Response('IndexNow key is not configured.', { status: 404 })
  }
  return new Response(key, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  })
}

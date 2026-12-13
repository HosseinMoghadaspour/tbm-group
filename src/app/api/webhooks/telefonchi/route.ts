import type { NextRequest } from 'next/server'
import { timingSafeEqual } from 'crypto'
import { getPayload } from 'payload'
import config from '@payload-config'

import { upsertTelefonchiCall } from '@/lib/integrations/call-sync'

export const runtime = 'nodejs'
export const maxDuration = 60

const validSecret = (req: NextRequest): boolean => {
  const expected = process.env.TELEFONCHI_WEBHOOK_SECRET?.trim()
  if (!expected) return false
  const received =
    req.nextUrl.searchParams.get('secret')?.trim() ||
    req.headers.get('x-telefonchi-secret')?.trim() ||
    ''
  if (!received) return false
  const a = Buffer.from(expected)
  const b = Buffer.from(received)
  return a.length === b.length && timingSafeEqual(a, b)
}

/**
 * Telefonchi CDR/call-event webhook. Configure the URL in the Telefonchi panel:
 *   https://tbmgroup.ir/api/webhooks/telefonchi?secret=...
 */
export async function POST(req: NextRequest) {
  if (!process.env.TELEFONCHI_WEBHOOK_SECRET?.trim()) {
    return Response.json({ error: 'Telefonchi webhook secret is not configured.' }, { status: 503 })
  }
  if (!validSecret(req)) {
    return Response.json({ error: 'Invalid webhook secret.' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid JSON payload.' }, { status: 400 })
  }

  const payload = await getPayload({ config })
  const record = body as Record<string, unknown>
  const candidates: Record<string, unknown>[] = Array.isArray(body)
    ? (body as Record<string, unknown>[])
    : Array.isArray((record.data as Record<string, unknown>)?.calls)
      ? ((record.data as Record<string, unknown>).calls as Record<string, unknown>[])
      : [record]

  let accepted = 0
  let failed = 0

  for (const call of candidates) {
    try {
      const result = await upsertTelefonchiCall(payload, call as never)
      if (result) accepted += 1
      else failed += 1
    } catch (error) {
      failed += 1
      payload.logger.error({ err: error, msg: 'Telefonchi webhook call sync failed' })
    }
  }

  return Response.json({ accepted, failed })
}

import type { NextRequest } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

import { publishDueStudioItems } from '@/lib/studio'

export const runtime = 'nodejs'
export const maxDuration = 60

function authorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET?.trim()
  if (!secret) return false
  const header = req.headers.get('authorization')
  if (header === `Bearer ${secret}`) return true
  const query = req.nextUrl.searchParams.get('secret')
  return query === secret
}

async function handle(req: NextRequest) {
  if (!authorized(req)) {
    return Response.json({ error: 'Unauthorized.' }, { status: 401 })
  }
  const payload = await getPayload({ config })
  try {
    const result = await publishDueStudioItems(payload)
    return Response.json({ ok: true, ...result })
  } catch (error) {
    console.error('[cron] publish failed:', error)
    return Response.json({ error: 'Publish processing failed.' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  return handle(req)
}

export async function POST(req: NextRequest) {
  return handle(req)
}

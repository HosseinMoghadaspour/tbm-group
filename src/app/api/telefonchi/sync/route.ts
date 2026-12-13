import type { NextRequest } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

import { upsertTelefonchiCall } from '@/lib/integrations/call-sync'
import { getTelefonchiCalls, telefonchiConfigured } from '@/lib/integrations/telefonchi'

export const runtime = 'nodejs'
export const maxDuration = 120

export async function POST(req: NextRequest) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: req.headers })
  if (!user) return Response.json({ error: 'Authentication required.' }, { status: 401 })

  if (!telefonchiConfigured()) {
    return Response.json(
      {
        error:
          'Telefonchi is not configured. Set TELEFONCHI_WEBSERVICE_TOKEN and TELEFONCHI_SERVICE_ID.',
      },
      { status: 503 },
    )
  }

  let created = 0
  let updated = 0
  let linked = 0
  let failed = 0
  const errors: string[] = []

  try {
    const first = await getTelefonchiCalls({ page: 1, sort: 'DESC' })
    const totalPages = Math.min(Number(first.paginator?.total_pages || 1), 3)
    const pages = [first]

    for (let page = 2; page <= totalPages; page += 1) {
      pages.push(await getTelefonchiCalls({ page, sort: 'DESC' }))
    }

    for (const page of pages) {
      for (const call of page.calls) {
        try {
          const result = await upsertTelefonchiCall(payload, call)
          if (!result) {
            failed += 1
            continue
          }
          if (result.created) created += 1
          else updated += 1
          if (result.leadId) linked += 1
        } catch (error) {
          failed += 1
          if (errors.length < 5) {
            errors.push(error instanceof Error ? error.message : 'Call sync failed.')
          }
        }
      }
    }

    return Response.json({ ok: true, created, updated, linked, failed, errors })
  } catch (error) {
    console.error('[telefonchi] call sync failed:', error)
    return Response.json(
      { error: error instanceof Error ? error.message.slice(0, 300) : 'Telefonchi sync failed.' },
      { status: 502 },
    )
  }
}

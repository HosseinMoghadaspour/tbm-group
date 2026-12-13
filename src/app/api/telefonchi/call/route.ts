import type { NextRequest } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

import { consumeAdvisorRateLimit, getAdvisorRequestKey } from '@/lib/advisor/rate-limit'
import {
  requestSmartCall,
  telefonchiConfigured,
  telefonchiConfig,
  toDialablePhone,
} from '@/lib/integrations/telefonchi'

export const runtime = 'nodejs'
export const maxDuration = 60

export async function POST(req: NextRequest) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: req.headers })
  if (!user) return Response.json({ error: 'Authentication required.' }, { status: 401 })

  const limit = consumeAdvisorRateLimit({
    key: 'telefonchi-call:' + getAdvisorRequestKey(req),
    limit: 12,
    windowMs: 60_000,
  })
  if (!limit.allowed) {
    return Response.json(
      { error: 'Too many call requests. Please wait a minute.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } },
    )
  }

  let body: Record<string, unknown>
  try {
    body = (await req.json()) as Record<string, unknown>
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  if (!telefonchiConfigured()) {
    return Response.json(
      {
        error:
          'Telefonchi is not configured. Set TELEFONCHI_WEBSERVICE_TOKEN and TELEFONCHI_SERVICE_ID.',
      },
      { status: 503 },
    )
  }

  const leadId = typeof body.leadId === 'string' || typeof body.leadId === 'number' ? body.leadId : ''
  let phone = typeof body.phone === 'string' ? body.phone.trim() : ''
  let lead = null

  if (leadId) {
    try {
      lead = await payload.findByID({
        collection: 'leads',
        id: leadId as string | number,
        depth: 0,
        overrideAccess: true,
      })
      phone = phone || String(lead?.phone || '')
    } catch {
      return Response.json({ error: 'Lead not found.' }, { status: 404 })
    }
  }

  const destination = toDialablePhone(phone)
  if (!/^0\d{9,10}$/.test(destination)) {
    return Response.json({ error: 'A valid destination phone number is required.' }, { status: 400 })
  }

  const exten = typeof body.exten === 'string' ? body.exten.trim() : undefined

  try {
    const result = await requestSmartCall({ to: destination, exten })
    const status = result.call_status || result.status || 'queued'

    if (lead) {
      await payload.update({
        collection: 'leads',
        id: lead.id,
        data: {
          telefonchiLastRequestId: String(result.request_id || ''),
          telefonchiLastCallStatus: status,
          telefonchiLastCallAt: new Date().toISOString(),
        },
        overrideAccess: true,
      })
    }

    const recorded = await payload.create({
      collection: 'phone-calls',
      data: {
        provider: 'telefonchi',
        // `callId` is the admin list title. Prefer Telefonchi's cuid so the
        // later CDR webhook can update the same record; otherwise keep a
        // request-scoped id so the row is never blank in the panel.
        ...(result.cuid
          ? { callId: String(result.cuid) }
          : result.request_id
            ? { callId: 'ctc:' + result.request_id }
            : {}),
        requestId: result.request_id || '',
        direction: 'outgoing',
        status,
        destNumber: destination,
        sourceNumber: telefonchiConfig().extension,
        extension: exten || telefonchiConfig().extension,
        serviceId: telefonchiConfig().serviceId,
        startedAt: new Date().toISOString(),
        ...(lead ? { lead: lead.id } : {}),
        raw: result as never,
      } as never,
      overrideAccess: true,
    })

    return Response.json({
      ok: true,
      requestId: result.request_id || null,
      callStatus: status,
      callRecordId: recorded.id,
      message: 'Call request queued. Your extension will ring first.',
    })
  } catch (error) {
    console.error('[telefonchi] click-to-call failed:', error)
    return Response.json(
      { error: error instanceof Error ? error.message.slice(0, 300) : 'Call request failed.' },
      { status: 502 },
    )
  }
}

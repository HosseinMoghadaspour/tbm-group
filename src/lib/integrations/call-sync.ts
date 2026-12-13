import type { Payload } from 'payload'

import { normalizePhoneKey, getTelefonchiCalls, type TelefonchiCall } from './telefonchi'

const text = (value: unknown): string =>
  typeof value === 'string' ? value.trim() : value && typeof value === 'object' && 'number' in value
    ? String((value as { number?: unknown }).number || '')
    : ''

const dateOrUndefined = (value: unknown): string | undefined => {
  if (typeof value !== 'string' || !value.trim()) return undefined
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString()
}

export type SyncedCall = {
  callId: string
  leadId?: string | number
  created: boolean
  direction?: string
  status?: string
}

/**
 * Upserts a Telefonchi CDR/call event and links it to a website lead by phone.
 * Telefonchi remains the source of truth for calls; this is the timeline copy
 * used inside the TBM admin panel.
 */
export async function syncTelefonchiCalls(
  payload: Payload,
  maxPages = 3,
): Promise<{ created: number; updated: number; linked: number; failed: number; errors: string[] }> {
  let created = 0
  let updated = 0
  let linked = 0
  let failed = 0
  const errors: string[] = []

  const first = await getTelefonchiCalls({ page: 1, sort: 'DESC' })
  const totalPages = Math.min(Number(first.paginator?.total_pages || 1), maxPages)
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

  return { created, updated, linked, failed, errors }
}

export async function upsertTelefonchiCall(
  payload: Payload,
  call: TelefonchiCall,
): Promise<SyncedCall | null> {
  const callId = String(call.cuid || call.id || call.call_id || '').trim()
  if (!callId) return null

  const direction = String(call.type || '').toLowerCase()
  const sourceNumber = text(call.call_source)
  const destNumber = text(call.call_dest)
  const leadPhone =
    direction === 'outgoing'
      ? normalizePhoneKey(destNumber)
      : normalizePhoneKey(sourceNumber) || normalizePhoneKey(destNumber)

  let leadId: number | undefined
  if (leadPhone) {
    const leads = await payload.find({
      collection: 'leads',
      limit: 1000,
      sort: '-createdAt',
      depth: 0,
      overrideAccess: true,
      select: { phone: true, name: true },
    })
    const match = leads.docs.find((lead) => normalizePhoneKey(lead.phone) === leadPhone)
    if (match) leadId = Number(match.id)
  }

  const data = {
    provider: 'telefonchi' as const,
    callId,
    direction: (direction === 'outgoing' || direction === 'local' ? direction : 'incoming') as
      | 'outgoing'
      | 'local'
      | 'incoming',
    status: String(call.status || ''),
    sourceNumber,
    destNumber,
    trunk: String(call.trunk || ''),
    serviceId: String(call.service_id || ''),
    extension: String(call.exten?.number || ''),
    waitSeconds: Number(call.time_wait || 0) || 0,
    talkSeconds: Number(call.time_talk || 0) || 0,
    startedAt: dateOrUndefined(call.started_at || call.created_at),
    endedAt: dateOrUndefined(call.ended_at),
    recordingFileId: String(call.file_id || ''),
    note: String(call.note || ''),
    ...(leadId ? { lead: leadId } : {}),
    raw: call,
  }

  const existing = await payload.find({
    collection: 'phone-calls',
    where: { callId: { equals: callId } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })

  let created = false
  if (existing.docs[0]) {
    await payload.update({
      collection: 'phone-calls',
      id: existing.docs[0].id,
      data,
      depth: 0,
      overrideAccess: true,
    })
  } else {
    await payload.create({
      collection: 'phone-calls',
      data,
      depth: 0,
      overrideAccess: true,
    })
    created = true
  }

  if (leadId) {
    await payload.update({
      collection: 'leads',
      id: leadId,
      data: {
        telefonchiLastCallId: callId,
        telefonchiLastCallStatus: String(call.status || ''),
        telefonchiLastCallAt: dateOrUndefined(call.started_at || call.ended_at || call.created_at) || new Date().toISOString(),
      },
      overrideAccess: true,
    })
  }

  return {
    callId,
    leadId,
    created,
    direction,
    status: String(call.status || ''),
  }
}

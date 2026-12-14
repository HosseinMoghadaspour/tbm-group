import type { NextRequest } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

import { consumeAdvisorRateLimit } from '@/lib/advisor/rate-limit'
import {
  DidarError,
  didarConfigured,
  syncLeadToDidar,
  type DidarLead,
} from '@/lib/integrations/didar'

export const runtime = 'nodejs'
export const maxDuration = 120

/**
 * Manual Didar fallback. Used from the lead edit screen when Telefonchi could
 * not register the lead (or when the sales team needs to push it by hand).
 * The helper searches Didar before writing, so repeated clicks update the same
 * contact instead of creating duplicates.
 */
export async function POST(req: NextRequest) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: req.headers })
  if (!user) {
    return Response.json({ error: 'Authentication required.' }, { status: 401 })
  }

  const limit = consumeAdvisorRateLimit({
    key: 'didar-sync:' + String(user.id),
    limit: 12,
    windowMs: 60_000,
  })
  if (!limit.allowed) {
    return Response.json(
      { error: 'Too many Didar sync requests. Please wait a minute.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } },
    )
  }

  if (!didarConfigured()) {
    return Response.json(
      { error: 'DIDAR_API_KEY is not configured on the server.' },
      { status: 503 },
    )
  }

  let body: Record<string, unknown>
  try {
    body = (await req.json()) as Record<string, unknown>
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const leadId =
    typeof body.leadId === 'string' || typeof body.leadId === 'number' ? body.leadId : ''
  if (!leadId) {
    return Response.json({ error: 'A lead id is required.' }, { status: 400 })
  }

  let lead
  try {
    lead = await payload.findByID({
      collection: 'leads',
      id: leadId,
      depth: 0,
      overrideAccess: true,
    })
  } catch {
    return Response.json({ error: 'Lead not found.' }, { status: 404 })
  }
  if (!lead) {
    return Response.json({ error: 'Lead not found.' }, { status: 404 })
  }

  const didarLead: DidarLead = {
    id: lead.id,
    name: lead.name,
    phone: lead.phone,
    email: lead.email,
    company: lead.company,
    city: lead.city,
    requestType: lead.requestType,
    productCategory: lead.productCategory,
    budget: lead.budget,
    purchaseTimeframe: lead.purchaseTimeframe,
    urgency: lead.urgency,
    leadScore: lead.leadScore,
    message: lead.message,
    sourcePath: lead.sourcePath,
    attributionSource: lead.attributionSource,
    attributionMedium: lead.attributionMedium,
    attributionCampaign: lead.attributionCampaign,
    landingPage: lead.landingPage,
    recommendedProduct: lead.recommendedProduct,
    recommendedSku: lead.recommendedSku,
    didarContactId: lead.didarContactId,
    didarDealId: lead.didarDealId,
  }

  try {
    const result = await syncLeadToDidar(didarLead)
    const action = [
      result.contactCreated ? 'contact_created' : 'contact_updated',
      result.dealCreated ? 'deal_created' : result.dealId ? 'deal_linked' : 'deal_skipped',
    ].join(' + ')

    await payload.update({
      collection: 'leads',
      id: lead.id,
      data: {
        didarContactId: result.contactId,
        didarDealId: result.dealId || lead.didarDealId || null,
        didarCustomerCode: result.customerCode,
        didarSyncStatus: result.warnings.length ? 'partial' : 'synced',
        didarSyncedAt: new Date().toISOString(),
        didarLastAction: action,
        didarLastError: result.warnings.join('\n'),
      },
      depth: 0,
      overrideAccess: true,
    })

    return Response.json({ ok: true, ...result })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Didar sync failed.'
    await payload
      .update({
        collection: 'leads',
        id: lead.id,
        data: {
          didarSyncStatus: 'failed',
          didarSyncedAt: new Date().toISOString(),
          didarLastError: message,
        },
        depth: 0,
        overrideAccess: true,
      })
      .catch(() => {})

    const status = error instanceof DidarError ? error.status : 502
    return Response.json(
      { error: message },
      { status: status >= 400 && status < 600 ? status : 502 },
    )
  }
}

import type { NextRequest } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { assessLead, assessEngineeringReadiness } from '@/lib/advisor/engineering'
import { getVerifiedAdvisorCatalog } from '@/lib/advisor/catalog'
import { fetchInventorySnapshots } from '@/lib/advisor/integrations'
import { recommendVerifiedSKUs } from '@/lib/advisor/recommendations'
import { getAdvisorSettings } from '@/lib/advisor/settings'
import type {
  AdvisorProfile,
  AdvisorLocale,
  AdvisorIntent,
  InventorySnapshot,
  RecommendationCandidate,
} from '@/lib/advisor/types'
import { routing } from '@/i18n/routing'
import { consumeAdvisorRateLimit, getAdvisorRequestKey } from '@/lib/advisor/rate-limit'
import { leadAttributionFields, sanitizeAttribution } from '@/lib/marketing/attribution-server'

export const runtime = 'nodejs'

const allowedIntents = new Set<AdvisorIntent>([
  'product_selection',
  'power_problem',
  'compare_products',
  'check_stock_delivery',
  'industrial_project',
  'price_quote',
  'proforma_invoice',
  'after_sales',
  'human_expert',
  'unknown',
])

const asText = (value: unknown, maxLength: number): string =>
  typeof value === 'string' ? value.trim().slice(0, maxLength) : ''

const toLatinDigits = (value: string) =>
  value
    .replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))

function validPhone(value: string) {
  const normalized = toLatinDigits(value).replace(/[\s()-]/g, '')
  return /^\+?[0-9]{7,16}$/.test(normalized) ? normalized : null
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>
  try {
    body = (await req.json()) as Record<string, unknown>
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  // Quiet honeypot for simple bot submissions.
  if (asText(body.website, 200)) {
    return Response.json({ accepted: true }, { status: 202 })
  }

  const name = asText(body.name, 120)
  const phone = validPhone(asText(body.phone, 40))
  const email = asText(body.email, 160)
  const company = asText(body.company, 160)
  const city = asText(body.city, 120)
  const message = asText(body.message, 2500)
  const sessionId = asText(body.sessionId, 120)
  const selectedSku = asText(body.selectedSku, 120)
  const attribution = sanitizeAttribution(body.attribution)
  const consent = body.consent === true
  const requestedIntent =
    typeof body.intent === 'string' && allowedIntents.has(body.intent as AdvisorIntent)
      ? (body.intent as AdvisorIntent)
      : 'unknown'
  const validEmail = !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  const locale: AdvisorLocale = routing.locales.includes(body.locale as AdvisorLocale)
    ? (body.locale as AdvisorLocale)
    : routing.defaultLocale

  const limit = consumeAdvisorRateLimit({
    key: 'lead:' + getAdvisorRequestKey(req),
    limit: 4,
    windowMs: 60 * 60_000,
  })
  if (!limit.allowed) {
    return Response.json(
      { error: 'Too many lead requests. Please contact TBM directly.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } },
    )
  }

  if (!name || !phone || !validEmail || !consent || !/^[a-zA-Z0-9_-]{8,120}$/.test(sessionId)) {
    return Response.json(
      { error: 'Name, valid phone number, conversation session and contact consent are required.' },
      { status: 400 },
    )
  }

  try {
    const payload = await getPayload({ config })
    const found = await payload.find({
      collection: 'chat-conversations',
      where: { sessionId: { equals: sessionId } },
      limit: 1,
      overrideAccess: true,
    })

    const conversation = found.docs[0] as unknown as {
      id: string | number
      advisorProfile?: AdvisorProfile | null
      messages?: Array<{ role: string; content: string }>
    } | undefined

    const storedProfile = conversation?.advisorProfile ?? null
    const profile: AdvisorProfile | null = storedProfile
      ? {
          ...storedProfile,
          intent: storedProfile.intent === 'unknown' ? requestedIntent : storedProfile.intent,
          company: storedProfile.company || company || undefined,
          city: storedProfile.city || city || undefined,
        }
      : null
    const engineering = profile ? assessEngineeringReadiness(profile) : null
    const humanRequested = requestedIntent === 'human_expert' || requestedIntent === 'industrial_project'
    const [catalog, settings] = await Promise.all([
      getVerifiedAdvisorCatalog(locale),
      getAdvisorSettings(),
    ])
    const inventoryResult = await fetchInventorySnapshots(catalog.map((sku) => sku.sku))
    const inventory: Record<string, InventorySnapshot> = inventoryResult.configured
      ? Object.fromEntries(inventoryResult.snapshots.map((snapshot) => [snapshot.sku, snapshot]))
      : {}
    const recommendations =
      profile && profile.confirmedByCustomer && engineering?.readyForTechnicalMatch
        ? recommendVerifiedSKUs({
            profile,
            skus: catalog,
            inventory,
            settings,
          })
        : null
    const recommendedCandidate: RecommendationCandidate | undefined =
      (selectedSku
        ? recommendations?.candidates.find((candidate) => candidate.sku === selectedSku)
        : undefined) ??
      recommendations?.candidates.find((candidate) => candidate.tier === 'recommended') ??
      recommendations?.candidates[0]
    const alternativeCandidates =
      recommendations?.candidates.filter((candidate) => candidate !== recommendedCandidate) ?? []
    const requiresEngineer = Boolean(
      engineering?.requiresEngineer || recommendations?.requiresEngineer || humanRequested,
    )
    const leadAssessment = requiresEngineer
      ? {
          score: 'TECHNICAL' as const,
          reasons: [
            ...(engineering?.escalationReasons ?? []),
            ...(recommendations?.requiresEngineer && recommendations.reason ? [recommendations.reason] : []),
            ...(humanRequested ? ['Visitor explicitly requested human or project-engineering support.'] : []),
          ],
        }
      : profile
        ? assessLead(profile, true, false)
        : {
            score: 'INFORMATION' as const,
            reasons: ['No structured advisor profile was available when the request was submitted.'],
          }

    const latestUserMessage = conversation?.messages
      ?.filter((item) => item.role === 'user')
      .slice(-3)
      .map((item) => item.content)
      .join('\n')
      .slice(0, 1800)

    const leadData: Record<string, unknown> = {
      name,
      phone,
      ...(email ? { email } : {}),
      ...(message || latestUserMessage ? { message: message || latestUserMessage } : {}),
      locale,
      sourcePath: '/advisor',
      company,
      city,
      customerType: profile?.customerType || '',
      requestType: requestedIntent !== 'unknown' ? requestedIntent : profile?.intent || 'unknown',
      productCategory: profile?.productCategory || '',
      budget: profile?.budget || '',
      purchaseTimeframe: profile?.purchaseTimeframe || 'unknown',
      urgency: profile?.urgency || 'normal',
      leadScore: leadAssessment.score,
      technicalProfile: profile || undefined,
      recommendations: recommendations || undefined,
      ...(recommendedCandidate
        ? {
            recommendedSku: recommendedCandidate.sku,
            recommendedProduct: recommendedCandidate.productTitle,
            recommendationScore:
              recommendedCandidate.overallScore ?? recommendedCandidate.technicalFitPercent ?? undefined,
            recommendationConfidence: recommendedCandidate.confidencePercent ?? undefined,
            recommendationTier: recommendedCandidate.tier || 'preliminary',
            recommendationSummary:
              recommendations?.reason ||
              'Recommendation generated by the deterministic advisor engine.',
            alternativeProducts: alternativeCandidates
              .map((candidate) => {
                const tier = candidate.tier ? ` [${candidate.tier}]` : ''
                return `${candidate.sku} — ${candidate.productTitle}${tier}`
              })
              .join('\n'),
          }
        : {}),
      conversationSessionId: sessionId,
      contactConsentAt: new Date().toISOString(),
      ...leadAttributionFields(attribution),
    }

    
    const lead = await payload.create({
      collection: 'leads',
      overrideAccess: true,
      data: leadData as never,
    })

    if (conversation) {
      await payload.update({
        collection: 'chat-conversations',
        id: conversation.id,
        overrideAccess: true,
        data: {
          leadId: String(lead.id),
          humanEscalation: requiresEngineer,
          escalationReason: leadAssessment.reasons.join('\n'),
        } as never,
      })
    }

    return Response.json(
      {
        accepted: true,
        leadId: String(lead.id),
        leadScore: leadAssessment.score,
        requiresEngineer,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error('[advisor] Failed to create a structured lead:', error)
    return Response.json(
      { error: 'The request could not be saved. Please contact TBM directly.' },
      { status: 500 },
    )
  }
}

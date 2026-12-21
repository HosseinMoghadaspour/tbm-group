import type { NextRequest } from 'next/server'
import { getPayload } from 'payload'

import config from '@payload-config'
import {
  getAnthropicClient,
  CHAT_MODEL,
  SUPPORT_SYSTEM_PROMPT,
  isAnthropicConfigured,
} from '@/lib/anthropic'
import { routing, type Locale } from '@/i18n/routing'
import { enqueueSummarizeChat } from '@/queues/queue'
import { buildFallbackReply } from '@/lib/advisor/fallback'
import { extractAdvisorProfile } from '@/lib/advisor/profile-extraction'
import { getVerifiedAdvisorCatalog, formatVerifiedCatalogForAI } from '@/lib/advisor/catalog'
import { assessEngineeringReadiness } from '@/lib/advisor/engineering'
import { getNextAdvisorQuestion } from '@/lib/advisor/flow'
import { fetchInventorySnapshots, type InventoryProviderResult } from '@/lib/advisor/integrations'
import { consumeAdvisorRateLimit, getAdvisorRequestKey } from '@/lib/advisor/rate-limit'
import { recommendVerifiedSKUs } from '@/lib/advisor/recommendations'
import { getAdvisorSettings } from '@/lib/advisor/settings'
import type { AdvisorProfile, AdvisorIntent, AdvisorScoringSettings, InventorySnapshot } from '@/lib/advisor/types'

export const runtime = 'nodejs'

// If the provider is unreachable or rejects the key, serve the quick guide
// immediately for a short cooling-off window instead of retrying on every
// message. The next request after the window probes the provider again.
let aiCooldownUntil = 0
const AI_FAILURE_COOLDOWN_MS = 60_000

type ChatMessage = { role: 'user' | 'assistant'; content: string }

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

type StoredConversation = {
  id: string | number
  advisorProfile?: AdvisorProfile | null
}

async function findConversation(sessionId: string): Promise<StoredConversation | null> {
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'chat-conversations',
      where: { sessionId: { equals: sessionId } },
      limit: 1,
      overrideAccess: true,
    })
    return (result.docs[0] as unknown as StoredConversation | undefined) ?? null
  } catch (error) {
    console.error('[advisor] Failed to load the conversation state:', error)
    return null
  }
}

const loadChatSettings = async (): Promise<{ companyInfo: string; chatInstructions: string }> => {
  try {
    const payload = await getPayload({ config })
    const global = (await payload.findGlobal({
      slug: 'content-ai-settings',
      depth: 0,
      overrideAccess: true,
    })) as unknown as { approvedFacts?: string | null; defaultReferenceNotes?: string | null }
    return {
      companyInfo: typeof global?.approvedFacts === 'string' ? global.approvedFacts.trim() : '',
      chatInstructions:
        typeof global?.defaultReferenceNotes === 'string' ? global.defaultReferenceNotes.trim() : '',
    }
  } catch {
    return { companyInfo: '', chatInstructions: '' }
  }
}

async function logConversation(
  sessionId: string,
  locale: Locale,
  messages: ChatMessage[],
  profile: AdvisorProfile | null,
) {
  try {
    const payload = await getPayload({ config })
    const existing = await payload.find({
      collection: 'chat-conversations',
      where: { sessionId: { equals: sessionId } },
      limit: 1,
      overrideAccess: true,
    })

    const existingDoc = existing.docs[0] as unknown as {
      id: string | number
      advisorProfile?: AdvisorProfile | null
    } | undefined
    const savedProfile = profile ?? existingDoc?.advisorProfile ?? null
    const assessment = savedProfile ? assessEngineeringReadiness(savedProfile) : null
    const privateCatalog = savedProfile ? await getVerifiedAdvisorCatalog(locale) : []
    const recommendationResult =
      savedProfile && savedProfile.confirmedByCustomer && assessment?.readyForTechnicalMatch
        ? recommendVerifiedSKUs({ profile: savedProfile, skus: privateCatalog })
        : null
    const escalationReasons = [
      ...(assessment?.escalationReasons ?? []),
      ...(recommendationResult?.requiresEngineer && recommendationResult.reason
        ? [recommendationResult.reason]
        : []),
    ]
    const humanEscalation = Boolean(assessment?.requiresEngineer || recommendationResult?.requiresEngineer)
    const data = {
      sessionId,
      locale,
      messages,
      ...(savedProfile ? { advisorProfile: savedProfile } : {}),
      ...(recommendationResult ? { recommendations: recommendationResult } : {}),
      humanEscalation,
      escalationReason: [...new Set(escalationReasons)].join('\n'),
    }

    const conversationId = existingDoc
      ? String(existingDoc.id)
      : String((await payload.create({
          collection: 'chat-conversations',
          data: data as never,
          overrideAccess: true,
        })).id)

    if (existingDoc) {
      await payload.update({
        collection: 'chat-conversations',
        id: conversationId,
        data: data as never,
        overrideAccess: true,
      })
    }

    await enqueueSummarizeChat({ conversationId })
  } catch (error) {
    console.error('[advisor] Failed to save the conversation:', error)
  }
}

function buildAdvisorStateContext(input: {
  profile: AdvisorProfile | null
  locale: Locale
  selectedIntent: AdvisorIntent
  match: ReturnType<typeof recommendVerifiedSKUs> | null
  settings: AdvisorScoringSettings
  inventory: InventoryProviderResult
}) {
  const { profile, locale, selectedIntent, match, settings, inventory } = input
  if (!profile) {
    return [
      'VISITOR ENGINEERING PROFILE:',
      'No structured profile is available yet.',
      'Guided intent selected by the visitor: ' + selectedIntent,
      'Start the relevant branch and ask one question at a time.',
    ].join('\n')
  }

  const assessment = assessEngineeringReadiness(profile)
  const nextQuestion = getNextAdvisorQuestion(profile, locale)
  return [
    'VISITOR ENGINEERING PROFILE (structured extraction; unknown values are not assumptions):',
    JSON.stringify(profile),
    '',
    'ENGINEERING READINESS:',
    JSON.stringify(assessment),
    '',
    'NEXT REQUIRED CONVERSATION STEP (ask only this one question; do not jump ahead):',
    nextQuestion || 'No required question remains. Follow the confirmed requirement and verified-SKU match policy.',
    '',
    'RECOMMENDATION SETTINGS (approved by the sales manager in the admin panel):',
    JSON.stringify({
      automaticRecommendationEnabled: settings.automaticRecommendationEnabled,
      technicalFitThreshold: settings.technicalFitThreshold,
      technicalFitWeights: settings.technicalFitWeights,
      overallWeights: settings.overallWeights,
      showProvisionalTiers: settings.showProvisionalTiers,
    }),
    '',
    'DETERMINISTIC VERIFIED-SKU MATCH:',
    match ? JSON.stringify(match) : 'Not run: requirements have not been confirmed or mandatory engineering information is missing.',
    '',
    'LIVE PROVIDERS:',
    JSON.stringify({
      inventory: inventory.configured
        ? 'configured; use only the supplied snapshots'
        : inventory.reason,
      price: 'not configured; do not quote prices',
      reservations: 'not connected; do not claim inventory holds',
    }),
  ].join('\n')
}

function sanitizeMessages(value: unknown): ChatMessage[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > 40) return null

  const messages: ChatMessage[] = []
  for (const raw of value) {
    if (!raw || typeof raw !== 'object') return null
    const item = raw as Record<string, unknown>
    if ((item.role !== 'user' && item.role !== 'assistant') || typeof item.content !== 'string') {
      return null
    }
    const content = item.content.trim()
    if (!content || content.length > 6000) return null
    messages.push({ role: item.role, content })
  }

  if (messages[messages.length - 1]?.role !== 'user') return null
  const trimmed = messages.slice(-24)
  while (trimmed.length && trimmed[0].role !== 'user') trimmed.shift()
  return trimmed.length ? trimmed : null
}

function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(fallback), ms)
    promise
      .then((value) => {
        clearTimeout(timer)
        resolve(value)
      })
      .catch(() => {
        clearTimeout(timer)
        resolve(fallback)
      })
  })
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>
  try {
    body = (await req.json()) as Record<string, unknown>
  } catch {
    return new Response('Invalid JSON body', { status: 400 })
  }

  const sessionId = typeof body.sessionId === 'string' ? body.sessionId.trim() : ''
  if (!/^[a-zA-Z0-9_-]{8,120}$/.test(sessionId)) {
    return new Response('Invalid conversation session', { status: 400 })
  }

  const locale: Locale = routing.locales.includes(body.locale as Locale)
    ? (body.locale as Locale)
    : routing.defaultLocale
  const requestedIntent: AdvisorIntent =
    typeof body.intent === 'string' && allowedIntents.has(body.intent as AdvisorIntent)
      ? (body.intent as AdvisorIntent)
      : 'unknown'
  const limit = consumeAdvisorRateLimit({
    key: 'chat:' + getAdvisorRequestKey(req, sessionId),
    limit: 24,
    windowMs: 60_000,
  })
  if (!limit.allowed) {
    return Response.json(
      { error: 'Too many chat requests. Please pause and try again.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } },
    )
  }

  const messages = sanitizeMessages(body.messages)
  if (!messages) return new Response('Invalid chat messages', { status: 400 })

  const existing = await findConversation(sessionId)
  const aiAvailable = isAnthropicConfigured() && Date.now() >= aiCooldownUntil

  // Extract a structured profile after the conversation has enough context.
  // Extraction is a separate tool call so technical facts are not guessed from
  // free-form text or hidden inside the assistant's prose response. It runs in
  // parallel with catalog/settings loading and never blocks the reply for more
  // than 9 seconds; failures fall back to the stored profile.
  const extractionPromise =
    messages.length >= 3 && aiAvailable
      ? withTimeout(extractAdvisorProfile(messages, locale).catch(() => null), 9000, null)
      : Promise.resolve(null)

  const [extractedProfile, catalog, advisorSettings, chatSettings] = await Promise.all([
    extractionPromise,
    getVerifiedAdvisorCatalog(locale),
    getAdvisorSettings(),
    loadChatSettings(),
  ])

  const extractedOrStored = extractedProfile ?? existing?.advisorProfile ?? null
  const profile: AdvisorProfile | null = extractedOrStored
    ? {
        ...extractedOrStored,
        intent: extractedOrStored.intent === 'unknown' ? requestedIntent : extractedOrStored.intent,
      }
    : null
  const inventoryResult = await fetchInventorySnapshots(catalog.map((sku) => sku.sku))
  const inventory: Record<string, InventorySnapshot> = inventoryResult.configured
    ? Object.fromEntries(inventoryResult.snapshots.map((snapshot) => [snapshot.sku, snapshot]))
    : {}

  const engineering = profile ? assessEngineeringReadiness(profile) : null
  const advisorMatch =
    profile && profile.confirmedByCustomer && engineering?.readyForTechnicalMatch
      ? recommendVerifiedSKUs({ profile, skus: catalog, inventory, settings: advisorSettings })
      : null
  const stateContext = buildAdvisorStateContext({
    profile,
    locale,
    selectedIntent: requestedIntent,
    match: advisorMatch,
    settings: advisorSettings,
    inventory: inventoryResult,
  })
  const catalogContext = formatVerifiedCatalogForAI(catalog)

  const system = [
    SUPPORT_SYSTEM_PROMPT,
    '',
    'ADMIN-MANAGED COMPANY INFORMATION (written by TBM admin, authoritative; use it to introduce TBM and its products):',
    chatSettings.companyInfo || 'No extra company notes configured.',
    '',
    'ADMIN-MANAGED CHAT INSTRUCTIONS (follow these strictly):',
    chatSettings.chatInstructions || 'Guide the visitor simply and encourage them to call TBM support.',
    '',
    'VERIFIED PRIVATE TBM SKU CATALOG (admin-managed records only):',
    catalogContext,
    '',
    stateContext,
  ].join('\n')

  const buildHeaders = (mode: 'ai' | 'fallback') => ({
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-cache, no-store, no-transform',
    'X-Content-Type-Options': 'nosniff',
    'X-TBM-Advisor-Mode': mode,
    ...(advisorMatch?.candidates.length
      ? {
          'X-TBM-Advisor-Candidates': encodeURIComponent(
            JSON.stringify(
              advisorMatch.candidates.map(({ commercialPriority: _priority, ...candidate }) => candidate),
            ),
          ),
          'X-TBM-Advisor-Needs-Engineer': String(advisorMatch.requiresEngineer),
          'X-TBM-Advisor-Qualified': String(advisorMatch.technicalQualified),
          'X-TBM-Advisor-Threshold': String(advisorMatch.threshold),
          'X-TBM-Advisor-Confidence': String(advisorMatch.candidates[0]?.confidencePercent ?? ''),
        }
      : {
          'X-TBM-Advisor-Qualified': 'false',
          'X-TBM-Advisor-Threshold': String(advisorSettings.technicalFitThreshold),
        }),
  })

  const fullFallback = () =>
    buildFallbackReply({ locale, intent: requestedIntent, messages, profile })
  const continuationFallback = () =>
    buildFallbackReply({
      locale,
      intent: requestedIntent,
      messages,
      profile,
      continuation: true,
    })

  const fallbackResponse = () => {
    const fallbackText = fullFallback()
    void logConversation(
      sessionId,
      locale,
      [...messages, { role: 'assistant', content: fallbackText }],
      profile,
    )
    return new Response(fallbackText, { headers: buildHeaders('fallback') })
  }

  if (!aiAvailable) {
    return fallbackResponse()
  }

  let stream
  try {
    stream = getAnthropicClient().messages.stream(
      {
        model: CHAT_MODEL,
        max_tokens: 1400,
        system,
        messages: messages.map((message) => ({
          role: message.role,
          content: message.content,
        })),
      },
      { timeout: 20_000, maxRetries: 0 },
    )
  } catch (error) {
    console.error('[advisor] Could not start assistant response; using local fallback:', error)
    aiCooldownUntil = Date.now() + AI_FAILURE_COOLDOWN_MS
    return fallbackResponse()
  }

  // Wait for the provider to accept the stream before committing to an AI-mode
  // response. Authentication, quota and network errors surface here, allowing
  // the route to return the quick guide with the correct mode header instead of
  // breaking an already-opened stream.
  const connected = await new Promise<boolean>((resolve) => {
    let settled = false
    const finish = (value: boolean) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve(value)
    }
    const timer = setTimeout(() => {
      try {
        stream.abort()
      } catch {
        // Ignore abort errors.
      }
      finish(false)
    }, 8_000)
    stream.on('error', (error) => {
      console.error('[advisor] AI provider unavailable; using local fallback:', error)
      finish(false)
    })
    stream.on('abort', () => finish(false))
    stream.on('connect', () => finish(true))
  })

  if (!connected) {
    aiCooldownUntil = Date.now() + AI_FAILURE_COOLDOWN_MS
    return fallbackResponse()
  }

  const encoder = new TextEncoder()
  let fullText = ''
  let closed = false

  const readable = new ReadableStream({
    start(controller) {
      const closeSafely = () => {
        try {
          controller.close()
        } catch {
          // The client may already have closed the stream.
        }
      }
      const sendFallback = () => {
        if (closed) return
        closed = true
        aiCooldownUntil = Date.now() + AI_FAILURE_COOLDOWN_MS
        const partial = fullText.trim()
        const continuation = partial ? `\n\n${continuationFallback()}` : ''
        const finalText = partial ? partial + continuation : fullFallback()
        fullText = finalText
        try {
          controller.enqueue(encoder.encode(partial ? continuation : finalText))
        } catch {
          // The client may already have closed the stream.
        }
        closeSafely()
        void logConversation(
          sessionId,
          locale,
          [...messages, { role: 'assistant', content: finalText }],
          profile,
        )
      }

      stream.on('text', (text) => {
        if (closed) return
        fullText += text
        try {
          controller.enqueue(encoder.encode(text))
        } catch {
          closed = true
        }
      })
      stream.on('end', () => {
        if (closed) return
        if (!fullText.trim()) {
          sendFallback()
          return
        }
        closed = true
        aiCooldownUntil = 0
        closeSafely()
        void logConversation(
          sessionId,
          locale,
          [...messages, { role: 'assistant', content: fullText }],
          profile,
        )
      })
      stream.on('error', (error) => {
        console.error('[advisor] AI stream failed; using local fallback:', error)
        sendFallback()
      })
      stream.on('abort', () => {
        // Client cancelled; close quietly and avoid unhandled SDK rejections.
        if (!closed) {
          closed = true
          closeSafely()
        }
      })
    },
    cancel() {
      closed = true
      try {
        stream.abort()
      } catch {
        // Ignore abort failures from an already finished stream.
      }
    },
  })

  return new Response(readable, { headers: buildHeaders('ai') })
}

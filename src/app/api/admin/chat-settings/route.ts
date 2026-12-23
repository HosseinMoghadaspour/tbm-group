import type { NextRequest } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

import {
  clearAiProviderCache,
  getConfiguredAiProviders,
  getEnvAiProviderPreference,
  parseAiProviderPreference,
  resolveAiSelection,
  type AiProviderPreference,
} from '@/lib/ai/provider'

export const runtime = 'nodejs'

type ChatSettingsDoc = {
  aiProvider?: AiProviderPreference | null
  approvedFacts?: string | null
  defaultReferenceNotes?: string | null
}

async function readSettings() {
  const payload = await getPayload({ config })
  try {
    const global = (await payload.findGlobal({
      slug: 'content-ai-settings',
      depth: 0,
      overrideAccess: true,
    })) as unknown as ChatSettingsDoc
    return {
      companyInfo: global?.approvedFacts || '',
      chatInstructions: global?.defaultReferenceNotes || '',
      aiProvider: parseAiProviderPreference(global?.aiProvider) ?? ('auto' as const),
    }
  } catch {
    return { companyInfo: '', chatInstructions: '', aiProvider: 'auto' as const }
  }
}

export async function GET(req: NextRequest) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: req.headers })
  if (!user) return Response.json({ error: 'Authentication required.' }, { status: 401 })
  const settings = await readSettings()
  const selection = await resolveAiSelection('chat')
  const configured = getConfiguredAiProviders()
  return Response.json(
    {
      ...settings,
      aiConfigured: Boolean(selection),
      activeProvider: selection?.provider ?? null,
      activeModel: selection?.model ?? null,
      configuredProviders: configured,
      defaultPreference: getEnvAiProviderPreference(),
    },
    { headers: { 'Cache-Control': 'private, no-store' } },
  )
}

export async function POST(req: NextRequest) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: req.headers })
  if (!user) return Response.json({ error: 'Authentication required.' }, { status: 401 })

  let body: Record<string, unknown>
  try {
    body = (await req.json()) as Record<string, unknown>
  } catch {
    return Response.json({ error: 'درخواست نامعتبر است.' }, { status: 400 })
  }

  const companyInfo = typeof body.companyInfo === 'string' ? body.companyInfo.trim().slice(0, 12000) : ''
  const chatInstructions =
    typeof body.chatInstructions === 'string' ? body.chatInstructions.trim().slice(0, 12000) : ''
  const requestedProvider =
    body.aiProvider === undefined ? null : parseAiProviderPreference(body.aiProvider)
  if (body.aiProvider !== undefined && !requestedProvider) {
    return Response.json({ error: 'سرویس هوش مصنوعی انتخاب‌شده معتبر نیست.' }, { status: 400 })
  }

  try {
    const current = await readSettings()
    await payload.updateGlobal({
      slug: 'content-ai-settings',
      depth: 0,
      overrideAccess: true,
      data: {
        aiProvider: requestedProvider ?? current.aiProvider,
        approvedFacts: companyInfo,
        defaultReferenceNotes: chatInstructions,
      } as never,
    })
    clearAiProviderCache()
    return Response.json({ ok: true })
  } catch (error) {
    console.error('[chat-settings] save failed:', error)
    return Response.json({ error: 'ذخیره اطلاعات ممکن نشد.' }, { status: 500 })
  }
}

import type { NextRequest } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

import {
  clearAiProviderCache,
  getConfiguredAiProviders,
  resolveAiSelection,
} from '@/lib/ai/provider'
import { encryptSecret, getStoredAiCredentials, isRealAiKey } from '@/lib/ai/credentials'

export const runtime = 'nodejs'

type ChatSettingsDoc = {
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
    }
  } catch {
    return { companyInfo: '', chatInstructions: '' }
  }
}

export async function GET(req: NextRequest) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: req.headers })
  if (!user) return Response.json({ error: 'Authentication required.' }, { status: 401 })
  const [settings, selection, configured, stored] = await Promise.all([
    readSettings(),
    resolveAiSelection('chat'),
    getConfiguredAiProviders(),
    getStoredAiCredentials(),
  ])
  return Response.json(
    {
      ...settings,
      aiConfigured: Boolean(selection),
      activeProvider: selection ? 'openai' : null,
      activeModel: selection?.model ?? null,
      openaiConfigured: configured.openai,
      openaiStored: stored.storedOpenaiKey,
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

  const readApiKey = (value: unknown): { value?: string; error?: string } => {
    if (value === undefined || value === null) return {}
    if (typeof value !== 'string') return { error: 'کلید API معتبر نیست.' }
    const key = value.trim()
    if (!key) return {}
    if (key.length < 8 || key.length > 500 || /\s/.test(key) || !isRealAiKey(key)) {
      return { error: 'کلید API معتبر نیست. کلید را بدون فاصله و به‌صورت کامل وارد کنید.' }
    }
    return { value: key }
  }

  const openaiKey = readApiKey(body.openaiApiKey)
  if (openaiKey.error) {
    return Response.json({ error: openaiKey.error }, { status: 400 })
  }

  try {
    const data: Record<string, unknown> = {
      // Keep legacy provider metadata aligned with the OpenAI-only setup and
      // remove any previously stored Claude key.
      aiProvider: 'openai',
      anthropicApiKey: null,
      approvedFacts: companyInfo,
      defaultReferenceNotes: chatInstructions,
    }
    if (body.clearOpenaiApiKey === true) {
      data.openaiApiKey = null
    } else if (openaiKey.value) {
      data.openaiApiKey = encryptSecret(openaiKey.value)
    }

    await payload.updateGlobal({
      slug: 'content-ai-settings',
      depth: 0,
      overrideAccess: true,
      data: data as never,
    })
    clearAiProviderCache()
    return Response.json({ ok: true })
  } catch (error) {
    console.error('[chat-settings] save failed:', error)
    return Response.json({ error: 'ذخیره اطلاعات ممکن نشد.' }, { status: 500 })
  }
}

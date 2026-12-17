import type { NextRequest } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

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
  const settings = await readSettings()
  return Response.json(settings, { headers: { 'Cache-Control': 'private, no-store' } })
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

  try {
    await payload.updateGlobal({
      slug: 'content-ai-settings',
      depth: 0,
      overrideAccess: true,
      data: {
        approvedFacts: companyInfo,
        defaultReferenceNotes: chatInstructions,
      } as never,
    })
    return Response.json({ ok: true })
  } catch (error) {
    console.error('[chat-settings] save failed:', error)
    return Response.json({ error: 'ذخیره اطلاعات ممکن نشد.' }, { status: 500 })
  }
}

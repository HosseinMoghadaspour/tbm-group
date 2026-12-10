import type { NextRequest } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

import { AiNotConfiguredError, generateSection } from '@/lib/ai/generate'
import { AiValidationError } from '@/lib/ai/targets'

export const runtime = 'nodejs'
export const maxDuration = 120

export async function POST(req: NextRequest) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: req.headers })
  if (!user) return Response.json({ error: 'Authentication required.' }, { status: 401 })

  let body: Record<string, unknown>
  try {
    body = (await req.json()) as Record<string, unknown>
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const target = typeof body.target === 'string' ? body.target : ''
  const targetId =
    typeof body.targetId === 'string' || typeof body.targetId === 'number'
      ? String(body.targetId)
      : ''
  const locale = typeof body.locale === 'string' ? body.locale : 'fa'
  const instructions = typeof body.instructions === 'string' ? body.instructions : ''

  try {
    const result = await generateSection({
      target,
      targetId,
      locale,
      instructions,
      userId: user.id,
    })
    return Response.json({
      generationId: result.id,
      values: result.values,
      model: result.model,
    })
  } catch (error) {
    if (error instanceof AiNotConfiguredError) {
      return Response.json({ error: error.message }, { status: 503 })
    }
    if (error instanceof AiValidationError) {
      return Response.json({ error: error.message }, { status: 400 })
    }
    console.error('[ai] Generation failed:', error)
    return Response.json(
      { error: error instanceof Error ? error.message.slice(0, 300) : 'AI generation failed.' },
      { status: 502 },
    )
  }
}

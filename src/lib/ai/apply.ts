import type { Payload, PayloadRequest } from 'payload'

import { AI_TARGETS, AiValidationError, isAiTargetKey, validateGeneratedFields } from './targets'

export class AiApplyError extends Error {}

export type AiApplyMode = 'draft' | 'publish'

/**
 * Applies a stored AI generation to its target. It never publishes a draft
 * automatically: the caller chooses draft or publish, and scheduled applies go
 * through the admin-approved queue.
 */
export async function applyAiGeneration(input: {
  payload: Payload
  generationId: string | number
  mode: AiApplyMode
  req?: PayloadRequest
}): Promise<{ applied: true; target: string }> {
  const { payload, mode } = input

  const generation = await payload.findByID({
    collection: 'ai-generations',
    id: input.generationId,
    depth: 0,
    overrideAccess: true,
    ...(input.req ? { req: input.req } : {}),
  })

  if (!generation) throw new AiApplyError('AI generation not found.')
  if (generation.status === 'applied') throw new AiApplyError('This generation was already applied.')
  if (!isAiTargetKey(generation.target)) throw new AiApplyError('The target section is not supported.')

  const spec = AI_TARGETS[generation.target]
  if (mode === 'draft' && !spec.versioned) {
    throw new AiApplyError('This section does not support draft-only updates. Publish or schedule it instead.')
  }

  const source = (generation.generated || {}) as Record<string, unknown>
  let data: Record<string, unknown>
  try {
    data = validateGeneratedFields(spec, source).data
  } catch (error) {
    throw new AiApplyError(
      error instanceof AiValidationError ? error.message : 'The stored generation is not valid.',
    )
  }

  if (!Object.keys(data).length) throw new AiApplyError('The generation does not contain usable fields.')

  if (spec.kind === 'collection') {
    if (!generation.targetId) throw new AiApplyError('The target document id is missing.')
    await payload.update({
      collection: spec.slug as never,
      id: generation.targetId,
      locale: generation.locale as never,
      data: {
        ...data,
        ...(spec.versioned ? { _status: mode === 'draft' ? 'draft' : 'published' } : {}),
      } as never,
      overrideAccess: true,
      ...(input.req ? { req: input.req } : {}),
    })
  } else {
    await payload.updateGlobal({
      slug: spec.slug as never,
      locale: generation.locale as never,
      data: data as never,
      overrideAccess: true,
      ...(input.req ? { req: input.req } : {}),
    })
  }

  await payload.update({
    collection: 'ai-generations',
    id: generation.id,
    data: { status: 'applied', appliedAt: new Date().toISOString() } as never,
    overrideAccess: true,
    ...(input.req ? { req: input.req } : {}),
  })

  return { applied: true, target: generation.target }
}

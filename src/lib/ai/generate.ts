import { getPayload, type Payload } from 'payload'
import config from '@payload-config'

import { generateText, resolveAiSelection } from '@/lib/ai/provider'
import {
  AI_TARGETS,
  AiValidationError,
  getByPath,
  isAiTargetKey,
  validateGeneratedFields,
  type AiTargetKey,
} from './targets'

export class AiNotConfiguredError extends Error {}

const localeName = (locale: string) =>
  locale === 'en' ? 'English' : locale === 'ar' ? 'Arabic' : 'Persian (Farsi)'

const describeField = (field: (typeof AI_TARGETS)[AiTargetKey]['fields'][number]): string => {
  if (field.kind === 'text') {
    return `- "${field.path}": string (max ${field.maxLength} characters)`
  }
  if (field.kind === 'textArray') {
    return `- "${field.path}": array of 1-${field.maxItems} strings (each max ${field.maxLength} characters)`
  }
  if (field.kind === 'objectArray') {
    const keys = field.fields
      .map((sub) => `"${sub.name}" (max ${sub.maxLength} characters)`)
      .join(', ')
    return `- "${field.path}": array of 1-${field.maxItems} objects with keys ${keys}`
  }
  return `- "${field.path}": array of 1-${field.maxSections} section objects shaped {"heading":"optional string","paragraphs":["paragraph","paragraph"]} (each paragraph max 900 characters)`
}

const SYSTEM_PROMPT = `You are the editorial AI for TBM Industrial Group (tbmgroup.ir), an Iranian manufacturer of power electronics, voltage stabilizers, UPS/backup power, AVR and industrial electrical equipment.

Non-negotiable rules:
- Never invent product models, SKUs, stock levels, prices, delivery times, certifications, awards, project references or engineering measurements.
- Do not claim a product exists in a specific capacity unless the supplied context states it.
- Keep technical statements general and safe; refer detailed engineering questions to TBM specialists.
- Write natural, specific, professional copy with no keyword stuffing and no emojis.
- Match the requested language exactly and keep titles within the requested character limits.
- Return ONLY a JSON object whose keys are exactly the requested paths. Respect the requested type (string, array of strings, array of objects, or rich-text blocks). No markdown, no commentary.`

const parseJson = (value: string): unknown => {
  const cleaned = value
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```$/, '')
    .trim()
  const start = cleaned.indexOf('{')
  const end = cleaned.lastIndexOf('}')
  if (start === -1 || end === -1 || end <= start) {
    throw new AiValidationError('The AI response did not contain a JSON object.')
  }
  try {
    return JSON.parse(cleaned.slice(start, end + 1))
  } catch {
    throw new AiValidationError('The AI response was not valid JSON.')
  }
}

const loadContext = async (
  payload: Payload,
  target: AiTargetKey,
  targetId: string | undefined,
  locale: string,
): Promise<Record<string, unknown>> => {
  const spec = AI_TARGETS[target]
  try {
    const doc =
      spec.kind === 'collection'
        ? targetId
          ? await payload.findByID({
              collection: spec.slug as never,
              id: targetId,
              locale: locale as never,
              depth: 0,
              overrideAccess: true,
            })
          : null
        : await payload.findGlobal({
            slug: spec.slug as never,
            locale: locale as never,
            depth: 0,
            overrideAccess: true,
          })

    if (!doc) return {}
    const context: Record<string, unknown> = {}
    for (const path of spec.contextPaths) {
      const value = getByPath(doc, path)
      if (typeof value === 'string' || typeof value === 'number') context[path] = value
    }
    return context
  } catch {
    return {}
  }
}

export type GeneratedSection = {
  id: string | number
  target: AiTargetKey
  locale: string
  values: Record<string, unknown>
  model: string
}

export async function generateSection(input: {
  target: unknown
  targetId?: string
  locale: string
  instructions?: string
  userId?: string | number
}): Promise<GeneratedSection> {
  if (!isAiTargetKey(input.target)) {
    throw new AiValidationError('Unknown section for AI generation.')
  }

  const selection = await resolveAiSelection('content')
  if (!selection) {
    throw new AiNotConfiguredError(
      'No AI provider is configured. Add a key in Admin → Chat & AI or set ANTHROPIC_API_KEY / OPENAI_API_KEY in the server environment.',
    )
  }

  const targetKey = input.target
  const spec = AI_TARGETS[targetKey]
  const locale = ['fa', 'en', 'ar'].includes(input.locale) ? input.locale : 'fa'
  const payload = await getPayload({ config })

  const context = await loadContext(payload, targetKey, input.targetId, locale)
  const fieldList = spec.fields.map(describeField).join('\n')

  const userPrompt = `Section: ${spec.label.en}
Language: ${localeName(locale)}
Return a JSON object with exactly these keys:
${fieldList}

Existing content and identifiers (use as factual context, do not contradict):
${JSON.stringify(context, null, 2)}

${input.instructions?.trim() ? `Editorial instructions from the admin:\n${input.instructions.trim()}` : 'Write clear, useful copy consistent with the existing content.'}

If a field needs facts that are not present, stay general rather than inventing them.`

  const { text, model } = await generateText({
    system: SYSTEM_PROMPT,
    prompt: userPrompt,
    maxTokens: 4096,
    task: 'content',
  })

  const validated = validateGeneratedFields(spec, parseJson(text))
  const targetLabel =
    typeof context.title === 'string'
      ? context.title
      : typeof context['content.title'] === 'string'
        ? context['content.title']
        : spec.label.en

  const generation = await payload.create({
    collection: 'ai-generations',
    overrideAccess: true,
    data: {
      target: targetKey,
      targetId: input.targetId || '',
      targetLabel: String(targetLabel).slice(0, 200),
      locale,
      instructions: input.instructions?.slice(0, 1000) || '',
      generated: validated.values,
      status: 'pending',
      model,
    } as never,
  })

  return {
    id: generation.id,
    target: targetKey,
    locale,
    values: validated.values,
    model,
  }
}

import { anthropic, CHAT_MODEL } from '@/lib/anthropic'
import type { AdvisorProfile, AdvisorLocale } from './types'
import { assessEngineeringReadiness, calculateApparentPowerVA } from './engineering'

type ConversationMessage = { role: 'user' | 'assistant'; content: string }

const tool = {
  name: 'save_advisor_profile',
  description: 'Extract only facts explicitly provided or clearly confirmed by the visitor. Use null or unknown values for anything not stated. Do not infer electrical specifications.',
  input_schema: {
    type: 'object',
    additionalProperties: false,
    properties: {
      intent: {
        type: 'string',
        enum: ['product_selection', 'power_problem', 'compare_products', 'check_stock_delivery', 'industrial_project', 'price_quote', 'proforma_invoice', 'after_sales', 'human_expert', 'unknown'],
      },
      productCategory: {
        type: ['string', 'null'],
        enum: ['stabilizer', 'ups', 'protector', 'generator', 'solar', 'variac', 'diesel_project', 'other', null],
      },
      application: { type: ['string', 'null'] },
      customerType: { type: ['string', 'null'] },
      company: { type: ['string', 'null'] },
      city: { type: ['string', 'null'] },
      phase: { type: 'string', enum: ['single', 'three', 'unknown'] },
      loads: {
        type: 'array',
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            name: { type: ['string', 'null'] },
            quantity: { type: ['number', 'null'] },
            wattsEach: { type: ['number', 'null'] },
            powerFactor: { type: ['number', 'null'] },
            isMotor: { type: ['boolean', 'null'] },
            simultaneous: { type: ['boolean', 'null'] },
            notes: { type: ['string', 'null'] },
          },
          required: ['name', 'quantity', 'wattsEach', 'powerFactor', 'isMotor', 'simultaneous', 'notes'],
        },
      },
      totalLoadW: { type: ['number', 'null'] },
      totalLoadVA: { type: ['number', 'null'] },
      breakerAmps: { type: ['number', 'null'] },
      minInputVoltage: { type: ['number', 'null'] },
      maxInputVoltage: { type: ['number', 'null'] },
      requiredRuntimeMinutes: { type: ['number', 'null'] },
      batteryCount: { type: ['number', 'null'] },
      batteryVoltage: { type: ['number', 'null'] },
      batteryAh: { type: ['number', 'null'] },
      dcBusVoltage: { type: ['number', 'null'] },
      inverterEfficiency: { type: ['number', 'null'] },
      usableDepthOfDischarge: { type: ['number', 'null'] },
      measuredLoadVoltage: { type: ['number', 'null'] },
      measuredLoadCurrentAmps: { type: ['number', 'null'] },
      budget: { type: ['string', 'null'] },
      purchaseTimeframe: {
        type: 'string',
        enum: ['today', 'this_week', 'this_month', 'one_to_three_months', 'researching', 'unknown'],
      },
      urgency: { type: 'string', enum: ['normal', 'important', 'urgent', 'sos'] },
      installationLocation: { type: ['string', 'null'] },
      hasMotorLoads: { type: ['boolean', 'null'] },
      simultaneousUse: { type: ['boolean', 'null'] },
      technologyPreference: { type: ['string', 'null'] },
      modelNumbers: { type: 'array', items: { type: 'string' } },
      serialOrNameplateText: { type: ['string', 'null'] },
      confirmedByCustomer: { type: 'boolean' },
      confidence: { type: ['number', 'null'] },
      missingInformation: { type: 'array', items: { type: 'string' } },
      engineerReviewReasons: { type: 'array', items: { type: 'string' } },
      summary: { type: ['string', 'null'] },
    },
    required: [
      'intent',
      'productCategory',
      'application',
      'customerType',
      'company',
      'city',
      'phase',
      'loads',
      'totalLoadW',
      'totalLoadVA',
      'breakerAmps',
      'minInputVoltage',
      'maxInputVoltage',
      'requiredRuntimeMinutes',
      'batteryCount',
      'batteryVoltage',
      'batteryAh',
      'dcBusVoltage',
      'inverterEfficiency',
      'usableDepthOfDischarge',
      'measuredLoadVoltage',
      'measuredLoadCurrentAmps',
      'budget',
      'purchaseTimeframe',
      'urgency',
      'installationLocation',
      'hasMotorLoads',
      'simultaneousUse',
      'technologyPreference',
      'modelNumbers',
      'serialOrNameplateText',
      'confirmedByCustomer',
      'confidence',
      'missingInformation',
      'engineerReviewReasons',
      'summary',
    ],
  },
} as const

const allowedIntents = new Set([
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

const allowedCategories = new Set([
  'stabilizer',
  'ups',
  'protector',
  'generator',
  'solar',
  'variac',
  'diesel_project',
  'other',
])

const allowedTimeframes = new Set([
  'today',
  'this_week',
  'this_month',
  'one_to_three_months',
  'researching',
  'unknown',
])

const allowedUrgencies = new Set(['normal', 'important', 'urgent', 'sos'])

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}

const cleanText = (value: unknown, max = 500): string | null =>
  typeof value === 'string' && value.trim() ? value.trim().slice(0, max) : null

const nullableNumber = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null

const stringArray = (value: unknown, maxItems = 12): string[] =>
  Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string').map((item) => item.trim().slice(0, 250)).filter(Boolean).slice(0, maxItems)
    : []

function sanitizeProfile(value: unknown): AdvisorProfile {
  const record = asRecord(value)
  const loads = Array.isArray(record.loads)
    ? record.loads.slice(0, 40).map((value) => {
        const item = asRecord(value)
        return {
          name: cleanText(item.name, 120) ?? undefined,
          quantity: nullableNumber(item.quantity) ?? undefined,
          wattsEach: nullableNumber(item.wattsEach) ?? undefined,
          powerFactor: nullableNumber(item.powerFactor) ?? undefined,
          isMotor: typeof item.isMotor === 'boolean' ? item.isMotor : undefined,
          simultaneous: typeof item.simultaneous === 'boolean' ? item.simultaneous : undefined,
          notes: cleanText(item.notes, 250) ?? undefined,
        }
      })
    : []

  const phase = record.phase === 'single' || record.phase === 'three' ? record.phase : 'unknown'
  const intent = typeof record.intent === 'string' && allowedIntents.has(record.intent)
    ? record.intent as AdvisorProfile['intent']
    : 'unknown'
  const productCategory =
    typeof record.productCategory === 'string' && allowedCategories.has(record.productCategory)
      ? record.productCategory as AdvisorProfile['productCategory']
      : null
  const purchaseTimeframe =
    typeof record.purchaseTimeframe === 'string' && allowedTimeframes.has(record.purchaseTimeframe)
      ? record.purchaseTimeframe as AdvisorProfile['purchaseTimeframe']
      : 'unknown'
  const urgency =
    typeof record.urgency === 'string' && allowedUrgencies.has(record.urgency)
      ? record.urgency as AdvisorProfile['urgency']
      : 'normal'

  const profile: AdvisorProfile = {
    intent,
    productCategory,
    application: cleanText(record.application),
    customerType: cleanText(record.customerType, 100),
    company: cleanText(record.company, 160),
    city: cleanText(record.city, 120),
    phase,
    loads,
    totalLoadW: nullableNumber(record.totalLoadW),
    totalLoadVA: nullableNumber(record.totalLoadVA),
    breakerAmps: nullableNumber(record.breakerAmps),
    minInputVoltage: nullableNumber(record.minInputVoltage),
    maxInputVoltage: nullableNumber(record.maxInputVoltage),
    requiredRuntimeMinutes: nullableNumber(record.requiredRuntimeMinutes),
    batteryCount: nullableNumber(record.batteryCount),
    batteryVoltage: nullableNumber(record.batteryVoltage),
    batteryAh: nullableNumber(record.batteryAh),
    dcBusVoltage: nullableNumber(record.dcBusVoltage),
    inverterEfficiency: nullableNumber(record.inverterEfficiency),
    usableDepthOfDischarge: nullableNumber(record.usableDepthOfDischarge),
    measuredLoadVoltage: nullableNumber(record.measuredLoadVoltage),
    measuredLoadCurrentAmps: nullableNumber(record.measuredLoadCurrentAmps),
    budget: cleanText(record.budget, 160),
    purchaseTimeframe,
    urgency,
    installationLocation: cleanText(record.installationLocation, 250),
    hasMotorLoads: typeof record.hasMotorLoads === 'boolean' ? record.hasMotorLoads : undefined,
    simultaneousUse: typeof record.simultaneousUse === 'boolean' ? record.simultaneousUse : null,
    technologyPreference: cleanText(record.technologyPreference, 100),
    modelNumbers: stringArray(record.modelNumbers),
    serialOrNameplateText: cleanText(record.serialOrNameplateText, 1500),
    confirmedByCustomer: record.confirmedByCustomer === true,
    confidence: nullableNumber(record.confidence),
    missingInformation: stringArray(record.missingInformation),
    engineerReviewReasons: stringArray(record.engineerReviewReasons),
    summary: cleanText(record.summary, 1000),
  }

  if (!profile.totalLoadVA && profile.loads.length) {
    profile.totalLoadVA = calculateApparentPowerVA(profile.loads)
  }

  return profile
}

export async function extractAdvisorProfile(
  messages: ConversationMessage[],
  locale: AdvisorLocale,
): Promise<AdvisorProfile | null> {
  if (!messages.length) return null

  try {
    const transcript = messages
      .slice(-30)
      .map((message) => (message.role === 'user' ? 'Visitor: ' : 'Assistant: ') + message.content.slice(0, 5000))
      .join('\n')

    const response = await anthropic.messages.create({
      model: CHAT_MODEL,
      max_tokens: 1400,
      tools: [tool as never],
      tool_choice: { type: 'tool', name: 'save_advisor_profile' },
      messages: [
        {
          role: 'user',
          content: [
            'Extract the current visitor profile from this conversation.',
            'Only capture facts explicitly stated or explicitly confirmed by the visitor.',
            'Do not infer watts, power factor, voltage range, phase, stock, price or compatibility.',
            'Set confirmedByCustomer=true only if the visitor explicitly confirmed the assistant summary of their needs.',
            'If there are heavy motor loads, hospitals, medical equipment, data centres, large solar projects, synchronization, large generators, complex three-phase UPS, urgent safety issues, contradictory data or insufficient engineering evidence, add an engineerReviewReasons entry.',
            'The conversation language is ' + locale + '.',
            '',
            transcript,
          ].join('\n'),
        },
      ],
    })

    const extracted = response.content.find((block) => block.type === 'tool_use')
    if (!extracted || extracted.type !== 'tool_use') return null

    const profile = sanitizeProfile(extracted.input)
    const assessment = assessEngineeringReadiness(profile)

    profile.missingInformation = [...new Set([...profile.missingInformation, ...assessment.missingInformation])]
    profile.engineerReviewReasons = [...new Set([...profile.engineerReviewReasons, ...assessment.escalationReasons])]

    return profile
  } catch (error) {
    console.error('[advisor] Profile extraction failed:', error)
    return null
  }
}

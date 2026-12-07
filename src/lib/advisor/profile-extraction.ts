import { getAnthropicClient, CHAT_MODEL } from '@/lib/anthropic'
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
      problemSymptom: { type: ['string', 'null'] },
      projectData: {
        type: ['object', 'null'],
        additionalProperties: false,
        properties: {
          projectType: { type: ['string', 'null'] },
          objective: { type: ['string', 'null'] },
          monthlyConsumptionKWh: { type: ['number', 'null'] },
          dailyConsumptionKWh: { type: ['number', 'null'] },
          peakLoadW: { type: ['number', 'null'] },
          backupAutonomyDays: { type: ['number', 'null'] },
          siteAreaSqm: { type: ['number', 'null'] },
          roofType: { type: ['string', 'null'] },
          shading: { type: ['string', 'null'] },
          projectCapacityKW: { type: ['number', 'null'] },
          largestMotorKW: { type: ['number', 'null'] },
          startingMethod: { type: ['string', 'null'] },
          runtimeHoursPerDay: { type: ['number', 'null'] },
          portable: { type: ['boolean', 'null'] },
          electricStart: { type: ['boolean', 'null'] },
          altitudeMeters: { type: ['number', 'null'] },
          ambientTemperatureC: { type: ['number', 'null'] },
          noiseLimitDB: { type: ['number', 'null'] },
          canopy: { type: ['boolean', 'null'] },
          atsRequired: { type: ['boolean', 'null'] },
          synchronizationRequired: { type: ['boolean', 'null'] },
          fuelTankCapacityLiters: { type: ['number', 'null'] },
          exhaustNotes: { type: ['string', 'null'] },
          ventilationNotes: { type: ['string', 'null'] },
          inputVoltage: { type: ['number', 'null'] },
          outputVoltageMin: { type: ['number', 'null'] },
          outputVoltageMax: { type: ['number', 'null'] },
          currentAmps: { type: ['number', 'null'] },
          accuracyPercent: { type: ['number', 'null'] },
          duty: { type: ['string', 'null'] },
          notes: { type: ['string', 'null'] },
        },
        required: [
          'projectType', 'objective', 'monthlyConsumptionKWh', 'dailyConsumptionKWh',
          'peakLoadW', 'backupAutonomyDays', 'siteAreaSqm', 'roofType', 'shading',
          'projectCapacityKW', 'largestMotorKW', 'startingMethod', 'runtimeHoursPerDay', 'portable', 'electricStart',
          'altitudeMeters', 'ambientTemperatureC', 'noiseLimitDB', 'canopy',
          'atsRequired', 'synchronizationRequired', 'fuelTankCapacityLiters',
          'exhaustNotes', 'ventilationNotes', 'inputVoltage', 'outputVoltageMin',
          'outputVoltageMax', 'currentAmps', 'accuracyPercent', 'duty', 'notes',
        ],
      },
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
      batterySeriesCount: { type: ['number', 'null'] },
      batteryParallelStrings: { type: ['number', 'null'] },
      batteryVoltage: { type: ['number', 'null'] },
      batteryAh: { type: ['number', 'null'] },
      dcBusVoltage: { type: ['number', 'null'] },
      inverterEfficiency: { type: ['number', 'null'] },
      usableDepthOfDischarge: { type: ['number', 'null'] },
      measuredLoadVoltage: { type: ['number', 'null'] },
      measuredLoadCurrentAmps: { type: ['number', 'null'] },
      threePhaseBalancedConfirmed: { type: ['boolean', 'null'] },
      budget: { type: ['string', 'null'] },
      purchaseTimeframe: {
        type: 'string',
        enum: ['today', 'this_week', 'this_month', 'one_to_three_months', 'researching', 'unknown'],
      },
      urgency: { type: 'string', enum: ['unknown', 'normal', 'important', 'urgent', 'sos'] },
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
      'problemSymptom',
      'projectData',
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
      'batterySeriesCount',
      'batteryParallelStrings',
      'batteryVoltage',
      'batteryAh',
      'dcBusVoltage',
      'inverterEfficiency',
      'usableDepthOfDischarge',
      'measuredLoadVoltage',
      'measuredLoadCurrentAmps',
      'threePhaseBalancedConfirmed',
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

const allowedUrgencies = new Set(['unknown', 'normal', 'important', 'urgent', 'sos'])

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}

const cleanText = (value: unknown, max = 500): string | null =>
  typeof value === 'string' && value.trim() ? value.trim().slice(0, max) : null

const nullableNumber = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null

const finiteNullableNumber = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null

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
      : 'unknown'

  const profile: AdvisorProfile = {
    intent,
    productCategory,
    application: cleanText(record.application),
    problemSymptom: cleanText(record.problemSymptom, 500),
    projectData: record.projectData && typeof record.projectData === 'object'
      ? (() => {
          const project = asRecord(record.projectData)
          return {
            projectType: cleanText(project.projectType, 120),
            objective: cleanText(project.objective, 300),
            monthlyConsumptionKWh: nullableNumber(project.monthlyConsumptionKWh),
            dailyConsumptionKWh: nullableNumber(project.dailyConsumptionKWh),
            peakLoadW: nullableNumber(project.peakLoadW),
            backupAutonomyDays: nullableNumber(project.backupAutonomyDays),
            siteAreaSqm: nullableNumber(project.siteAreaSqm),
            roofType: cleanText(project.roofType, 120),
            shading: cleanText(project.shading, 200),
            projectCapacityKW: nullableNumber(project.projectCapacityKW),
            largestMotorKW: nullableNumber(project.largestMotorKW),
            startingMethod: cleanText(project.startingMethod, 160),
            runtimeHoursPerDay: nullableNumber(project.runtimeHoursPerDay),
            portable: typeof project.portable === 'boolean' ? project.portable : null,
            electricStart: typeof project.electricStart === 'boolean' ? project.electricStart : null,
            altitudeMeters: finiteNullableNumber(project.altitudeMeters),
            ambientTemperatureC: finiteNullableNumber(project.ambientTemperatureC),
            noiseLimitDB: nullableNumber(project.noiseLimitDB),
            canopy: typeof project.canopy === 'boolean' ? project.canopy : null,
            atsRequired: typeof project.atsRequired === 'boolean' ? project.atsRequired : null,
            synchronizationRequired: typeof project.synchronizationRequired === 'boolean' ? project.synchronizationRequired : null,
            fuelTankCapacityLiters: nullableNumber(project.fuelTankCapacityLiters),
            exhaustNotes: cleanText(project.exhaustNotes, 300),
            ventilationNotes: cleanText(project.ventilationNotes, 300),
            inputVoltage: nullableNumber(project.inputVoltage),
            outputVoltageMin: nullableNumber(project.outputVoltageMin),
            outputVoltageMax: nullableNumber(project.outputVoltageMax),
            currentAmps: nullableNumber(project.currentAmps),
            accuracyPercent: nullableNumber(project.accuracyPercent),
            duty: project.duty === 'continuous' || project.duty === 'intermittent' ? project.duty : null,
            notes: cleanText(project.notes, 1000),
          }
        })()
      : null,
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
    batterySeriesCount: nullableNumber(record.batterySeriesCount),
    batteryParallelStrings: nullableNumber(record.batteryParallelStrings),
    batteryVoltage: nullableNumber(record.batteryVoltage),
    batteryAh: nullableNumber(record.batteryAh),
    dcBusVoltage: nullableNumber(record.dcBusVoltage),
    inverterEfficiency: nullableNumber(record.inverterEfficiency),
    usableDepthOfDischarge: nullableNumber(record.usableDepthOfDischarge),
    measuredLoadVoltage: nullableNumber(record.measuredLoadVoltage),
    measuredLoadCurrentAmps: nullableNumber(record.measuredLoadCurrentAmps),
    threePhaseBalancedConfirmed: record.threePhaseBalancedConfirmed === true,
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
    confidence: typeof record.confidence === 'number' && Number.isFinite(record.confidence) && record.confidence >= 0 && record.confidence <= 100 ? record.confidence : null,
    missingInformation: stringArray(record.missingInformation),
    engineerReviewReasons: stringArray(record.engineerReviewReasons),
    summary: cleanText(record.summary, 1000),
  }

  if (!profile.totalLoadVA && profile.loads.length) {
    profile.totalLoadVA = calculateApparentPowerVA(profile.loads, profile.simultaneousUse)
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

    const response = await getAnthropicClient().messages.create({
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

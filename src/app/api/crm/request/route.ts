import type { NextRequest } from 'next/server'
import { getPayload } from 'payload'

import config from '@payload-config'
import { consumeAdvisorRateLimit, getAdvisorRequestKey } from '@/lib/advisor/rate-limit'
import { leadAttributionFields, sanitizeAttribution } from '@/lib/marketing/attribution-server'

export const runtime = 'nodejs'

const locales = new Set(['fa', 'en', 'ar'])
const requestTypes = new Set([
  'price_quote',
  'technical_consultation',
  'after_sales',
  'complaint',
  'other',
])
const productCategories = new Set([
  'stabilizer',
  'ups',
  'protector',
  'generator',
  'solar',
  'industrial_panel',
  'diesel_generator',
  'other',
])
const urgencies = new Set(['normal', 'important', 'urgent', 'sos'])

const asText = (value: unknown, max: number): string =>
  typeof value === 'string' ? value.trim().slice(0, max) : ''

const toLatinDigits = (value: string) =>
  value
    .replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))

const validPhone = (value: string) => {
  const normalized = toLatinDigits(value).replace(/[\s()-]/g, '')
  return /^\+?[0-9]{7,16}$/.test(normalized) ? normalized : null
}

const asStringArray = (value: unknown, maxItems = 12): string[] =>
  Array.isArray(value)
    ? value.map((item) => asText(item, 120)).filter(Boolean).slice(0, maxItems)
    : []

const persianYear = () => {
  try {
    return new Intl.DateTimeFormat('en-US-u-ca-persian', { year: 'numeric' })
      .format(new Date())
      .replace(/\D/g, '')
  } catch {
    return String(new Date().getFullYear())
  }
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>
  try {
    body = (await req.json()) as Record<string, unknown>
  } catch {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const limit = consumeAdvisorRateLimit({
    key: 'crm:' + getAdvisorRequestKey(req),
    limit: 5,
    windowMs: 60 * 60_000,
  })
  if (!limit.allowed) {
    return Response.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } },
    )
  }

  const locale = locales.has(String(body.locale)) ? String(body.locale) : 'fa'
  const name = asText(body.name, 120)
  const phone = validPhone(asText(body.phone, 40) || '')
  const email = asText(body.email, 160)
  const company = asText(body.company, 160)
  const city = asText(body.city, 120)
  const requestType = requestTypes.has(String(body.requestType))
    ? String(body.requestType)
    : ''
  const productCategory = productCategories.has(String(body.productCategory))
    ? String(body.productCategory)
    : ''
  const urgency = urgencies.has(String(body.urgency)) ? String(body.urgency) : 'normal'
  const description = asText(body.description, 2000)
  const consent = body.consent === true

  if (!name || !phone || !requestType || !productCategory || !description || !consent) {
    return Response.json(
      { error: 'Name, phone, request type, product category, description and consent are required.' },
      { status: 400 },
    )
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: 'Invalid email address.' }, { status: 400 })
  }

  const technicalProfile = {
    locale,
    requestType,
    productCategory,
    urgency,
    province: asText(body.province, 120),
    city,
    postalCode: asText(body.postalCode, 30),
    address: asText(body.address, 500),
    position: asText(body.position, 120),
    nationalId: asText(body.nationalId, 30),
    modelOrCapacity: asText(body.modelOrCapacity, 160),
    inputVoltage: asText(body.inputVoltage, 120),
    consumersCount: asText(body.consumersCount, 60),
    powerConsumption: asText(body.powerConsumption, 120),
    loadType: asText(body.loadType, 120),
    sitePowerStatus: asText(body.sitePowerStatus, 160),
    supportNeeded: asText(body.supportNeeded, 160),
    technicalNeeds: asStringArray(body.technicalNeeds),
    preferredDate: asText(body.preferredDate, 40),
    preferredTime: asText(body.preferredTime, 60),
    files: asStringArray(body.files, 6),
    audioNote: asText(body.audioNote, 1000),
    source: 'crm_request_form',
  }

  const attribution = sanitizeAttribution(body.attribution)
  if (Object.keys(attribution).length) {
    Object.assign(technicalProfile, { attribution })
  }

  const leadScore =
    urgency === 'urgent' || urgency === 'sos'
      ? 'TECHNICAL'
      : requestType === 'technical_consultation' || requestType === 'complaint'
        ? 'TECHNICAL'
        : urgency === 'important' || requestType === 'price_quote'
          ? 'HOT'
          : 'WARM'

  const followUpHours = urgency === 'sos' ? 1 : urgency === 'urgent' ? 4 : 48
  const nextFollowUpAt = new Date(Date.now() + followUpHours * 60 * 60 * 1000).toISOString()

  const message = [
    description,
    '---',
    'Request type: ' + requestType,
    'Product category: ' + productCategory,
    'Priority: ' + urgency,
    technicalProfile.modelOrCapacity ? 'Model/capacity: ' + technicalProfile.modelOrCapacity : '',
    technicalProfile.inputVoltage ? 'Input voltage: ' + technicalProfile.inputVoltage : '',
    technicalProfile.powerConsumption ? 'Power consumption: ' + technicalProfile.powerConsumption : '',
    technicalProfile.address ? 'Address: ' + technicalProfile.address : '',
    technicalProfile.audioNote ? 'Additional notes: ' + technicalProfile.audioNote : '',
  ]
    .filter(Boolean)
    .join('\n')
    .slice(0, 2500)

  try {
    const payload = await getPayload({ config })
    const lead = await payload.create({
      collection: 'leads',
      overrideAccess: true,
      data: {
        name,
        phone,
        ...(email ? { email } : {}),
        ...(company ? { company } : {}),
        ...(city ? { city } : {}),
        customerType: 'crm_request',
        requestType,
        productCategory,
        urgency,
        leadScore,
        status: 'new',
        message,
        locale,
        sourcePath: '/' + locale + '/crm',
        technicalProfile,
        contactConsentAt: new Date().toISOString(),
        nextFollowUpAt,
        conversationSessionId: 'crm-' + Date.now().toString(36),
        ...leadAttributionFields(attribution),
      } as never,
    })

    return Response.json(
      {
        accepted: true,
        leadId: String(lead.id),
        trackingCode: 'TBM-' + persianYear() + '-' + String(lead.id).padStart(5, '0'),
      },
      { status: 201 },
    )
  } catch (error) {
    console.error('[crm] Failed to create the request lead:', error)
    return Response.json(
      { error: 'The request could not be saved. Please contact TBM directly.' },
      { status: 500 },
    )
  }
}

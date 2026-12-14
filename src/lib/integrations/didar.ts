const DEFAULT_BASE = 'https://app.didar.me'
const REQUEST_TIMEOUT_MS = 20_000

export class DidarError extends Error {
  status: number

  constructor(message: string, status = 502) {
    super(message)
    this.name = 'DidarError'
    this.status = status
  }
}

export type DidarConfig = {
  apiKey: string
  baseUrl: string
  ownerId: string
  pipelineId: string
  pipelineStageId: string
  sourceId: string
  visibilityType: string
  segmentIds: string[]
}

export const didarConfig = (): DidarConfig => ({
  apiKey: process.env.DIDAR_API_KEY?.trim() || '',
  baseUrl: (process.env.DIDAR_BASE_URL?.trim() || DEFAULT_BASE).replace(/\/+$/, ''),
  ownerId: process.env.DIDAR_OWNER_ID?.trim() || '',
  pipelineId: process.env.DIDAR_PIPELINE_ID?.trim() || '',
  pipelineStageId: process.env.DIDAR_PIPELINE_STAGE_ID?.trim() || '',
  sourceId: process.env.DIDAR_SOURCE_ID?.trim() || '',
  visibilityType: process.env.DIDAR_VISIBILITY_TYPE?.trim() || 'All',
  segmentIds: (process.env.DIDAR_SEGMENT_IDS?.trim() || '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean),
})

export const didarConfigured = (): boolean => Boolean(didarConfig().apiKey)

export const didarDealConfigured = (): boolean => {
  const config = didarConfig()
  return Boolean(config.apiKey && config.pipelineId && config.pipelineStageId)
}

export type DidarLead = {
  id: string | number
  name?: string | null
  phone?: string | null
  email?: string | null
  company?: string | null
  city?: string | null
  requestType?: string | null
  productCategory?: string | null
  budget?: string | null
  purchaseTimeframe?: string | null
  urgency?: string | null
  leadScore?: string | null
  message?: string | null
  sourcePath?: string | null
  attributionSource?: string | null
  attributionMedium?: string | null
  attributionCampaign?: string | null
  landingPage?: string | null
  recommendedProduct?: string | null
  recommendedSku?: string | null
  didarContactId?: string | null
  didarDealId?: string | null
}

type DidarUser = {
  Id?: string
  UserId?: string
  DisplayName?: string
  IsOwner?: boolean
  IsDisabled?: boolean
}

export type DidarPerson = {
  Id: string
  Code?: number
  FirstName?: string
  LastName?: string
  DisplayName?: string
  MobilePhone?: string
  WorkPhone?: string
  Email?: string
  CustomerCode?: string
  CompanyId?: string
  OwnerId?: string
  BackgroundInfo?: string
  VisibilityType?: string
  IsDeleted?: boolean
  [key: string]: unknown
}

export type DidarDeal = {
  Id: string
  Title?: string
  Description?: string
  PersonId?: string
  Status?: string
  PipelineId?: string
  PipelineStageId?: string
  [key: string]: unknown
}

type DidarErrorShape = {
  Error?: unknown
  error?: unknown
  Message?: string
  message?: string
}

const errorMessage = (payload: unknown): string => {
  if (!payload || typeof payload !== 'object') return ''
  const value = payload as DidarErrorShape & Record<string, unknown>
  if (typeof value.Error === 'string') return value.Error
  if (value.Error && typeof value.Error === 'object') {
    const nested = value.Error as Record<string, unknown>
    if (typeof nested.Message === 'string') return nested.Message
    if (typeof nested.message === 'string') return nested.message
  }
  if (typeof value.error === 'string') return value.error
  if (value.error && typeof value.error === 'object') {
    const nested = value.error as Record<string, unknown>
    if (typeof nested.Message === 'string') return nested.Message
    if (typeof nested.message === 'string') return nested.message
  }
  if (typeof value.Message === 'string') return value.Message
  if (typeof value.message === 'string') return value.message
  return ''
}

/**
 * Didar expects the API key as a query parameter. Never log or return the URL
 * because it contains the key.
 */
const didarRequest = async <T>(path: string, body?: unknown): Promise<T> => {
  const { apiKey, baseUrl } = didarConfig()
  if (!apiKey) throw new DidarError('DIDAR_API_KEY is not configured.', 503)

  const url = new URL(baseUrl + path)
  url.searchParams.set('apikey', apiKey)

  let response: Response
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
  } catch {
    throw new DidarError('Didar is unreachable. Check the network and DIDAR_BASE_URL.', 502)
  }

  const payload = (await response.json().catch(() => null)) as
    (DidarErrorShape & { Response?: T }) | null

  if (!response.ok) {
    throw new DidarError(
      errorMessage(payload) || `Didar request failed with HTTP ${response.status}.`,
      response.status,
    )
  }
  if (payload?.Error || payload?.error) {
    throw new DidarError(errorMessage(payload) || 'Didar rejected the request.', 422)
  }

  return payload?.Response as T
}

let cachedOwnerId = ''

export const getDidarUsers = () => didarRequest<DidarUser[]>('/api/User/List')

export type DidarPipeline = {
  Id: string
  Title?: string
  Type?: string
  Stages?: Array<{ Id: string; Title?: string }>
}

export const getDidarPipelines = () => didarRequest<DidarPipeline[]>('/api/pipeline/list/0')

export const resolveDidarOwnerId = async (): Promise<string> => {
  const configured = didarConfig().ownerId
  if (configured) return configured
  if (cachedOwnerId) return cachedOwnerId

  const users = await getDidarUsers()
  const active = (Array.isArray(users) ? users : []).filter((user) => !user.IsDisabled)
  const owner = active.find((user) => user.IsOwner) || active[0]
  const id = String(owner?.UserId || owner?.Id || '').trim()
  if (!id) {
    throw new DidarError('No Didar owner user was found. Set DIDAR_OWNER_ID.', 503)
  }
  cachedOwnerId = id
  return id
}

const latinDigits = (value: string): string =>
  value
    .replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))

const phoneDigits = (value?: string | null): string =>
  latinDigits(String(value || '')).replace(/\D/g, '')

const dialablePhone = (value?: string | null): string => {
  let digits = phoneDigits(value)
  if (!digits) return ''
  if (digits.startsWith('0098')) digits = digits.slice(4)
  else if (digits.startsWith('98') && digits.length >= 12) digits = digits.slice(2)
  if (digits.startsWith('0')) return digits
  if (digits.length === 10) return '0' + digits
  return digits
}

const isMobilePhone = (value: string): boolean => /^09\d{9}$/.test(value)

/** Didar may store the same number in different formats; search all common ones. */
const phoneVariants = (value?: string | null): string[] => {
  const dial = dialablePhone(value)
  if (!dial) return []
  const variants = new Set([dial])
  if (dial.startsWith('0')) {
    variants.add('+98' + dial.slice(1))
    variants.add('98' + dial.slice(1))
    variants.add(dial.slice(1))
  }
  return [...variants]
}

export const didarCustomerCode = (lead: Pick<DidarLead, 'id'>): string =>
  'TBM-' + String(lead.id).trim()

const splitName = (value?: string | null): { first: string; last: string } => {
  const parts = String(value || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return { first: '', last: 'مشتری TBM' }
  if (parts.length === 1) return { first: '', last: parts[0] }
  return { first: parts[0], last: parts.slice(1).join(' ') }
}

const leadBlock = (lead: DidarLead): string => {
  const id = String(lead.id)
  const lines = [
    `[TBM-LEAD:${id}]`,
    `کد پیگیری TBM: ${didarCustomerCode(lead)}`,
    lead.name ? `نام: ${lead.name}` : '',
    lead.phone ? `تلفن: ${lead.phone}` : '',
    lead.email ? `ایمیل: ${lead.email}` : '',
    lead.company ? `شرکت: ${lead.company}` : '',
    lead.city ? `شهر: ${lead.city}` : '',
    lead.requestType ? `نوع درخواست: ${lead.requestType}` : '',
    lead.productCategory ? `دسته محصول: ${lead.productCategory}` : '',
    lead.budget ? `بودجه: ${lead.budget}` : '',
    lead.purchaseTimeframe ? `بازه خرید: ${lead.purchaseTimeframe}` : '',
    lead.urgency ? `فوریت: ${lead.urgency}` : '',
    lead.leadScore ? `امتیاز سرنخ: ${lead.leadScore}` : '',
    lead.recommendedProduct
      ? `محصول پیشنهادی: ${lead.recommendedProduct}${lead.recommendedSku ? ` (${lead.recommendedSku})` : ''}`
      : '',
    lead.attributionSource ? `منبع: ${lead.attributionSource}` : '',
    lead.attributionMedium ? `واسطه: ${lead.attributionMedium}` : '',
    lead.attributionCampaign ? `کمپین: ${lead.attributionCampaign}` : '',
    lead.sourcePath
      ? `صفحه درخواست: ${lead.sourcePath}`
      : lead.landingPage
        ? `صفحه ورود: ${lead.landingPage}`
        : '',
    lead.message ? `پیام مشتری:\n${lead.message}` : '',
    `[/TBM-LEAD:${id}]`,
  ]
  return lines.filter(Boolean).join('\n')
}

const mergeBackground = (existing: string | undefined, block: string, id: string): string => {
  const current = String(existing || '').trim()
  if (!current) return block
  const start = `[TBM-LEAD:${id}]`
  const end = `[/TBM-LEAD:${id}]`
  const escapedStart = start.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const escapedEnd = end.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const pattern = new RegExp(escapedStart + '[\\s\\S]*?' + escapedEnd)
  if (pattern.test(current)) return current.replace(pattern, block)
  return current + '\n\n' + block
}

const pickPerson = (
  list: DidarPerson[],
  matchedBy: DidarPersonMatch['matchedBy'],
): DidarPersonMatch | null => {
  const person = list.find((item) => item?.Id && !item.IsDeleted)
  return person ? { person, matchedBy, ambiguous: list.length > 1 } : null
}

export type DidarPersonMatch = {
  person: DidarPerson
  matchedBy: 'storedId' | 'customerCode' | 'mobile' | 'workPhone' | 'email'
  ambiguous?: boolean
}

const searchPersons = async (criteria: Record<string, unknown>): Promise<DidarPerson[]> => {
  const response = await didarRequest<
    { TotalCount?: number; List?: DidarPerson[] } | DidarPerson[]
  >('/api/contact/PersonSearch', {
    Criteria: {
      IsDeleted: 0,
      IsPinned: -1,
      IsVIP: -1,
      SortOrder: 1,
      Keywords: '',
      MobilePhone: '',
      WorkPhone: '',
      Email: '',
      NationalCode: '',
      ZipCode: '',
      CustomerCode: '',
      ...criteria,
    },
    From: 0,
    Limit: 10,
  })
  if (Array.isArray(response)) return response
  return Array.isArray(response?.List) ? response.List : []
}

const getPersonById = (id: string) =>
  didarRequest<DidarPerson>('/api/contact/GetContactDetail', { Id: id })

const getPersonsByPhone = (mobile: string) =>
  didarRequest<Array<{ Id?: string; PhoneNumber?: string; Code?: string }>>(
    '/api/contact/getbyphonenumber',
    { MobilePhone: mobile },
  )

/**
 * Deduplication order:
 *  1. the Didar contact id stored on the lead
 *  2. the stable TBM customer code
 *  3. exact mobile / work phone (all common formats)
 *  4. email
 * The first match is updated; a new contact is created only when nothing matches.
 */
export const findDidarPerson = async (lead: DidarLead): Promise<DidarPersonMatch | null> => {
  if (lead.didarContactId) {
    try {
      const person = await getPersonById(lead.didarContactId)
      if (person?.Id && !person.IsDeleted) {
        return { person, matchedBy: 'storedId' }
      }
    } catch {
      // Stored id is stale; fall through to the searches below.
    }
  }

  const byCode = await searchPersons({ CustomerCode: didarCustomerCode(lead) })
  const codeMatch = pickPerson(byCode, 'customerCode')
  if (codeMatch) return codeMatch

  const dial = dialablePhone(lead.phone)
  if (isMobilePhone(dial)) {
    const byPhone = await getPersonsByPhone(dial)
    const matches = Array.isArray(byPhone) ? byPhone : []
    const firstId = matches.find((item) => item?.Id)?.Id
    if (firstId) {
      const person = await getPersonById(firstId).catch(() => null)
      if (person?.Id && !person.IsDeleted) {
        return { person, matchedBy: 'mobile', ambiguous: matches.length > 1 }
      }
    }
  }

  for (const variant of phoneVariants(lead.phone)) {
    const byMobile = await searchPersons({ MobilePhone: variant })
    const mobileMatch = pickPerson(byMobile, 'mobile')
    if (mobileMatch) return mobileMatch

    const byWork = await searchPersons({ WorkPhone: variant })
    const workMatch = pickPerson(byWork, 'workPhone')
    if (workMatch) return workMatch
  }

  if (lead.email) {
    const byEmail = await searchPersons({ Email: lead.email })
    const emailMatch = pickPerson(byEmail, 'email')
    if (emailMatch) return emailMatch
  }

  return null
}

const buildPersonBody = (
  lead: DidarLead,
  existing: DidarPerson | undefined,
  fallbackOwnerId: string,
  matchedBy?: DidarPersonMatch['matchedBy'],
) => {
  const { ownerId, visibilityType, segmentIds } = didarConfig()
  const name = splitName(lead.name)
  const dial = dialablePhone(lead.phone)
  const mobile = isMobilePhone(dial) ? dial : ''
  const work = dial && !mobile ? dial : ''
  const customerCode = didarCustomerCode(lead)
  const existingCode = String(existing?.CustomerCode || '').trim()
  const contact: Record<string, unknown> = {
    Type: 'Person',
    FirstName: name.first,
    LastName: name.last,
    OwnerId: ownerId || existing?.OwnerId || fallbackOwnerId,
    VisibilityType: existing?.VisibilityType || visibilityType,
    BackgroundInfo: mergeBackground(existing?.BackgroundInfo, leadBlock(lead), String(lead.id)),
  }

  if (existing?.Id) contact.Id = existing.Id
  if (mobile) contact.MobilePhone = mobile
  else if (existing?.MobilePhone) contact.MobilePhone = existing.MobilePhone
  if (work) contact.WorkPhone = work
  else if (existing?.WorkPhone) contact.WorkPhone = existing.WorkPhone
  if (lead.email) contact.Email = lead.email
  else if (existing?.Email) contact.Email = existing.Email

  // Do not overwrite a CustomerCode that was assigned by another system. On a
  // stored-id update we do not know the old code, so leave it untouched.
  if (matchedBy !== 'storedId' && (!existingCode || existingCode.startsWith('TBM-'))) {
    contact.CustomerCode = customerCode
  }

  const companyId = String(existing?.CompanyId || '').trim()
  if (companyId && companyId !== '00000000-0000-0000-0000-000000000000') {
    contact.CompanyId = companyId
  }

  return {
    Contact: contact,
    ...(segmentIds.length && !existing ? { SegmentIds: segmentIds } : {}),
  }
}

export type DidarPersonResult = {
  person: DidarPerson
  created: boolean
  matchedBy: DidarPersonMatch['matchedBy'] | 'created'
  ambiguous: boolean
}

export const upsertDidarPerson = async (
  lead: DidarLead,
  fallbackOwnerId: string,
): Promise<DidarPersonResult> => {
  const match = await findDidarPerson(lead)
  const existing = match?.person

  try {
    const person = await didarRequest<DidarPerson>(
      '/api/contact/save',
      buildPersonBody(lead, existing, fallbackOwnerId, match?.matchedBy),
    )
    if (!person?.Id) {
      throw new DidarError('Didar did not return a contact id.', 502)
    }
    return {
      person,
      created: !existing,
      matchedBy: match?.matchedBy || 'created',
      ambiguous: Boolean(match?.ambiguous),
    }
  } catch (error) {
    // A concurrent request (or a Didar-side unique constraint) can reject the
    // create even though the contact exists now. Search again before giving up:
    // this is what guarantees that a second click never creates a duplicate.
    if (!existing) {
      const retry = await findDidarPerson(lead).catch(() => null)
      if (retry?.person?.Id) {
        const person = await didarRequest<DidarPerson>(
          '/api/contact/save',
          buildPersonBody(lead, retry.person, fallbackOwnerId, retry.matchedBy),
        )
        if (!person?.Id) {
          throw new DidarError('Didar did not return a contact id.', 502)
        }
        return {
          person,
          created: false,
          matchedBy: retry.matchedBy,
          ambiguous: Boolean(retry.ambiguous),
        }
      }
    }
    throw error
  }
}

const searchDeals = async (criteria: Record<string, unknown>): Promise<DidarDeal[]> => {
  const response = await didarRequest<{ List?: DidarDeal[] } | DidarDeal[]>('/api/deal/search_v2', {
    Criteria: { IsDeleted: false, ...criteria },
    From: 0,
    Limit: 50,
  })
  if (Array.isArray(response)) return response
  return Array.isArray(response?.List) ? response.List : []
}

const dealMarker = (lead: DidarLead): string => 'TBM-' + String(lead.id)

const dealTitle = (lead: DidarLead): string => {
  const suffix = String(lead.requestType || 'درخواست سایت').trim()
  return `${dealMarker(lead)} - ${String(lead.name || 'مشتری').trim()} - ${suffix}`
}

const budgetPrice = (value?: string | null): string | undefined => {
  const raw = latinDigits(String(value || '')).trim()
  if (!raw || !/^\d[\d,.\s]*$/.test(raw)) return undefined
  const digits = raw.replace(/\D/g, '')
  if (!digits || digits.length > 15) return undefined
  return digits
}

export type DidarDealResult =
  | { skipped: true; reason: string; dealId?: string }
  | { skipped: false; deal: DidarDeal; created: boolean }

/**
 * A deal is only created when the person has no other open deal. If an open
 * deal exists (for example one created by the Telefonchi team), the contact is
 * updated and the existing deal is linked instead of creating a duplicate.
 */
export const upsertDidarDeal = async (
  lead: DidarLead,
  personId: string,
  fallbackOwnerId: string,
): Promise<DidarDealResult> => {
  const config = didarConfig()
  if (!config.pipelineId || !config.pipelineStageId) {
    return {
      skipped: true,
      reason: 'DIDAR_PIPELINE_ID and DIDAR_PIPELINE_STAGE_ID are not configured.',
    }
  }

  const marker = dealMarker(lead)
  const existingDeals = await searchDeals({ ContactIds: [personId] })
  const marked = existingDeals.find(
    (deal) =>
      String(deal.Title || '').includes(marker) || String(deal.Description || '').includes(marker),
  )
  const openDeal = existingDeals.find((deal) => String(deal.Status || '') === 'Pending')

  if (!marked && openDeal) {
    return {
      skipped: true,
      reason: 'This person already has an open deal in Didar; no new deal was created.',
      dealId: openDeal.Id,
    }
  }

  const target = marked
  const price = target ? undefined : budgetPrice(lead.budget)
  const body = {
    Deal: {
      ...(target ? { Id: target.Id } : {}),
      Title: dealTitle(lead),
      Description: leadBlock(lead),
      PersonId: personId,
      PipelineId: config.pipelineId,
      PipelineStageId: config.pipelineStageId,
      OwnerId: config.ownerId || fallbackOwnerId,
      ...(target ? {} : { Status: 'Pending' }),
      ...(target
        ? {}
        : config.sourceId
          ? { SourceId: config.sourceId }
          : { SourceOther: 'وب‌سایت TBM' }),
      ...(target ? {} : { VisibilityType: config.visibilityType }),
      ...(price ? { Price: price } : {}),
    },
  }

  const deal = await didarRequest<DidarDeal>('/api/deal/save_v2', body)
  if (!deal?.Id) {
    throw new DidarError('Didar did not return a deal id.', 502)
  }
  return { skipped: false, deal, created: !target }
}

export type DidarSyncResult = {
  contactId: string
  contactCreated: boolean
  matchedBy: DidarPersonResult['matchedBy']
  ambiguous: boolean
  customerCode: string
  dealId?: string
  dealCreated?: boolean
  dealSkipped?: string
  warnings: string[]
  ownerId: string
}

const inFlight = new Map<string, Promise<DidarSyncResult>>()

const syncInternal = async (lead: DidarLead): Promise<DidarSyncResult> => {
  if (!didarConfigured()) {
    throw new DidarError('DIDAR_API_KEY is not configured.', 503)
  }

  const ownerId = await resolveDidarOwnerId()
  const personResult = await upsertDidarPerson(lead, ownerId)
  const warnings: string[] = []
  if (personResult.ambiguous) {
    warnings.push(
      'چند مخاطب با همین شماره/ایمیل در دیدار پیدا شد؛ اولین رکورد به‌روزرسانی شد. لطفاً موارد تکراری را دستی ادغام کنید.',
    )
  }

  let dealId: string | undefined
  let dealCreated: boolean | undefined
  let dealSkipped: string | undefined

  if (didarDealConfigured()) {
    try {
      const dealResult = await upsertDidarDeal(lead, personResult.person.Id, ownerId)
      if (dealResult.skipped) {
        dealSkipped = dealResult.reason
        dealId = dealResult.dealId
        warnings.push(dealResult.reason)
      } else {
        dealId = dealResult.deal.Id
        dealCreated = dealResult.created
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Didar deal creation failed.'
      warnings.push('مخاطب ثبت شد اما ایجاد معامله انجام نشد: ' + message)
    }
  } else {
    dealSkipped =
      'DIDAR_PIPELINE_ID/DIDAR_PIPELINE_STAGE_ID تنظیم نشده‌اند؛ فقط مخاطب ثبت/به‌روزرسانی شد.'
    warnings.push(dealSkipped)
  }

  return {
    contactId: personResult.person.Id,
    contactCreated: personResult.created,
    matchedBy: personResult.matchedBy,
    ambiguous: personResult.ambiguous,
    customerCode: didarCustomerCode(lead),
    dealId,
    dealCreated,
    dealSkipped,
    warnings,
    ownerId,
  }
}

/**
 * Serializes simultaneous syncs for the same lead inside one process. Didar's
 * unique mobile phone plus the search-before-create retry covers multi-instance
 * deployments as well.
 */
export const syncLeadToDidar = (lead: DidarLead): Promise<DidarSyncResult> => {
  const key = String(lead.id)
  const current = inFlight.get(key)
  if (current) return current

  const promise = syncInternal(lead).finally(() => {
    inFlight.delete(key)
  })
  inFlight.set(key, promise)
  return promise
}

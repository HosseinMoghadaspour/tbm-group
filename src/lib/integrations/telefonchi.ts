const DEFAULT_BASE = 'https://panel.telefonchy.com/webservice/v1'

export const telefonchiBaseUrl = () =>
  (process.env.TELEFONCHI_BASE_URL?.trim() || DEFAULT_BASE).replace(/\/+$/, '')

export const telefonchiConfig = () => ({
  token: process.env.TELEFONCHI_WEBSERVICE_TOKEN?.trim() || '',
  serviceId: process.env.TELEFONCHI_SERVICE_ID?.trim() || '',
  extension: process.env.TELEFONCHI_EXTENSION?.trim() || '',
})

export const telefonchiConfigured = (): boolean => {
  const { token, serviceId } = telefonchiConfig()
  return Boolean(token && serviceId)
}

type TelefonchiResponse<T> = {
  status?: string
  code?: number
  message?: string | null
  data?: T
  paginator?: {
    current?: number
    next?: number | null
    last?: number
    total_pages?: number
    total_items?: number
  }
}

const request = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const { token } = telefonchiConfig()
  if (!token) throw new Error('TELEFONCHI_WEBSERVICE_TOKEN is not configured.')

  const response = await fetch(telefonchiBaseUrl() + path, {
    ...init,
    headers: {
      Accept: 'application/json',
      'webservice-token': token,
      ...(init?.headers || {}),
    },
    signal: AbortSignal.timeout(20000),
  })

  const body = (await response.json().catch(() => ({}))) as TelefonchiResponse<T>
  if (!response.ok || (typeof body.code === 'number' && body.code !== 200)) {
    throw new Error(body.message || 'Telefonchi request failed with HTTP ' + response.status)
  }
  return body.data as T
}

export type TelefonchiService = {
  service_id: string
  trunks?: Array<{ number?: string; id?: string }>
  extens?: Array<{ number?: string; name?: string }>
}

export const getTelefonchiServices = () =>
  request<TelefonchiService[]>('/services', { method: 'GET' })

export type TelefonchiCall = {
  cuid?: string
  id?: string
  call_id?: string
  server_id?: string | number
  call_source?: string | { number?: string }
  call_dest?: string | { number?: string }
  type?: string
  status?: string
  trunk?: string
  trunk_id?: string
  service_id?: string
  exten?: { exten_id?: string; number?: string; name?: string } | null
  time_wait?: number | string
  time_talk?: number | string
  started_at?: string
  ended_at?: string
  jalali_started_at?: string
  jalali_ended_at?: string
  created_at?: string
  note?: string | null
  file_id?: string | null
  file_record?: string | null
  [key: string]: unknown
}

export type TelefonchiCallsPage = {
  calls?: TelefonchiCall[]
  paginator?: TelefonchiResponse<unknown>['paginator']
}

export const getTelefonchiCalls = async (input: {
  page?: number
  sort?: 'ASC' | 'DESC'
  dateFrom?: string
  dateTo?: string
}) => {
  const { serviceId } = telefonchiConfig()
  if (!serviceId) throw new Error('TELEFONCHI_SERVICE_ID is not configured.')

  const params = new URLSearchParams({
    service_id: serviceId,
    page: String(input.page || 1),
    sort: input.sort || 'DESC',
  })
  if (input.dateFrom) params.set('date_from', input.dateFrom)
  if (input.dateTo) params.set('date_to', input.dateTo)

  const response = await fetch(telefonchiBaseUrl() + '/calls?' + params.toString(), {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      'webservice-token': telefonchiConfig().token,
    },
    signal: AbortSignal.timeout(20000),
  })

  const body = (await response.json().catch(() => ({}))) as TelefonchiResponse<TelefonchiCallsPage> & {
    paginator?: TelefonchiResponse<unknown>['paginator']
  }
  if (!response.ok || (typeof body.code === 'number' && body.code !== 200)) {
    throw new Error(body.message || 'Telefonchi calls request failed with HTTP ' + response.status)
  }
  return {
    calls: body.data?.calls || [],
    paginator: body.paginator || body.data?.paginator || null,
  }
}

export type SmartCallResult = {
  status?: string
  request_id?: string
  originated_call_id?: string
  cuid?: string | null
  call_status?: string
  caller?: string
  callee?: string
  failure_reason?: string | null
}

export const requestSmartCall = async (input: { to: string; exten?: string }) => {
  const { serviceId, extension } = telefonchiConfig()
  if (!serviceId) throw new Error('TELEFONCHI_SERVICE_ID is not configured.')
  const exten = (input.exten || extension).trim()
  if (!exten) throw new Error('TELEFONCHI_EXTENSION is not configured.')
  const to = toDialablePhone(input.to)
  if (!to) throw new Error('A valid destination phone number is required.')

  const params = new URLSearchParams({
    service_id: serviceId,
    exten,
    to,
  })
  return request<SmartCallResult>('/smartcall?' + params.toString(), { method: 'GET' })
}

export const getSmartCallStatus = (requestId: string) =>
  request<SmartCallResult>('/smartcall/status/' + encodeURIComponent(requestId), { method: 'GET' })

/**
 * Optional outbound endpoint for delivering website leads to Telefonchi/its CRM
 * connector. The public Telefonchi webservice has no documented "create
 * contact" route, so the destination is configured explicitly; when it is not
 * set, lead delivery is skipped without blocking the lead itself.
 */
export const telefonchiLeadWebhookConfigured = (): boolean =>
  Boolean(process.env.TELEFONCHI_LEAD_WEBHOOK_URL?.trim())

export type TelefonchiLeadPayload = {
  id: string | number
  name?: string | null
  phone?: string | null
  email?: string | null
  company?: string | null
  city?: string | null
  locale?: string | null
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
  createdAt?: string | null
}

export type TelefonchiLeadDeliveryResult =
  | { sent: true; status: number }
  | { sent: false; reason: string }

export async function sendLeadToTelefonchi(
  lead: TelefonchiLeadPayload,
): Promise<TelefonchiLeadDeliveryResult> {
  const endpoint = process.env.TELEFONCHI_LEAD_WEBHOOK_URL?.trim()
  if (!endpoint) {
    return { sent: false, reason: 'TELEFONCHI_LEAD_WEBHOOK_URL is not configured.' }
  }

  let parsed: URL
  try {
    parsed = new URL(endpoint)
  } catch {
    return { sent: false, reason: 'TELEFONCHI_LEAD_WEBHOOK_URL is invalid.' }
  }
  if (parsed.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(parsed.hostname)) {
    return { sent: false, reason: 'TELEFONCHI_LEAD_WEBHOOK_URL must use HTTPS.' }
  }

  const token = process.env.TELEFONCHI_LEAD_WEBHOOK_TOKEN?.trim()
  try {
    const response = await fetch(parsed, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(token ? { 'webservice-token': token } : {}),
      },
      body: JSON.stringify({
        event: 'tbm.lead.created',
        occurredAt: new Date().toISOString(),
        source: 'tbmgroup.ir',
        lead: {
          id: lead.id,
          trackingCode: 'TBM-' + String(lead.id).padStart(6, '0'),
          name: lead.name || '',
          phone: lead.phone || '',
          email: lead.email || '',
          company: lead.company || '',
          city: lead.city || '',
          locale: lead.locale || 'fa',
          requestType: lead.requestType || '',
          productCategory: lead.productCategory || '',
          budget: lead.budget || '',
          purchaseTimeframe: lead.purchaseTimeframe || '',
          urgency: lead.urgency || '',
          leadScore: lead.leadScore || '',
          message: lead.message || '',
          sourcePath: lead.sourcePath || '',
          landingPage: lead.landingPage || '',
          attribution: {
            source: lead.attributionSource || '',
            medium: lead.attributionMedium || '',
            campaign: lead.attributionCampaign || '',
          },
          recommendedProduct: lead.recommendedProduct || '',
          recommendedSku: lead.recommendedSku || '',
          createdAt: lead.createdAt || '',
        },
      }),
      signal: AbortSignal.timeout(15000),
    })

    if (!response.ok) {
      return { sent: false, reason: 'Telefonchi lead webhook returned HTTP ' + response.status }
    }
    return { sent: true, status: response.status }
  } catch (error) {
    return {
      sent: false,
      reason: error instanceof Error ? error.message : 'Telefonchi lead webhook failed.',
    }
  }
}


const toLatinDigits = (value: string): string =>
  value
    .replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))

/**
 * Converts a stored lead phone into the format Telefonchi expects for
 * click-to-call (`09xxxxxxxxx` / `0xxxxxxxxxx`). Leads can be stored as
 * `+98912...`, `98912...`, `0912...` or with Persian digits, so this has to be
 * applied before the number is sent to the provider.
 */
export const toDialablePhone = (value?: string | null): string => {
  let digits = toLatinDigits(String(value || '')).replace(/\D/g, '')
  if (!digits) return ''
  if (digits.startsWith('0098')) digits = digits.slice(4)
  else if (digits.startsWith('98') && digits.length >= 12) digits = digits.slice(2)
  if (digits.startsWith('0')) return digits
  // 10 digits is the national number (mobile `912...` or landline `21...`);
  // the dialable national form needs the leading trunk zero.
  if (digits.length === 10) return '0' + digits
  return digits
}

/** Normalizes Iranian numbers to a comparable 10-digit local form. */
export const normalizePhoneKey = (value?: string | null): string => {
  const digits = String(value || '')
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/\D/g, '')
  if (digits.length < 10) return digits
  return digits.slice(-10)
}

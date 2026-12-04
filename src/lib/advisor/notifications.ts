export type LeadNotificationPayload = {
  leadId: string
  name: string
  phone: string
  locale: string
  leadScore: string
  requestType: string
  productCategory: string
  urgency: string
}

export type LeadNotificationResult =
  | { delivered: true; status: number }
  | { delivered: false; reason: string }

/**
 * Optional secure webhook for TBM-owned CRM/notification middleware.
 * A missing integration never blocks lead storage and never produces a
 * "notification sent" claim.
 */
export async function notifyTBMSalesTeam(
  payload: LeadNotificationPayload,
): Promise<LeadNotificationResult> {
  const endpoint = process.env.TBM_LEAD_NOTIFICATION_WEBHOOK_URL?.trim()
  const token = process.env.TBM_LEAD_NOTIFICATION_WEBHOOK_TOKEN

  if (!endpoint || !token) {
    return { delivered: false, reason: 'Sales notification webhook is not configured.' }
  }

  let parsed: URL
  try {
    parsed = new URL(endpoint)
  } catch {
    return { delivered: false, reason: 'Sales notification webhook URL is invalid.' }
  }

  if (parsed.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(parsed.hostname)) {
    return { delivered: false, reason: 'Sales notification webhook must use HTTPS.' }
  }

  try {
    const response = await fetch(parsed, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token,
      },
      body: JSON.stringify({
        event: 'tbm.lead.created',
        occurredAt: new Date().toISOString(),
        lead: payload,
      }),
      signal: AbortSignal.timeout(5000),
    })

    if (!response.ok) {
      return {
        delivered: false,
        reason: 'Sales notification webhook returned HTTP ' + response.status,
      }
    }

    return { delivered: true, status: response.status }
  } catch (error) {
    console.error('[advisor] Sales notification webhook failed:', error)
    return { delivered: false, reason: 'Sales notification webhook is unavailable.' }
  }
}

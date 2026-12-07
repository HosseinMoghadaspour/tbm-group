import type { Payload } from 'payload'

type FailureAlert = {
  runId?: number | string | null
  planId?: number | string | null
  message: string
}

/**
 * Optional admin alert for failed AI content runs. A missing or invalid
 * webhook never throws and never blocks the generation pipeline.
 */
export async function sendContentAutomationAlert(payload: Payload, alert: FailureAlert) {
  try {
    const settings = (await payload.findGlobal({
      slug: 'content-ai-settings',
      depth: 0,
      overrideAccess: true,
    })) as unknown as { alertWebhookUrl?: string | null }

    const endpoint = settings.alertWebhookUrl?.trim()
    if (!endpoint) return

    const parsed = new URL(endpoint)
    if (parsed.protocol !== 'https:') return

    await fetch(parsed, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event: 'tbm.content_automation.failed',
        occurredAt: new Date().toISOString(),
        runId: alert.runId ?? null,
        planId: alert.planId ?? null,
        message: alert.message.slice(0, 2000),
      }),
      signal: AbortSignal.timeout(5000),
    })
  } catch (error) {
    payload.logger.warn({
      err: error,
      msg: 'Could not send the AI content automation failure alert.',
    })
  }
}

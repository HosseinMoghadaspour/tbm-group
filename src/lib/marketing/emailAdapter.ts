import type { EmailAdapter } from 'payload'
import { sendTransactionalEmail } from './email'

const asAddressList = (value: unknown): string[] => {
  if (!value) return []
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === 'string') return item
        if (item && typeof item === 'object' && 'address' in item) {
          const address = (item as { address?: unknown }).address
          return typeof address === 'string' ? address : ''
        }
        return ''
      })
      .filter(Boolean)
  }
  return []
}

/**
 * Payload's email adapter backed by Resend. It is only registered when a
 * RESEND_API_KEY exists, so password reset and admin emails work without
 * adding an SMTP dependency.
 */
export const resendEmailAdapter: EmailAdapter = () => ({
  name: 'resend',
  defaultFromAddress: process.env.LEAD_FROM_EMAIL?.trim() || 'no-reply@tbmgroup.ir',
  defaultFromName: process.env.LEAD_FROM_NAME?.trim() || 'TBM Group',
  async sendEmail(message) {
    const result = await sendTransactionalEmail({
      to: asAddressList(message.to),
      subject: message.subject || 'TBM Group',
      html: typeof message.html === 'string' ? message.html : `<pre>${String(message.text || '')}</pre>`,
      ...(typeof message.text === 'string' ? { text: message.text } : {}),
      ...(typeof message.replyTo === 'string' ? { replyTo: message.replyTo } : {}),
    })

    if (!result.sent) throw new Error(result.reason)
    return result
  },
})

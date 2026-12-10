type EmailMessage = {
  to: string[]
  subject: string
  html: string
  text?: string
  replyTo?: string
}

export type EmailResult =
  | { sent: true; id?: string }
  | { sent: false; reason: string }

const EMAIL_TIMEOUT_MS = 8000

const escapeHtml = (value: unknown): string =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

const fromAddress = () => {
  const email = process.env.LEAD_FROM_EMAIL?.trim() || 'no-reply@tbmgroup.ir'
  const name = process.env.LEAD_FROM_NAME?.trim() || 'TBM Group'
  return `${name} <${email}>`
}

/**
 * Sends email through Resend's HTTP API. No SMTP package is required, and a
 * missing key never blocks the lead itself from being stored.
 */
export async function sendTransactionalEmail(message: EmailMessage): Promise<EmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  if (!apiKey) {
    return { sent: false, reason: 'RESEND_API_KEY is not configured.' }
  }
  if (!message.to.length) {
    return { sent: false, reason: 'No recipient address was provided.' }
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress(),
        to: message.to,
        subject: message.subject,
        html: message.html,
        ...(message.text ? { text: message.text } : {}),
        ...(message.replyTo ? { reply_to: message.replyTo } : {}),
      }),
      signal: AbortSignal.timeout(EMAIL_TIMEOUT_MS),
    })

    if (!response.ok) {
      const detail = await response.text().catch(() => '')
      return { sent: false, reason: 'Resend returned HTTP ' + response.status + ' ' + detail.slice(0, 200) }
    }

    const data = (await response.json().catch(() => ({}))) as { id?: string }
    return { sent: true, id: data.id }
  } catch (error) {
    return { sent: false, reason: error instanceof Error ? error.message : 'Email request failed.' }
  }
}

type LeadEmailData = {
  id: string | number
  name?: string | null
  phone?: string | null
  email?: string | null
  company?: string | null
  city?: string | null
  message?: string | null
  locale?: string | null
  leadScore?: string | null
  requestType?: string | null
  productCategory?: string | null
  urgency?: string | null
  sourcePath?: string | null
  recommendedSku?: string | null
  recommendedProduct?: string | null
  recommendationTier?: string | null
  attributionSource?: string | null
  attributionMedium?: string | null
  attributionCampaign?: string | null
  landingPage?: string | null
}

const adminBase = () =>
  (process.env.NEXT_PUBLIC_SERVER_URL || 'https://tbmgroup.ir').replace(/\/+$/, '')

const trackingCode = (lead: LeadEmailData) =>
  'TBM-' + String(lead.id).padStart(6, '0')

export async function sendLeadAutoReply(lead: LeadEmailData): Promise<EmailResult> {
  const email = lead.email?.trim()
  if (!email) return { sent: false, reason: 'Lead has no customer email.' }

  const locale = lead.locale === 'en' ? 'en' : lead.locale === 'ar' ? 'ar' : 'fa'
  const copy = {
    fa: {
      subject: `درخواست شما در TBM ثبت شد — ${trackingCode(lead)}`,
      title: 'درخواست شما ثبت شد',
      body: 'از تماس شما سپاسگزاریم. کارشناسان گروه صنعتی TBM درخواست شما را بررسی می‌کنند و در اولین فرصت با شما تماس می‌گیرند.',
      code: 'کد پیگیری',
      contact: 'برای پیگیری سریع‌تر می‌توانید با شماره‌های زیر تماس بگیرید:',
    },
    en: {
      subject: `Your TBM request has been received — ${trackingCode(lead)}`,
      title: 'Your request has been received',
      body: 'Thank you for contacting TBM Industrial Group. Our specialists will review your request and contact you as soon as possible.',
      code: 'Tracking code',
      contact: 'For faster follow-up, you can reach us at:',
    },
    ar: {
      subject: `تم استلام طلبك في TBM — ${trackingCode(lead)}`,
      title: 'تم استلام طلبك',
      body: 'شكراً لتواصلك مع مجموعة TBM الصناعية. سيراجع خبراؤنا طلبك ويتواصلون معك في أقرب فرصة.',
      code: 'رمز المتابعة',
      contact: 'للمتابعة الأسرع يمكنك التواصل معنا عبر:',
    },
  }[locale]

  const html = `
    <div dir="${locale === 'en' ? 'ltr' : 'rtl'}" style="font-family:Tahoma,Arial,sans-serif;background:#f5f7f8;padding:24px">
      <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e5e9ec;border-radius:12px;overflow:hidden">
        <div style="background:#071a2d;padding:18px 22px;color:#efd39d;font-size:18px;font-weight:bold">TBM Industrial Group</div>
        <div style="padding:22px;color:#243746;font-size:14px;line-height:1.9">
          <h1 style="font-size:18px;margin:0 0 12px">${copy.title}</h1>
          <p>${copy.body}</p>
          <p><strong>${copy.code}:</strong> ${escapeHtml(trackingCode(lead))}</p>
          <p>${copy.contact}</p>
          <p style="direction:ltr">+98 21 8870 0280<br/>+98 61 4232 9070<br/>info@tbmgroup.ir</p>
        </div>
        <div style="padding:12px 22px;background:#f0f3f5;color:#7b8b98;font-size:11px">${adminBase()}</div>
      </div>
    </div>`

  return sendTransactionalEmail({ to: [email], subject: copy.subject, html })
}

type NewsletterEmailData = {
  email: string
  locale?: string | null
  confirmUrl: string
  unsubscribeUrl: string
}

/**
 * Double opt-in confirmation. The subscriber is only marked active after the
 * confirmation URL is opened, so a mistyped or third-party address never gets
 * subscribed silently.
 */
export async function sendNewsletterConfirmation(
  subscriber: NewsletterEmailData,
): Promise<EmailResult> {
  const locale = subscriber.locale === 'en' ? 'en' : subscriber.locale === 'ar' ? 'ar' : 'fa'
  const copy = {
    fa: {
      subject: 'تأیید عضویت در خبرنامه TBM',
      title: 'عضویت شما را تأیید کنید',
      body: 'برای دریافت راهنماهای فنی، مقالات و اطلاع‌رسانی محصولات TBM، روی دکمه زیر بزنید. اگر شما این درخواست را نداده‌اید، این ایمیل را نادیده بگیرید.',
      button: 'تأیید عضویت',
      fallback: 'اگر دکمه کار نکرد، این لینک را در مرورگر باز کنید:',
      unsubscribe: 'انصراف از عضویت',
      expiry: 'این لینک تا ۷ روز معتبر است.',
    },
    en: {
      subject: 'Confirm your TBM newsletter subscription',
      title: 'Please confirm your subscription',
      body: 'Click the button below to receive TBM technical guides, articles and product updates. If you did not request this, simply ignore this email.',
      button: 'Confirm subscription',
      fallback: 'If the button does not work, open this link in your browser:',
      unsubscribe: 'Unsubscribe',
      expiry: 'This link is valid for 7 days.',
    },
    ar: {
      subject: 'تأكيد الاشتراك في نشرة TBM',
      title: 'يرجى تأكيد اشتراككم',
      body: 'اضغطوا على الزر أدناه لاستلام أدلة TBM الفنية والمقالات وتحديثات المنتجات. إذا لم تطلبوا ذلك، تجاهلوا هذه الرسالة.',
      button: 'تأكيد الاشتراك',
      fallback: 'إذا لم يعمل الزر، افتحوا هذا الرابط في المتصفح:',
      unsubscribe: 'إلغاء الاشتراك',
      expiry: 'هذا الرابط صالح لمدة 7 أيام.',
    },
  }[locale]

  const html = `
    <div dir="${locale === 'en' ? 'ltr' : 'rtl'}" style="font-family:Tahoma,Arial,sans-serif;background:#f5f7f8;padding:24px">
      <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e5e9ec;border-radius:12px;overflow:hidden">
        <div style="background:#071a2d;padding:18px 22px;color:#efd39d;font-size:18px;font-weight:bold">TBM Industrial Group</div>
        <div style="padding:22px;color:#243746;font-size:14px;line-height:1.9">
          <h1 style="font-size:18px;margin:0 0 12px">${copy.title}</h1>
          <p>${copy.body}</p>
          <p style="margin:20px 0">
            <a href="${escapeHtml(subscriber.confirmUrl)}" style="display:inline-block;padding:11px 18px;background:#c99d55;color:#061729;border-radius:8px;text-decoration:none;font-weight:bold">${copy.button}</a>
          </p>
          <p style="font-size:11px;color:#7b8b98">${copy.fallback}<br/><span style="word-break:break-all">${escapeHtml(subscriber.confirmUrl)}</span></p>
          <p style="font-size:11px;color:#7b8b98">${copy.expiry}</p>
        </div>
        <div style="padding:12px 22px;background:#f0f3f5;color:#7b8b98;font-size:11px">
          TBM Group — <a href="${escapeHtml(subscriber.unsubscribeUrl)}" style="color:#7b8b98">${copy.unsubscribe}</a>
        </div>
      </div>
    </div>`

  return sendTransactionalEmail({ to: [subscriber.email], subject: copy.subject, html })
}

export async function sendLeadSalesNotification(lead: LeadEmailData): Promise<EmailResult> {
  const recipients = (process.env.LEAD_NOTIFICATION_EMAIL || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
  if (!recipients.length) {
    return { sent: false, reason: 'LEAD_NOTIFICATION_EMAIL is not configured.' }
  }

  const score = lead.leadScore || 'INFORMATION'
  const subject = `[TBM ${score}] ${lead.name || 'New lead'} — ${trackingCode(lead)}`
  const rows: Array<[string, unknown]> = [
    ['Lead ID', trackingCode(lead)],
    ['Name', lead.name],
    ['Phone', lead.phone],
    ['Email', lead.email],
    ['Company', lead.company],
    ['City', lead.city],
    ['Score', score],
    ['Request type', lead.requestType],
    ['Product category', lead.productCategory],
    ['Urgency', lead.urgency],
    ['Source', lead.attributionSource],
    ['Medium', lead.attributionMedium],
    ['Campaign', lead.attributionCampaign],
    ['Landing page', lead.landingPage || lead.sourcePath],
    ['Recommended SKU', lead.recommendedSku],
    ['Recommended product', lead.recommendedProduct],
    ['Tier', lead.recommendationTier],
    ['Message', lead.message],
  ]

  const html = `
    <div dir="ltr" style="font-family:Tahoma,Arial,sans-serif;background:#f5f7f8;padding:24px">
      <div style="max-width:680px;margin:0 auto;background:#ffffff;border:1px solid #e5e9ec;border-radius:12px;overflow:hidden">
        <div style="background:#071a2d;padding:18px 22px;color:#efd39d;font-size:18px;font-weight:bold">New TBM lead — ${escapeHtml(score)}</div>
        <div style="padding:22px;color:#243746;font-size:13px;line-height:1.8">
          <table style="width:100%;border-collapse:collapse">
            ${rows
              .filter(([, value]) => value !== undefined && value !== null && String(value).trim() !== '')
              .map(
                ([label, value]) =>
                  `<tr><td style="padding:7px 0;border-bottom:1px solid #eef1f3;color:#7b8b98;width:160px">${escapeHtml(label)}</td><td style="padding:7px 0;border-bottom:1px solid #eef1f3">${escapeHtml(value)}</td></tr>`,
              )
              .join('')}
          </table>
          <p style="margin-top:18px">
            <a href="${adminBase()}/admin/collections/leads/${encodeURIComponent(String(lead.id))}" style="display:inline-block;padding:10px 16px;background:#c99d55;color:#061729;border-radius:7px;text-decoration:none;font-weight:bold">Open in CRM</a>
          </p>
        </div>
      </div>
    </div>`

  return sendTransactionalEmail({
    to: recipients,
    subject,
    html,
    replyTo: lead.email || undefined,
  })
}

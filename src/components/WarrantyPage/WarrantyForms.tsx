'use client'

import { useRef, useState, type FormEvent } from 'react'
import { CheckCircle2, Mail, Send } from 'lucide-react'

import { warrantyContent } from '@/data/warranty-content'
import type { Locale } from '@/i18n/routing'
import { getAttribution } from '@/lib/marketing/attribution'
import { trackEvent } from '@/lib/marketing/analytics'

import styles from './warranty.module.css'

const currentPersianYear = () => {
  try {
    return new Intl.DateTimeFormat('en-US-u-ca-persian', { year: 'numeric' })
      .format(new Date())
      .replace(/\D/g, '')
  } catch {
    return '1405'
  }
}

const newSessionId = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return 'warranty-' + crypto.randomUUID()
  }
  return 'warranty-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

export function WarrantyRequestForm({ locale }: { locale: Locale }) {
  const f = (warrantyContent[locale] ?? warrantyContent.fa).form
  const sessionRef = useRef(newSessionId())
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const [tracking, setTracking] = useState('')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status === 'sending') return
    setStatus('sending')

    const form = new FormData(event.currentTarget)
    const name = String(form.get('name') || '').trim()
    const phone = String(form.get('phone') || '').trim()
    const subject = String(form.get('subject') || '').trim()
    const requestType = String(form.get('requestType') || '').trim()
    const description = String(form.get('description') || '').trim()

    const message = [
      subject ? 'Subject: ' + subject : '',
      requestType ? 'Request type: ' + requestType : '',
      description,
    ]
      .filter(Boolean)
      .join('\n')
      .slice(0, 2500)

    try {
      const response = await fetch('/api/advisor/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          message,
          sessionId: sessionRef.current,
          locale,
          intent: 'after_sales',
          consent: true,
          attribution: getAttribution(),
        }),
      })
      const data = (await response.json()) as { leadId?: string; error?: string }
      if (!response.ok || !data.leadId) throw new Error(data.error || 'Request failed')

      trackEvent('generate_lead', { form: 'warranty_request', source_path: '/' + locale + '/warranty' })
      setTracking('TBM-' + currentPersianYear() + '-' + String(data.leadId).padStart(5, '0'))
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div className={styles.formSuccess}>
        <CheckCircle2 size={30} />
        <strong>{f.successTitle}</strong>
        <p>{f.trackingCode}:</p>
        <bdi className={styles.trackingCode}>{tracking}</bdi>
        <p>{f.successNote}</p>
      </div>
    )
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} dir={locale === 'en' ? 'ltr' : 'rtl'}>
      <label>
        <span>{f.name}</span>
        <input name="name" required maxLength={120} placeholder={f.name} />
      </label>
      <label>
        <span>{f.phone}</span>
        <input name="phone" required type="tel" dir="ltr" maxLength={40} placeholder={f.phone} />
      </label>
      <label>
        <span>{f.subject}</span>
        <input name="subject" required maxLength={160} placeholder={f.subject} />
      </label>
      <label>
        <span>{f.requestType}</span>
        <select name="requestType" required defaultValue="">
          <option value="" disabled>
            {f.requestTypePlaceholder}
          </option>
          {f.requestTypes.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </label>
      <label>
        <span>{f.description}</span>
        <textarea name="description" required rows={4} maxLength={1800} placeholder={f.description} />
      </label>

      <div className={styles.fileField}>
        <span>{f.file}</span>
        <span className={styles.fileBox}>
          <Mail size={18} />
          <span>{f.fileHint}</span>
        </span>
        <a className={styles.fileLink} href="mailto:info@tbmgroup.ir?subject=TBM%20Warranty%20Request" dir="ltr">
          info@tbmgroup.ir
        </a>
      </div>

      <label className={styles.consent}>
        <input type="checkbox" required />
        <span>{f.consent}</span>
      </label>

      <button className={styles.submitButton} type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? f.submitting : f.submit}
        <Send size={15} />
      </button>
      {status === 'error' && <p className={styles.formError}>{f.error}</p>}
    </form>
  )
}

export function WarrantyTrackingForm({ locale }: { locale: Locale }) {
  const f = (warrantyContent[locale] ?? warrantyContent.fa).form
  const [status, setStatus] = useState<'idle' | 'checked'>('idle')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setStatus('checked')
  }

  return (
    <form className={styles.trackingForm} onSubmit={handleSubmit} dir={locale === 'en' ? 'ltr' : 'rtl'}>
      <label>
        <span>{f.trackingCode}</span>
        <input name="code" required placeholder={'TBM-' + currentPersianYear() + '-12345'} dir="ltr" />
      </label>
      <label>
        <span>{f.trackingPhone}</span>
        <input name="phone" required type="tel" placeholder="09xxxxxxxxx" dir="ltr" />
      </label>
      <p className={styles.formNote}>
        {locale === 'en'
          ? 'Request follow-up steps:'
          : locale === 'ar'
            ? 'مراحل متابعة الطلب:'
            : 'مراحل رسیدگی به درخواست:'}
      </p>
      <div className={styles.statusList}>
        <span><i className={styles.dotBlue} />{f.statuses[0]}</span>
        <span><i className={styles.dotBlue} />{f.statuses[1]}</span>
        <span><i className={styles.dotGreen} />{f.statuses[2]}</span>
      </div>
      <button className={styles.submitButton} type="submit">{f.trackingButton}</button>
      {status === 'checked' && <p className={styles.formNote}>{f.trackingNote}</p>}
    </form>
  )
}

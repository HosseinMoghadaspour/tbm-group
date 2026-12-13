'use client'

import { useEffect, useState } from 'react'
import { PhoneCall, Sparkles } from 'lucide-react'
import { useDocumentInfo, useTranslation } from '@payloadcms/ui'

type Locale = 'fa' | 'en' | 'ar'
type Config = { telefonchi?: boolean }

const copy = {
  fa: {
    title: 'تماس تلفنچی',
    call: 'تماس با تلفنچی',
    calling: 'در حال درخواست تماس…',
    notConfigured: 'تنظیم نشده',
    callQueued: 'درخواست تماس ثبت شد؛ ابتدا داخلی شما زنگ می‌خورد.',
    lastCall: 'آخرین تماس',
    noPhone: 'شماره تماس ثبت نشده است.',
    error: 'درخواست انجام نشد.',
  },
  en: {
    title: 'Telefonchi call',
    call: 'Call with Telefonchi',
    calling: 'Requesting call…',
    notConfigured: 'Not configured',
    callQueued: 'Call request queued. Your extension rings first.',
    lastCall: 'Last call',
    noPhone: 'This lead has no phone number.',
    error: 'Request failed.',
  },
  ar: {
    title: 'اتصال تلفنچي',
    call: 'اتصال عبر تلفنچي',
    calling: 'جارٍ طلب الاتصال…',
    notConfigured: 'غير مهيأ',
    callQueued: 'تم تسجيل طلب الاتصال؛ سيرن هاتفك الداخلي أولاً.',
    lastCall: 'آخر مكالمة',
    noPhone: 'لا يوجد رقم هاتف لهذا العميل.',
    error: 'تعذر تنفيذ الطلب.',
  },
} as const

export function LeadIntegrations() {
  const info = useDocumentInfo()
  const { i18n } = useTranslation()
  const locale = ((i18n.language || 'fa').split('-')[0] || 'fa') as Locale
  const t = copy[locale] ?? copy.fa

  const [config, setConfig] = useState<Config | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)

  const data = (info.data || {}) as Record<string, unknown>
  const phone = typeof data.phone === 'string' ? data.phone : ''
  const id = info.id

  useEffect(() => {
    let cancelled = false
    void fetch('/api/marketing/config', { credentials: 'same-origin', cache: 'no-store' })
      .then(async (response) => (response.ok ? ((await response.json()) as Config) : null))
      .then((value) => {
        if (!cancelled) setConfig(value)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  if (!id) return null

  const run = async () => {
    setBusy(true)
    setMessage(null)
    try {
      const response = await fetch('/api/telefonchi/call', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ leadId: id }),
      })
      const result = (await response.json().catch(() => ({}))) as { error?: string }
      if (!response.ok) throw new Error(result.error || t.error)
      setMessage({ kind: 'ok', text: t.callQueued })
    } catch (error) {
      setMessage({ kind: 'error', text: error instanceof Error ? error.message : t.error })
    } finally {
      setBusy(false)
    }
  }

  const lastCallStatus = typeof data.telefonchiLastCallStatus === 'string' ? data.telefonchiLastCallStatus : ''

  return (
    <div className="tbm-lead-integrations">
      <div className="tbm-lead-integrations__head">
        <Sparkles size={14} />
        <strong>{t.title}</strong>
        <span className={config?.telefonchi ? 'is-on' : 'is-off'}>
          Telefonchi {config?.telefonchi ? '✓' : t.notConfigured}
        </span>
      </div>

      <div className="tbm-lead-integrations__actions">
        <button
          type="button"
          disabled={busy || !phone || config?.telefonchi === false}
          onClick={() => void run()}
          title={!phone ? t.noPhone : undefined}
        >
          <PhoneCall size={14} />
          {busy ? t.calling : t.call}
        </button>
        {lastCallStatus ? <small>{t.lastCall}: {lastCallStatus}</small> : null}
      </div>

      {message ? (
        <p className={message.kind === 'ok' ? 'is-ok' : 'is-error'}>{message.text}</p>
      ) : null}
    </div>
  )
}

'use client'

import { useEffect, useState } from 'react'
import { Contact, RefreshCw } from 'lucide-react'
import { useDocumentInfo, useTranslation } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'

type Locale = 'fa' | 'en' | 'ar'
type Config = { didar?: boolean; didarDeals?: boolean }

const copy = {
  fa: {
    title: 'ثبت در دیدار (مسیر پشتیبان)',
    connected: 'دیدار متصل است',
    notConfigured: 'DIDAR_API_KEY تنظیم نشده',
    button: 'ثبت / به‌روزرسانی در دیدار',
    busy: 'در حال ثبت در دیدار…',
    openDidar: 'باز کردن دیدار ↗',
    note: 'اگر تلفنچی نتوانست سرنخ را در دیدار ثبت کند از این دکمه استفاده کنید. قبل از ایجاد، رکورد بر اساس کد TBM، شماره و ایمیل جستجو می‌شود تا رکورد تکراری ساخته نشود.',
    dealsOff: 'ایجاد معامله تنظیم نشده؛ فقط مخاطب ثبت/به‌روزرسانی می‌شود.',
    last: 'آخرین ثبت',
    contact: 'مخاطب دیدار',
    deal: 'معامله دیدار',
    contactCreated: 'مخاطب جدید در دیدار ساخته شد.',
    contactUpdated: 'مخاطب موجود در دیدار به‌روزرسانی شد.',
    dealCreated: 'معامله جدید ساخته شد.',
    dealLinked: 'معامله موجود به این سرنخ وصل شد.',
    dealSkipped: 'معامله جدیدی ساخته نشد.',
    ambiguous: 'چند مخاطب مشابه پیدا شد؛ لطفاً موارد تکراری را در دیدار دستی ادغام کنید.',
    error: 'ثبت در دیدار انجام نشد.',
    noId: 'ابتدا سرنخ را ذخیره کنید.',
    matchedBy: 'نحوهٔ تطبیق',
    byStored: 'شناسه ذخیره‌شده',
    byCode: 'کد TBM',
    byMobile: 'موبایل',
    byWork: 'تلفن محل کار',
    byEmail: 'ایمیل',
    byCreated: 'رکورد جدید',
    status: {
      not_synced: 'ثبت نشده',
      synced: 'ثبت شد',
      partial: 'ثبت با هشدار',
      failed: 'خطا',
    },
  },
  en: {
    title: 'Register in Didar (manual fallback)',
    connected: 'Didar connected',
    notConfigured: 'DIDAR_API_KEY is not set',
    button: 'Register / update in Didar',
    busy: 'Registering in Didar…',
    openDidar: 'Open Didar ↗',
    note: 'Use this when Telefonchi could not register the lead in Didar. Didar is searched by TBM code, phone and email before writing, so no duplicate record is created.',
    dealsOff: 'Deal creation is not configured; only the contact is created/updated.',
    last: 'Last sync',
    contact: 'Didar contact',
    deal: 'Didar deal',
    contactCreated: 'A new Didar contact was created.',
    contactUpdated: 'The existing Didar contact was updated.',
    dealCreated: 'A new deal was created.',
    dealLinked: 'An existing deal was linked to this lead.',
    dealSkipped: 'No new deal was created.',
    ambiguous: 'Several similar contacts were found; please merge duplicates in Didar manually.',
    error: 'Didar sync failed.',
    noId: 'Save the lead first.',
    matchedBy: 'Matched by',
    byStored: 'Stored id',
    byCode: 'TBM code',
    byMobile: 'Mobile',
    byWork: 'Work phone',
    byEmail: 'Email',
    byCreated: 'New record',
    status: {
      not_synced: 'Not synced',
      synced: 'Synced',
      partial: 'Synced with warnings',
      failed: 'Failed',
    },
  },
  ar: {
    title: 'التسجيل في دیدار (مسار احتياطي)',
    connected: 'دیدار متصل',
    notConfigured: 'DIDAR_API_KEY غير مهيأ',
    button: 'التسجيل / التحديث في دیدار',
    busy: 'جارٍ التسجيل في دیدار…',
    openDidar: 'فتح دیدار ↗',
    note: 'استخدم هذا الزر إذا لم يتمكن تلفنچي من تسجيل العميل في دیدار. يتم البحث في دیدار بالرمز TBM والهاتف والبريد قبل الكتابة، لذلك لا يُنشأ سجل مكرر.',
    dealsOff: 'إنشاء الصفقات غير مهيأ؛ يتم تسجيل جهة الاتصال فقط.',
    last: 'آخر مزامنة',
    contact: 'جهة الاتصال في دیدار',
    deal: 'الصفقة في دیدار',
    contactCreated: 'تم إنشاء جهة اتصال جديدة في دیدار.',
    contactUpdated: 'تم تحديث جهة الاتصال الموجودة في دیدار.',
    dealCreated: 'تم إنشاء صفقة جديدة.',
    dealLinked: 'تم ربط صفقة موجودة بهذا العميل.',
    dealSkipped: 'لم يتم إنشاء صفقة جديدة.',
    ambiguous: 'تم العثور على عدة جهات اتصال مشابهة؛ يرجى دمج المكرر يدوياً في دیدار.',
    error: 'تعذر التسجيل في دیدار.',
    noId: 'احفظ العميل أولاً.',
    matchedBy: 'طريقة التطابق',
    byStored: 'المعرف المحفوظ',
    byCode: 'رمز TBM',
    byMobile: 'الجوال',
    byWork: 'هاتف العمل',
    byEmail: 'البريد',
    byCreated: 'سجل جديد',
    status: {
      not_synced: 'لم تتم المزامنة',
      synced: 'تمت المزامنة',
      partial: 'تمت مع تحذيرات',
      failed: 'فشل',
    },
  },
} as const

type SyncResult = {
  ok?: boolean
  error?: string
  contactId?: string
  contactCreated?: boolean
  matchedBy?: string
  ambiguous?: boolean
  dealId?: string
  dealCreated?: boolean
  dealSkipped?: string
  warnings?: string[]
}

export function DidarSyncPanel() {
  const info = useDocumentInfo()
  const { i18n } = useTranslation()
  const router = useRouter()
  const locale = ((i18n.language || 'fa').split('-')[0] || 'fa') as Locale
  const t = copy[locale] ?? copy.fa

  const [config, setConfig] = useState<Config | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)

  const data = (info.data || {}) as Record<string, unknown>
  const id = info.id
  const didarContactId = typeof data.didarContactId === 'string' ? data.didarContactId : ''
  const didarDealId = typeof data.didarDealId === 'string' ? data.didarDealId : ''
  const didarSyncStatus = typeof data.didarSyncStatus === 'string' ? data.didarSyncStatus : ''
  const didarLastError = typeof data.didarLastError === 'string' ? data.didarLastError : ''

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

  if (!id) {
    return <p className="tbm-didar-panel is-muted">{t.noId}</p>
  }

  const matchedLabel = (value?: string) => {
    switch (value) {
      case 'storedId':
        return t.byStored
      case 'customerCode':
        return t.byCode
      case 'mobile':
        return t.byMobile
      case 'workPhone':
        return t.byWork
      case 'email':
        return t.byEmail
      default:
        return t.byCreated
    }
  }

  const run = async () => {
    setBusy(true)
    setMessage(null)
    try {
      const response = await fetch('/api/didar/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ leadId: id }),
      })
      const result = (await response.json().catch(() => ({}))) as SyncResult
      if (!response.ok || !result.ok) throw new Error(result.error || t.error)

      const parts: string[] = [result.contactCreated ? t.contactCreated : t.contactUpdated]
      if (result.dealCreated) parts.push(t.dealCreated)
      else if (result.dealId) parts.push(t.dealLinked)
      else parts.push(t.dealSkipped)
      parts.push(`${t.matchedBy}: ${matchedLabel(result.matchedBy)}`)
      if (result.ambiguous) parts.push(t.ambiguous)
      if (result.warnings?.length) parts.push(result.warnings.join('\n'))

      setMessage({ kind: result.warnings?.length ? 'error' : 'ok', text: parts.join('\n') })
      router.refresh()
    } catch (error) {
      setMessage({ kind: 'error', text: error instanceof Error ? error.message : t.error })
    } finally {
      setBusy(false)
    }
  }

  const statusLabel =
    didarSyncStatus && didarSyncStatus in t.status
      ? t.status[didarSyncStatus as keyof typeof t.status]
      : ''

  return (
    <div className="tbm-didar-panel">
      <div className="tbm-didar-panel__head">
        <Contact size={14} />
        <strong>{t.title}</strong>
        <span className={config?.didar ? 'is-on' : 'is-off'}>
          {config?.didar ? t.connected : t.notConfigured}
        </span>
      </div>

      <p className="tbm-didar-panel__note">{t.note}</p>
      {config && config.didarDeals === false ? (
        <p className="tbm-didar-panel__muted">{t.dealsOff}</p>
      ) : null}

      <div className="tbm-didar-panel__actions">
        <button type="button" disabled={busy || config?.didar === false} onClick={() => void run()}>
          <RefreshCw size={14} />
          {busy ? t.busy : t.button}
        </button>
        {statusLabel ? (
          <small>
            {t.last}: {statusLabel}
          </small>
        ) : null}
        <a
          className="tbm-didar-panel__external"
          href="https://app.didar.me"
          target="_blank"
          rel="noopener noreferrer"
        >
          {t.openDidar}
        </a>
      </div>

      {didarContactId || didarDealId ? (
        <div className="tbm-didar-panel__ids">
          {didarContactId ? (
            <span>
              {t.contact}: <code>{didarContactId}</code>
            </span>
          ) : null}
          {didarDealId ? (
            <span>
              {t.deal}: <code>{didarDealId}</code>
            </span>
          ) : null}
        </div>
      ) : null}

      {didarLastError ? <p className="is-error">{didarLastError}</p> : null}
      {message ? (
        <p
          className={message.kind === 'ok' ? 'is-ok' : 'is-error'}
          style={{ whiteSpace: 'pre-line' }}
        >
          {message.text}
        </p>
      ) : null}
    </div>
  )
}

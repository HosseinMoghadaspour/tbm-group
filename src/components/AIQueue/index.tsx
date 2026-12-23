'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  RotateCw,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react'
import { useTranslation } from '@payloadcms/ui'

import { AI_TARGETS, isAiTargetKey } from '@/lib/ai/targets'

type Locale = 'fa' | 'en' | 'ar'

type Generation = {
  id: string | number
  target?: string | null
  targetId?: string | null
  targetLabel?: string | null
  locale?: string | null
  status?: string | null
  instructions?: string | null
  generated?: Record<string, string> | null
  scheduledAt?: string | null
  appliedAt?: string | null
  error?: string | null
  createdAt?: string | null
}

type Config = {
  ai?: boolean
  aiProvider?: 'anthropic' | 'openai' | null
  aiProviders?: { anthropic?: boolean; openai?: boolean }
  aiModel?: string
}

const copy = {
  fa: {
    eyebrow: 'TBM GROUP / AI QUEUE',
    title: 'صف محتوای هوش مصنوعی',
    subtitle: 'پیش‌نویس‌های AI را بازبینی کنید و فقط در زمانی که می‌خواهید منتشر کنید.',
    addHint: 'برای تولید، وارد ویرایش هر بخش شوید و دکمهٔ «تولید با هوش مصنوعی» را بزنید.',
    refresh: 'به‌روزرسانی',
    notConfigured: 'هیچ کلید هوش مصنوعی (Anthropic یا OpenAI) تنظیم نشده است؛ تولید محتوا غیرفعال است.',
    configuredModel: 'مدل',
    missing: 'تنظیم نشده',
    empty: 'هنوز پیش‌نویس AI ساخته نشده است.',
    loading: 'در حال دریافت صف…',
    unavailable: 'دریافت صف ممکن نشد.',
    applyDraft: 'اعمال به‌عنوان پیش‌نویس',
    publishNow: 'انتشار فوری',
    schedule: 'زمان‌بندی انتشار',
    discard: 'رد کردن',
    viewDoc: 'مشاهده سند',
    preview: 'مشاهده محتوا',
    instructionsLabel: 'دستور ادمین',
    statusPending: 'در انتظار بازبینی',
    statusScheduled: 'زمان‌بندی شده',
    statusApplied: 'اعمال شده',
    statusFailed: 'ناموفق',
    statusDiscarded: 'رد شده',
    scheduledFor: 'زمان انتشار',
    noDate: 'زمان را انتخاب کنید',
    working: 'در حال انجام…',
    done: 'انجام شد',
    error: 'خطا',
    scheduleError: 'زمان باید حداقل یک دقیقه بعد باشد.',
    note: 'هیچ محتوایی بدون اقدام ادمین اعمال یا منتشر نمی‌شود. «انتشار فوری» همین حالا، و «زمان‌بندی» در زمان انتخابی اعمال می‌شود.',
  },
  en: {
    eyebrow: 'TBM GROUP / AI QUEUE',
    title: 'AI content queue',
    subtitle: 'Review AI drafts and publish them only when you choose.',
    addHint: 'To generate, open any section editor and click “Generate with AI”.',
    refresh: 'Refresh',
    notConfigured: 'No AI key (Anthropic or OpenAI) is configured; generation is disabled.',
    configuredModel: 'Model',
    missing: 'Not configured',
    empty: 'No AI drafts yet.',
    loading: 'Loading queue…',
    unavailable: 'Could not load the queue.',
    applyDraft: 'Apply as draft',
    publishNow: 'Publish now',
    schedule: 'Schedule publish',
    discard: 'Discard',
    viewDoc: 'Open document',
    preview: 'Preview content',
    instructionsLabel: 'Admin instructions',
    statusPending: 'Pending review',
    statusScheduled: 'Scheduled',
    statusApplied: 'Applied',
    statusFailed: 'Failed',
    statusDiscarded: 'Discarded',
    scheduledFor: 'Publish at',
    noDate: 'Choose a date and time',
    working: 'Working…',
    done: 'Done',
    error: 'Error',
    scheduleError: 'The time must be at least one minute in the future.',
    note: 'Nothing is applied or published without an admin action. “Publish now” applies immediately; “Schedule” applies at the chosen time.',
  },
  ar: {
    eyebrow: 'TBM GROUP / AI QUEUE',
    title: 'صف محتوى الذكاء الاصطناعي',
    subtitle: 'راجعوا مسودات AI وانشروها فقط في الوقت الذي تختارونه.',
    addHint: 'للتوليد، افتحوا محرر أي قسم واضغطوا «توليد بالذكاء الاصطناعي».',
    refresh: 'تحديث',
    notConfigured: 'لا يوجد مفتاح ذكاء اصطناعي (Anthropic أو OpenAI) مهيأ؛ التوليد معطل.',
    configuredModel: 'النموذج',
    missing: 'غير مهيأ',
    empty: 'لا توجد مسودات AI بعد.',
    loading: 'جارٍ تحميل الصف…',
    unavailable: 'تعذر تحميل الصف.',
    applyDraft: 'تطبيق كمسودة',
    publishNow: 'نشر فوري',
    schedule: 'جدولة النشر',
    discard: 'رفض',
    viewDoc: 'عرض المستند',
    preview: 'معاينة المحتوى',
    instructionsLabel: 'تعليمات المدير',
    statusPending: 'بانتظار المراجعة',
    statusScheduled: 'مجدول',
    statusApplied: 'تم التطبيق',
    statusFailed: 'فشل',
    statusDiscarded: 'مرفوض',
    scheduledFor: 'وقت النشر',
    noDate: 'اختاروا الوقت',
    working: 'جارٍ التنفيذ…',
    done: 'تم',
    error: 'خطأ',
    scheduleError: 'يجب أن يكون الوقت بعد دقيقة على الأقل.',
    note: 'لا يُطبّق أو يُنشر أي محتوى دون إجراء المدير. «نشر فوري» يطبّق الآن، و«جدولة» تطبّق في الوقت المختار.',
  },
} as const

const pad = (value: number) => String(value).padStart(2, '0')

const defaultSchedule = () => {
  const date = new Date(Date.now() + 60 * 60 * 1000)
  return (
    date.getFullYear() +
    '-' +
    pad(date.getMonth() + 1) +
    '-' +
    pad(date.getDate()) +
    'T' +
    pad(date.getHours()) +
    ':' +
    pad(date.getMinutes())
  )
}

const statusLabel = (status: string | null | undefined, t: Record<string, string>) => {
  switch (status) {
    case 'scheduled':
      return t.statusScheduled
    case 'applied':
      return t.statusApplied
    case 'failed':
      return t.statusFailed
    case 'discarded':
      return t.statusDiscarded
    default:
      return t.statusPending
  }
}

export default function AIQueue() {
  const { i18n } = useTranslation()
  const locale = ((i18n.language || 'fa').split('-')[0] || 'fa') as Locale
  const t = copy[locale] ?? copy.fa
  const rtl = locale !== 'en'

  const [generations, setGenerations] = useState<Generation[]>([])
  const [config, setConfig] = useState<Config | null>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [dates, setDates] = useState<Record<string, string>>({})
  const [messages, setMessages] = useState<Record<string, { kind: 'ok' | 'error'; text: string }>>({})

  const load = useCallback(async () => {
    setState('loading')
    try {
      const [listResponse, configResponse] = await Promise.all([
        fetch('/api/ai-generations?limit=80&depth=0&sort=-createdAt', {
          credentials: 'same-origin',
          cache: 'no-store',
        }),
        fetch('/api/marketing/config', { credentials: 'same-origin', cache: 'no-store' }),
      ])
      if (!listResponse.ok) throw new Error('list')
      const data = (await listResponse.json()) as { docs?: Generation[] }
      setGenerations(Array.isArray(data.docs) ? data.docs : [])
      if (configResponse.ok) setConfig((await configResponse.json()) as Config)
      setState('ready')
    } catch {
      setState('error')
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load()
  }, [load])

  const mark = (id: string, message: { kind: 'ok' | 'error'; text: string }) =>
    setMessages((current) => ({ ...current, [id]: message }))

  const run = async (
    generation: Generation,
    mode: 'draft' | 'publish' | 'schedule',
    scheduledAt?: string,
  ) => {
    const key = String(generation.id)
    setBusyId(key)
    try {
      const response = await fetch('/api/ai/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ id: generation.id, mode, scheduledAt }),
      })
      const payload = (await response.json().catch(() => ({}))) as { error?: string }
      if (!response.ok) throw new Error(payload.error || t.error)
      mark(key, { kind: 'ok', text: t.done })
      await load()
    } catch (error) {
      mark(key, { kind: 'error', text: error instanceof Error ? error.message : t.error })
    } finally {
      setBusyId(null)
    }
  }

  const discard = async (generation: Generation) => {
    const key = String(generation.id)
    setBusyId(key)
    try {
      const response = await fetch('/api/ai-generations/' + generation.id, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ status: 'discarded' }),
      })
      if (!response.ok) throw new Error(t.error)
      mark(key, { kind: 'ok', text: t.done })
      await load()
    } catch (error) {
      mark(key, { kind: 'error', text: error instanceof Error ? error.message : t.error })
    } finally {
      setBusyId(null)
    }
  }

  const modelLabel = useMemo(() => {
    if (!config?.aiModel) return '—'
    const providerLabel =
      config.aiProvider === 'openai'
        ? 'ChatGPT (OpenAI)'
        : config.aiProvider === 'anthropic'
          ? 'Claude (Anthropic)'
          : ''
    return providerLabel ? providerLabel + ' · ' + config.aiModel : config.aiModel
  }, [config])

  return (
    <main className="tbm-ai-queue" dir={rtl ? 'rtl' : 'ltr'}>
      <header className="tbm-marketing-tools__hero">
        <p className="tbm-admin-dashboard__eyebrow">{t.eyebrow}</p>
        <h1>{t.title}</h1>
        <p>{t.subtitle}</p>
        <div className="tbm-video-studio__actions">
          <button type="button" onClick={() => void load()}>
            <RotateCw size={14} />{t.refresh}
          </button>
        </div>
      </header>

      <section className="tbm-marketing-tools__panel">
        <div className="tbm-status-grid">
          <div className={config?.aiProviders?.anthropic ? 'tbm-status is-on' : 'tbm-status'}>
            {config?.aiProviders?.anthropic ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
            <span>Claude (Anthropic)</span>
            <b>{config?.aiProviders?.anthropic ? '✓' : t.missing}</b>
          </div>
          <div className={config?.aiProviders?.openai ? 'tbm-status is-on' : 'tbm-status'}>
            {config?.aiProviders?.openai ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
            <span>ChatGPT (OpenAI)</span>
            <b>{config?.aiProviders?.openai ? '✓' : t.missing}</b>
          </div>
          <div className="tbm-status is-on">
            <Sparkles size={15} />
            <span>{t.configuredModel}</span>
            <b>{modelLabel}</b>
          </div>
        </div>
        <p className="tbm-marketing-tools__note">{t.addHint} {t.note}</p>
        {!config?.ai ? <p className="tbm-ai-queue__warn">{t.notConfigured}</p> : null}
      </section>

      <section className="tbm-marketing-tools__panel">
        {state === 'loading' && <p className="tbm-admin-sales__state">{t.loading}</p>}
        {state === 'error' && <p className="tbm-admin-sales__state" role="alert">{t.unavailable}</p>}
        {state === 'ready' && generations.length === 0 && (
          <p className="tbm-admin-sales__state">{t.empty}</p>
        )}

        <div className="tbm-ai-list">
          {generations.map((generation) => {
            const key = String(generation.id)
            const spec = generation.target && isAiTargetKey(generation.target)
              ? AI_TARGETS[generation.target]
              : null
            const status = generation.status || 'pending'
            const actionable = status === 'pending' || status === 'scheduled'
            const message = messages[key]
            const docHref =
              spec?.kind === 'collection' && generation.targetId
                ? '/admin/collections/' + spec.slug + '/' + generation.targetId
                : spec?.kind === 'global'
                  ? '/admin/globals/' + spec.slug
                  : null
            const fields = generation.generated && typeof generation.generated === 'object'
              ? Object.entries(generation.generated)
              : []

            return (
              <article className="tbm-ai-card" key={key}>
                <div className="tbm-ai-card__head">
                  <div>
                    <span className={'tbm-ai-card__status is-' + status}>
                      {statusLabel(status, t)}
                    </span>
                    <strong>{generation.targetLabel || generation.target}</strong>
                    <small>
                      {spec ? spec.label[locale] || spec.label.fa : generation.target}
                      {generation.locale ? ' · ' + generation.locale : ''}
                      {generation.createdAt
                        ? ' · ' + new Date(generation.createdAt).toLocaleString(locale === 'fa' ? 'fa-IR' : locale)
                        : ''}
                    </small>
                  </div>
                  {docHref ? (
                    <Link href={docHref}>
                      <ExternalLink size={13} />{t.viewDoc}
                    </Link>
                  ) : null}
                </div>

                {generation.instructions ? (
                  <p className="tbm-ai-card__instructions">
                    <b>{t.instructionsLabel}:</b> {generation.instructions}
                  </p>
                ) : null}

                <details className="tbm-ai-card__details">
                  <summary>{t.preview}</summary>
                  <ul>
                    {fields.map(([path, value]) => (
                      <li key={path}>
                        <code>{path}</code>
                        <span>{typeof value === 'string' ? value : JSON.stringify(value)}</span>
                      </li>
                    ))}
                  </ul>
                </details>

                {generation.scheduledAt ? (
                  <p className="tbm-ai-card__when">
                    <CalendarClock size={13} />
                    {t.scheduledFor}: {new Date(generation.scheduledAt).toLocaleString()}
                  </p>
                ) : null}

                {generation.error ? <p className="tbm-ai-card__error">{generation.error}</p> : null}
                {message ? (
                  <p className={message.kind === 'ok' ? 'tbm-video-row__ok' : 'tbm-video-row__warn'}>
                    {message.text}
                  </p>
                ) : null}

                {actionable ? (
                  <div className="tbm-ai-card__actions">
                    {spec?.versioned ? (
                      <button
                        type="button"
                        disabled={busyId === key}
                        onClick={() => void run(generation, 'draft')}
                      >
                        <UploadCloud size={13} />{t.applyDraft}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className="is-primary"
                      disabled={busyId === key}
                      onClick={() => void run(generation, 'publish')}
                    >
                      <CheckCircle2 size={13} />{t.publishNow}
                    </button>
                    <div className="tbm-ai-card__schedule">
                      <input
                        type="datetime-local"
                        value={dates[key] ?? defaultSchedule()}
                        onChange={(event) =>
                          setDates((current) => ({ ...current, [key]: event.target.value }))
                        }
                      />
                      <button
                        type="button"
                        disabled={busyId === key}
                        onClick={() => {
                          const value = dates[key] ?? defaultSchedule()
                          const date = new Date(value)
                          if (Number.isNaN(date.getTime()) || date.getTime() < Date.now() + 60_000) {
                            mark(key, { kind: 'error', text: t.scheduleError })
                            return
                          }
                          void run(generation, 'schedule', date.toISOString())
                        }}
                      >
                        <CalendarClock size={13} />{t.schedule}
                      </button>
                    </div>
                    <button
                      type="button"
                      className="is-danger"
                      disabled={busyId === key}
                      onClick={() => void discard(generation)}
                    >
                      <Trash2 size={13} />{t.discard}
                    </button>
                  </div>
                ) : null}
              </article>
            )
          })}
        </div>
      </section>
    </main>
  )
}

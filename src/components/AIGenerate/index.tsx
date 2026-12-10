'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Sparkles, X } from 'lucide-react'
import { useDocumentInfo, useFormModified, useTranslation } from '@payloadcms/ui'

import {
  AI_TARGETS,
  AI_TARGET_BY_COLLECTION,
  AI_TARGET_BY_GLOBAL,
  type AiTargetKey,
} from '@/lib/ai/targets'

type Locale = 'fa' | 'en' | 'ar'

const copy = {
  fa: {
    button: 'تولید با هوش مصنوعی',
    title: 'تولید محتوای این بخش با AI',
    intro: 'فقط متن‌های مجاز این بخش تولید می‌شوند. هیچ محتوایی منتشر نمی‌شود؛ بازبینی و زمان‌بندی با شماست.',
    instructions: 'دستور یا نکتهٔ دلخواه (اختیاری)',
    placeholder: 'مثال: لحن فنی و رسمی، تمرکز روی کاربرد صنعتی، بدون ادعای مشخصات عددی.',
    locale: 'زبان خروجی',
    generate: 'تولید پیش‌نویس',
    generating: 'در حال تولید…',
    cancel: 'بستن',
    modified: 'ابتدا تغییرات فعلی را ذخیره کنید تا محتوا روی نسخهٔ ذخیره‌شده تولید شود.',
    savedHint: 'پس از تولید، پیش‌نویس در صف هوش مصنوعی برای بازبینی و زمان‌بندی قرار می‌گیرد.',
    replaceWarning: 'فیلدهای آرایه‌ای (پاراگراف‌ها، ویژگی‌ها، پرسش‌ها) در صورت اعمال، با نسخهٔ AI جایگزین می‌شوند.',
    success: 'پیش‌نویس AI ساخته شد.',
    openQueue: 'رفتن به صف هوش مصنوعی',
    openDraft: 'مشاهدهٔ پیش‌نویس',
    error: 'تولید محتوا ممکن نشد.',
  },
  en: {
    button: 'Generate with AI',
    title: 'Generate this section with AI',
    intro: 'Only whitelisted text fields are generated. Nothing is published; review and scheduling stay with you.',
    instructions: 'Custom instructions (optional)',
    placeholder: 'Example: formal technical tone, focus on industrial use, no numeric specification claims.',
    locale: 'Output language',
    generate: 'Generate draft',
    generating: 'Generating…',
    cancel: 'Close',
    modified: 'Save your current changes first so the content is generated against the saved version.',
    savedHint: 'After generation, the draft waits in the AI queue for your review and scheduling.',
    replaceWarning: 'Array fields (paragraphs, features, FAQs) are replaced by the AI version when applied.',
    success: 'The AI draft was created.',
    openQueue: 'Open AI queue',
    openDraft: 'View draft',
    error: 'Could not generate content.',
  },
  ar: {
    button: 'توليد بالذكاء الاصطناعي',
    title: 'توليد محتوى هذا القسم بالذكاء الاصطناعي',
    intro: 'تُولّد الحقول النصية المسموح بها فقط. لا يُنشر شيء؛ المراجعة والجدولة مسؤوليتكم.',
    instructions: 'تعليمات مخصصة (اختياري)',
    placeholder: 'مثال: نبرة فنية رسمية، تركيز على الاستخدام الصناعي، دون ادعاءات رقمية.',
    locale: 'لغة المخرجات',
    generate: 'توليد مسودة',
    generating: 'جارٍ التوليد…',
    cancel: 'إغلاق',
    modified: 'احفظوا التغييرات الحالية أولاً ليتم التوليد على النسخة المحفوظة.',
    savedHint: 'بعد التوليد تنتظر المسودة في صف الذكاء الاصطناعي للمراجعة والجدولة.',
    replaceWarning: 'حقول المصفوفات (الفقرات والميزات والأسئلة) تُستبدل بنسخة AI عند التطبيق.',
    success: 'تم إنشاء مسودة AI.',
    openQueue: 'فتح صف الذكاء الاصطناعي',
    openDraft: 'عرض المسودة',
    error: 'تعذر توليد المحتوى.',
  },
} as const

export function AIGenerateButton() {
  const info = useDocumentInfo()
  const modified = useFormModified()
  const { i18n } = useTranslation()
  const locale = ((i18n.language || 'fa').split('-')[0] || 'fa') as Locale
  const t = copy[locale] ?? copy.fa

  const targetKey: AiTargetKey | undefined = info.collectionSlug
    ? AI_TARGET_BY_COLLECTION[info.collectionSlug]
    : info.globalSlug
      ? AI_TARGET_BY_GLOBAL[info.globalSlug]
      : undefined

  const [open, setOpen] = useState(false)
  const [instructions, setInstructions] = useState('')
  const docLocale =
    typeof info.data?.locale === 'string' && ['fa', 'en', 'ar'].includes(info.data.locale)
      ? (info.data.locale as Locale)
      : locale
  const [outputLocale, setOutputLocale] = useState<Locale>(docLocale)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<{ generationId: string | number } | null>(null)

  if (!targetKey) return null

  const spec = AI_TARGETS[targetKey]
  const documentId = info.id ? String(info.id) : ''
  const isGlobal = spec.kind === 'global'
  const canGenerate = isGlobal || Boolean(documentId)

  if (!canGenerate) {
    return (
      <div className="tbm-ai-generate">
        <button type="button" className="tbm-ai-generate__button" disabled title={t.modified}>
          <Sparkles size={14} />
          {t.button}
        </button>
      </div>
    )
  }

  const generate = async () => {
    setBusy(true)
    setError(null)
    setResult(null)
    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          target: targetKey,
          targetId: documentId,
          locale: outputLocale,
          instructions,
        }),
      })
      const payload = (await response.json().catch(() => ({}))) as {
        generationId?: string | number
        error?: string
      }
      if (!response.ok || !payload.generationId) {
        throw new Error(payload.error || t.error)
      }
      setResult({ generationId: payload.generationId })
    } catch (err) {
      setError(err instanceof Error ? err.message : t.error)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="tbm-ai-generate">
      <button
        type="button"
        className="tbm-ai-generate__button"
        onClick={() => {
          setOpen((current) => !current)
          setOutputLocale(docLocale)
        }}
        title={modified ? t.modified : t.button}
      >
        <Sparkles size={14} />
        {t.button}
      </button>

      {open ? (
        <div className="tbm-ai-generate__panel" role="dialog" aria-label={t.title}>
          <div className="tbm-ai-generate__head">
            <strong>{t.title}</strong>
            <button type="button" onClick={() => setOpen(false)} aria-label={t.cancel}>
              <X size={15} />
            </button>
          </div>
          <p>{t.intro}</p>

          {modified ? <p className="tbm-ai-generate__warn">{t.modified}</p> : null}

          <label>
            <span>{t.instructions}</span>
            <textarea
              value={instructions}
              onChange={(event) => setInstructions(event.target.value)}
              placeholder={t.placeholder}
              rows={3}
              maxLength={1000}
            />
          </label>

          <label>
            <span>{t.locale}</span>
            <select
              value={outputLocale}
              onChange={(event) => setOutputLocale(event.target.value as Locale)}
            >
              <option value="fa">فارسی</option>
              <option value="en">English</option>
              <option value="ar">العربية</option>
            </select>
          </label>

          <div className="tbm-ai-generate__actions">
            <button type="button" onClick={() => void generate()} disabled={busy || modified}>
              <Sparkles size={14} />
              {busy ? t.generating : t.generate}
            </button>
          </div>

          <p className="tbm-ai-generate__note">{t.savedHint} {t.replaceWarning}</p>

          {error ? <p className="tbm-ai-generate__error" role="alert">{error}</p> : null}
          {result ? (
            <div className="tbm-ai-generate__success">
              <strong>{t.success}</strong>
              <div>
                <Link href="/admin/ai-queue">{t.openQueue} ↗</Link>
                <Link href={'/admin/collections/ai-generations/' + result.generationId}>
                  {t.openDraft} ↗
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

'use client'

import { useCallback, useEffect, useState } from 'react'
import { AlertCircle, Bot, CheckCircle2, Loader2, MessageSquareText, Save } from 'lucide-react'

type ProviderChoice = 'auto' | 'anthropic' | 'openai'

type ProviderStatus = {
  aiConfigured: boolean
  activeProvider: 'anthropic' | 'openai' | null
  activeModel: string | null
  configuredProviders: { anthropic: boolean; openai: boolean }
  defaultPreference: ProviderChoice
}

const providerOptions: Array<{
  id: ProviderChoice
  title: string
  hint: string
}> = [
  {
    id: 'auto',
    title: 'خودکار',
    hint: 'اگر کلید Claude تنظیم شده باشد از Claude استفاده می‌شود؛ در غیر این صورت ChatGPT.',
  },
  {
    id: 'anthropic',
    title: 'Claude (Anthropic)',
    hint: 'مناسب چت، تولید محتوا و تحلیل تصویر با مدل‌های Claude.',
  },
  {
    id: 'openai',
    title: 'ChatGPT (OpenAI)',
    hint: 'مناسب چت، تولید محتوا و تحلیل تصویر با مدل‌های ChatGPT.',
  },
]

const providerLabels: Record<'anthropic' | 'openai', string> = {
  anthropic: 'Claude (Anthropic)',
  openai: 'ChatGPT (OpenAI)',
}

export default function AdminChatSettings() {
  const [companyInfo, setCompanyInfo] = useState('')
  const [chatInstructions, setChatInstructions] = useState('')
  const [aiProvider, setAiProvider] = useState<ProviderChoice>('auto')
  const [status, setStatus] = useState<ProviderStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const loadSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/chat-settings', {
        credentials: 'same-origin',
        cache: 'no-store',
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json?.error || 'خطا در دریافت اطلاعات')
      setCompanyInfo(json.companyInfo || '')
      setChatInstructions(json.chatInstructions || '')
      setAiProvider(
        json.aiProvider === 'anthropic' || json.aiProvider === 'openai' || json.aiProvider === 'auto'
          ? json.aiProvider
          : 'auto',
      )
      setStatus({
        aiConfigured: Boolean(json.aiConfigured),
        activeProvider: json.activeProvider === 'openai' ? 'openai' : json.activeProvider === 'anthropic' ? 'anthropic' : null,
        activeModel: typeof json.activeModel === 'string' ? json.activeModel : null,
        configuredProviders: {
          anthropic: Boolean(json.configuredProviders?.anthropic),
          openai: Boolean(json.configuredProviders?.openai),
        },
        defaultPreference:
          json.defaultPreference === 'anthropic' ||
          json.defaultPreference === 'openai' ||
          json.defaultPreference === 'auto'
            ? json.defaultPreference
            : 'auto',
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در دریافت اطلاعات')
    }
  }, [])

  useEffect(() => {
    void (async () => {
      try {
        await loadSettings()
      } finally {
        setLoading(false)
      }
    })()
  }, [loadSettings])

  const save = async () => {
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const res = await fetch('/api/admin/chat-settings', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyInfo, chatInstructions, aiProvider }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json?.error || 'ذخیره انجام نشد.')
      await loadSettings()
      setNotice('اطلاعات ذخیره شد و از همین حالا در پاسخ‌های چت و تولید محتوا استفاده می‌شود.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ذخیره انجام نشد.')
    } finally {
      setSaving(false)
    }
  }

  const activeProvider = status?.activeProvider ?? null

  return (
    <main className="tbm-tool" dir="rtl">
      <header className="tbm-tool__hero">
        <p className="tbm-admin-dashboard__eyebrow">TBM GROUP / CHAT & AI</p>
        <h1>مدیریت چت و هوش مصنوعی</h1>
        <p>
          این اطلاعات را برای چت‌بات بنویسید تا هنگام گفتگو با مشتری، از آن‌ها برای معرفی شرکت و محصولات استفاده کند و
          مشتری را به تماس با پشتیبانی تشویق کند. متن‌ها را ساده و محاوره‌ای بنویسید.
        </p>
      </header>

      <section className="tbm-tool__panel">
        <h2><Bot size={16} /> سرویس هوش مصنوعی</h2>
        <p className="tbm-tool__muted">
          مشخص کنید پاسخ‌های چت، استودیو محتوا و تحلیل تصویر با کدام سرویس ساخته شوند. کلیدها فقط از تنظیمات محیطی
          خوانده می‌شوند و اینجا نمایش داده نمی‌شوند.
        </p>

        <div className="tbm-tool__row" style={{ gap: 10, flexWrap: 'wrap', marginTop: 10 }}>
          {providerOptions.map((option) => {
            const selected = aiProvider === option.id
            return (
              <label
                key={option.id}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 8,
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: selected ? '1px solid var(--theme-elevation-800)' : '1px solid var(--theme-elevation-150)',
                  cursor: 'pointer',
                  flex: '1 1 220px',
                }}
              >
                <input
                  type="radio"
                  name="ai-provider"
                  value={option.id}
                  checked={selected}
                  onChange={() => setAiProvider(option.id)}
                  disabled={loading || saving}
                  style={{ marginTop: 3 }}
                />
                <span>
                  <strong style={{ display: 'block' }}>{option.title}</strong>
                  <span className="tbm-tool__muted">{option.hint}</span>
                </span>
              </label>
            )
          })}
        </div>

        {status ? (
          <div style={{ marginTop: 12, display: 'grid', gap: 6 }}>
            {(['anthropic', 'openai'] as const).map((id) => (
              <span key={id} className="tbm-tool__muted" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {status.configuredProviders[id] ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                کلید {providerLabels[id]}: {status.configuredProviders[id] ? 'تنظیم شده' : 'تنظیم نشده'}
              </span>
            ))}
            {activeProvider ? (
              <span className="tbm-tool__muted" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle2 size={14} />
                سرویس فعال فعلی: {providerLabels[activeProvider]}
                {status.activeModel ? ' — مدل ' + status.activeModel : ''}
              </span>
            ) : (
              <span className="tbm-tool__alert is-error" style={{ margin: 0 }}>
                هیچ کلید هوش مصنوعی (Anthropic یا OpenAI) تنظیم نشده است؛ پاسخ چت به راهنمای محلی برمی‌گردد و
                تولید محتوا غیرفعال است.
              </span>
            )}
            {status.defaultPreference !== 'auto' && aiProvider === 'auto' ? (
              <span className="tbm-tool__muted">
                مقدار پیش‌فرض محیطی (AI_PROVIDER): {providerLabels[status.defaultPreference]}
              </span>
            ) : null}
          </div>
        ) : null}
      </section>

      <section className="tbm-tool__panel">
        <h2><MessageSquareText size={16} /> اطلاعات و توضیحات شرکت</h2>
        <p className="tbm-tool__muted">
          هر چیزی که چت‌بات باید دربارهٔ شرکت، محصولات، خدمات، مزایا و افتخارات بداند اینجا بنویسید. مثال: سال شروع فعالیت،
          گروه‌های محصولی، خدمات نصب و پشتیبانی، گارانتی، شماره‌های تماس و آدرس.
        </p>
        <div className="tbm-tool__field" style={{ marginTop: 10 }}>
          <textarea
            rows={9}
            value={companyInfo}
            onChange={(event) => setCompanyInfo(event.target.value)}
            placeholder="مثال: گروه صنعتی TBM از سال ۱۳۸۶ ... محصولات ما شامل استابلایزر، UPS، دیزل ژنراتور، تابلو برق و ... است."
            disabled={loading}
          />
        </div>
      </section>

      <section className="tbm-tool__panel">
        <h2><MessageSquareText size={16} /> دستور صحبت با مشتری</h2>
        <p className="tbm-tool__muted">
          لحن و مسیر گفتگو را اینجا مشخص کنید. پیشنهاد: «کوتاه و ساده جواب بده، در دو سه پیام اول مشتری را به تماس با
          پشتیبانی تشویق کن و بگو پشتیبانی برای انتخاب محصول، قیمت و موجودی راهنمایی می‌کند.»
        </p>
        <div className="tbm-tool__field" style={{ marginTop: 10 }}>
          <textarea
            rows={7}
            value={chatInstructions}
            onChange={(event) => setChatInstructions(event.target.value)}
            placeholder="مثال: همیشه در انتهای پاسخ، شماره ۰۲۱ ۸۸۷۰ ۰۲۸۰ را بده و از مشتری بخواه برای مشاوره و خرید تماس بگیرد."
            disabled={loading}
          />
        </div>
      </section>

      {error ? <p className="tbm-tool__alert is-error" role="alert">{error}</p> : null}
      {notice ? <p className="tbm-tool__alert is-ok">{notice}</p> : null}

      <button type="button" className="tbm-tool__btn is-primary" onClick={() => void save()} disabled={loading || saving}>
        {saving ? <Loader2 size={14} /> : <Save size={14} />}
        {saving ? 'در حال ذخیره…' : 'ذخیره اطلاعات'}
      </button>
    </main>
  )
}

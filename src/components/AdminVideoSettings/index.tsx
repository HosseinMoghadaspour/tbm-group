'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Loader2,
  Mic,
  RefreshCw,
  Save,
  Sparkles,
  Video,
} from 'lucide-react'

type VideoSettingsResponse = {
  baseInstructions?: string
  defaultCta?: string
  heygenAvatarId?: string
  heygenVoiceId?: string
  heygenBackgroundColor?: string
  elevenlabsVoiceId?: string
  elevenlabsModelId?: string
  heygenConfigured?: boolean
  elevenlabsConfigured?: boolean
  heygenApiKeyConfigured?: boolean
  elevenlabsApiKeyConfigured?: boolean
  storedHeygenKey?: boolean
  storedElevenlabsKey?: boolean
}

type AvatarOption = {
  id: string
  name: string
  gender?: string
  premium?: boolean
}

type VoiceOption = {
  id: string
  name: string
  category?: string
  language?: string
  gender?: string
}

const keyStatus = (stored?: boolean, configured?: boolean): string =>
  stored ? 'ذخیره‌شده در پنل' : configured ? 'دریافت از متغیر محیطی' : 'تنظیم نشده'

export default function AdminVideoSettings() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const [baseInstructions, setBaseInstructions] = useState('')
  const [defaultCta, setDefaultCta] = useState('')

  const [heygenApiKey, setHeygenApiKey] = useState('')
  const [clearHeygenKey, setClearHeygenKey] = useState(false)
  const [heygenAvatarId, setHeygenAvatarId] = useState('')
  const [heygenBackgroundColor, setHeygenBackgroundColor] = useState('')
  const [heygenAvatars, setHeygenAvatars] = useState<AvatarOption[] | null>(null)
  const [loadingAvatars, setLoadingAvatars] = useState(false)
  const [heygenVoiceId, setHeygenVoiceId] = useState('')
  const [heygenVoices, setHeygenVoices] = useState<VoiceOption[] | null>(null)
  const [loadingHeygenVoices, setLoadingHeygenVoices] = useState(false)

  const [elevenlabsApiKey, setElevenlabsApiKey] = useState('')
  const [clearElevenlabsKey, setClearElevenlabsKey] = useState(false)
  const [elevenlabsVoiceId, setElevenlabsVoiceId] = useState('')
  const [elevenlabsModelId, setElevenlabsModelId] = useState('')
  const [elevenlabsVoices, setElevenlabsVoices] = useState<VoiceOption[] | null>(null)
  const [loadingVoices, setLoadingVoices] = useState(false)

  const [status, setStatus] = useState<VideoSettingsResponse | null>(null)

  const loadSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/video-settings', {
        credentials: 'same-origin',
        cache: 'no-store',
      })
      const json = (await res.json().catch(() => ({}))) as VideoSettingsResponse & { error?: string }
      if (!res.ok) throw new Error(json.error || 'خطا در دریافت تنظیمات ویدیو')
      setStatus(json)
      setBaseInstructions(json.baseInstructions || '')
      setDefaultCta(json.defaultCta || '')
      setHeygenAvatarId(json.heygenAvatarId || '')
      setHeygenVoiceId(json.heygenVoiceId || '')
      setHeygenBackgroundColor(json.heygenBackgroundColor || '')
      setElevenlabsVoiceId(json.elevenlabsVoiceId || '')
      setElevenlabsModelId(json.elevenlabsModelId || '')
      setHeygenApiKey('')
      setElevenlabsApiKey('')
      setClearHeygenKey(false)
      setClearElevenlabsKey(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در دریافت تنظیمات ویدیو')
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
      const res = await fetch('/api/admin/video-settings', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          baseInstructions,
          defaultCta,
          heygenAvatarId,
          heygenVoiceId,
          heygenBackgroundColor,
          elevenlabsVoiceId,
          elevenlabsModelId,
          ...(heygenApiKey.trim() ? { heygenApiKey: heygenApiKey.trim() } : {}),
          ...(elevenlabsApiKey.trim() ? { elevenlabsApiKey: elevenlabsApiKey.trim() } : {}),
          ...(clearHeygenKey ? { clearHeygenApiKey: true } : {}),
          ...(clearElevenlabsKey ? { clearElevenlabsApiKey: true } : {}),
        }),
      })
      const json = (await res.json().catch(() => ({}))) as { error?: string }
      if (!res.ok) throw new Error(json.error || 'ذخیره انجام نشد.')
      await loadSettings()
      setNotice('تنظیمات ویدیو ذخیره شد و از همین حالا در ساخت ویدیوهای استودیو محتوا استفاده می‌شود.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ذخیره انجام نشد.')
    } finally {
      setSaving(false)
    }
  }

  const loadHeygenAvatars = async () => {
    setLoadingAvatars(true)
    setError('')
    setNotice('')
    try {
      const res = await fetch('/api/admin/video-settings', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'list-heygen-avatars',
          ...(heygenApiKey.trim() ? { apiKey: heygenApiKey.trim() } : {}),
        }),
      })
      const json = (await res.json().catch(() => ({}))) as { avatars?: AvatarOption[]; error?: string }
      if (!res.ok) throw new Error(json.error || 'دریافت آواتارها انجام نشد.')
      setHeygenAvatars(Array.isArray(json.avatars) ? json.avatars : [])
      setNotice(
        (json.avatars || []).length
          ? 'لیست آواتارهای HeyGen دریافت شد؛ یکی را از فهرست انتخاب کنید.'
          : 'حساب HeyGen آواتاری برنگرداند.',
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'دریافت آواتارها انجام نشد.')
    } finally {
      setLoadingAvatars(false)
    }
  }

  const loadHeygenVoices = async () => {
    setLoadingHeygenVoices(true)
    setError('')
    setNotice('')
    try {
      const res = await fetch('/api/admin/video-settings', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'list-heygen-voices',
          ...(heygenApiKey.trim() ? { apiKey: heygenApiKey.trim() } : {}),
        }),
      })
      const json = (await res.json().catch(() => ({}))) as { voices?: VoiceOption[]; error?: string }
      if (!res.ok) throw new Error(json.error || 'دریافت صداهای HeyGen انجام نشد.')
      setHeygenVoices(Array.isArray(json.voices) ? json.voices : [])
      setNotice(
        (json.voices || []).length
          ? 'لیست صداهای HeyGen دریافت شد؛ یکی را از فهرست انتخاب کنید.'
          : 'حساب HeyGen صدایی برنگرداند.',
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'دریافت صداهای HeyGen انجام نشد.')
    } finally {
      setLoadingHeygenVoices(false)
    }
  }

  const loadElevenlabsVoices = async () => {
    setLoadingVoices(true)
    setError('')
    setNotice('')
    try {
      const res = await fetch('/api/admin/video-settings', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'list-elevenlabs-voices',
          ...(elevenlabsApiKey.trim() ? { apiKey: elevenlabsApiKey.trim() } : {}),
        }),
      })
      const json = (await res.json().catch(() => ({}))) as { voices?: VoiceOption[]; error?: string }
      if (!res.ok) throw new Error(json.error || 'دریافت صداها انجام نشد.')
      setElevenlabsVoices(Array.isArray(json.voices) ? json.voices : [])
      setNotice(
        (json.voices || []).length
          ? 'لیست صداهای ElevenLabs دریافت شد؛ یکی را از فهرست انتخاب کنید.'
          : 'حساب ElevenLabs صدایی برنگرداند.',
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'دریافت صداها انجام نشد.')
    } finally {
      setLoadingVoices(false)
    }
  }

  return (
    <main className="tbm-tool" dir="rtl">
      <header className="tbm-tool__hero">
        <p className="tbm-admin-dashboard__eyebrow">TBM GROUP / VIDEO SETTINGS</p>
        <h1>تنظیمات ساخت ویدیو</h1>
        <p>
          قواعد پایه، دعوت پایانی و سرویس‌های HeyGen و ElevenLabs (اختیاری) را یک‌بار اینجا بنویسید. بعد از
          این، در «استودیو محتوا» فقط موضوع ویدیو را می‌نویسید و بقیهٔ موارد به‌صورت خودکار اعمال می‌شود.
        </p>
      </header>

      <section className="tbm-tool__panel">
        <h2>
          <Sparkles size={16} /> قواعد پایهٔ همیشگی ویدیو
        </h2>
        <p className="tbm-tool__muted">
          این متن هر بار همراه موضوع شما به هوش مصنوعی داده می‌شود تا لحن، طول ویدیو، تعداد صحنه‌ها، قواعد
          ایمنی و دعوت پایانی همیشه یکسان باشد. موضوعی که در استودیو می‌نویسید اولویت دارد.
        </p>
        <div className="tbm-tool__field" style={{ marginTop: 10 }}>
          <label htmlFor="video-base-instructions">دستورهای پایه</label>
          <textarea
            id="video-base-instructions"
            rows={11}
            value={baseInstructions}
            onChange={(event) => setBaseInstructions(event.target.value)}
            placeholder="مثال: ویدیو عمودی ۹:۱۶ و حدود ۳۰ تا ۴۵ ثانیه باشد؛ لحن ساده و صمیمی؛ از گفتن قیمت و مدل دقیق خودداری کن؛ آخر ویدیو شمارهٔ پشتیبانی را بگو."
            disabled={loading}
          />
        </div>
        <div className="tbm-tool__field" style={{ marginTop: 12 }}>
          <label htmlFor="video-default-cta">دعوت پایانی پیش‌فرض (CTA)</label>
          <textarea
            id="video-default-cta"
            rows={3}
            value={defaultCta}
            onChange={(event) => setDefaultCta(event.target.value)}
            placeholder="مثال: برای مشاوره و انتخاب درست با پشتیبانی TBM تماس بگیرید: ۰۲۱ ۸۸۷۰ ۰۲۸۰"
            disabled={loading}
          />
        </div>
      </section>

      <section className="tbm-tool__panel">
        <h2>
          <Video size={16} /> HeyGen — ویدیوی آواتار گوینده
        </h2>
        <p className="tbm-tool__muted">
          وقتی کلید HeyGen و شناسهٔ آواتار ذخیره شده باشد، سناریوی ساخته‌شده به ویدیوی آواتار HeyGen تبدیل
          می‌شود و متن‌های صحنه و برند TBM روی آن می‌نشیند. صدای گوینده به‌صورت پیش‌فرض از خود HeyGen گرفته
          می‌شود؛ بنابراین حتی بدون حساب ElevenLabs یا کلید OpenAI هم ساخت ویدیو کامل انجام می‌شود. اگر HeyGen
          تنظیم یا در دسترس نباشد، ویدیو با موتور اسلایدی قبلی ساخته می‌شود تا روند تولید متوقف نشود.
        </p>
        <p className="tbm-tool__muted">
          آدرس عمومی HTTPS سایت فقط وقتی لازم است که صدای ElevenLabs (یا OpenAI) به‌عنوان فایل صوتی به HeyGen
          فرستاده شود (در Vercel به‌صورت خودکار از دامنهٔ پروژه استفاده می‌شود؛ برای اجرای محلی می‌توانید{' '}
          <code>VIDEO_PUBLIC_BASE_URL</code> را با یک آدرس HTTPS تنظیم کنید). با صدای داخلی HeyGen نیازی به
          این آدرس نیست.
        </p>

        <div style={{ display: 'grid', gap: 14, marginTop: 12 }}>
          <div className="tbm-tool__field" style={{ marginBottom: 0 }}>
            <label htmlFor="heygen-api-key">کلید API HeyGen</label>
            <input
              id="heygen-api-key"
              type="password"
              autoComplete="off"
              spellCheck={false}
              value={heygenApiKey}
              onChange={(event) => setHeygenApiKey(event.target.value)}
              placeholder={
                status?.storedHeygenKey
                  ? 'کلید در پنل ذخیره شده است؛ برای تغییر، کلید جدید را وارد کنید'
                  : 'کلید API را از حساب HeyGen بردارید'
              }
              disabled={loading || saving || clearHeygenKey}
            />
            <span className="tbm-tool__muted">
              وضعیت: {keyStatus(status?.storedHeygenKey, status?.heygenApiKeyConfigured)}
            </span>
            {status?.storedHeygenKey ? (
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 12 }}>
                <input
                  type="checkbox"
                  checked={clearHeygenKey}
                  onChange={(event) => {
                    setClearHeygenKey(event.target.checked)
                    if (event.target.checked) setHeygenApiKey('')
                  }}
                  disabled={loading || saving}
                />
                حذف کلید ذخیره‌شده HeyGen
              </label>
            ) : null}
          </div>

          <div className="tbm-tool__field" style={{ marginBottom: 0 }}>
            <label htmlFor="heygen-avatar-id">شناسهٔ آواتار HeyGen</label>
            <input
              id="heygen-avatar-id"
              type="text"
              value={heygenAvatarId}
              onChange={(event) => setHeygenAvatarId(event.target.value)}
              placeholder="Avatar ID از حساب HeyGen"
              disabled={loading || saving}
              dir="ltr"
            />
            <div className="tbm-tool__row" style={{ marginTop: 8 }}>
              <button
                type="button"
                className="tbm-tool__btn"
                onClick={() => void loadHeygenAvatars()}
                disabled={loading || saving || loadingAvatars || clearHeygenKey}
              >
                {loadingAvatars ? <Loader2 size={14} /> : <RefreshCw size={14} />}
                {loadingAvatars ? 'در حال دریافت آواتارها…' : 'دریافت لیست آواتارهای HeyGen'}
              </button>
            </div>
            {heygenAvatars && heygenAvatars.length ? (
              <select
                aria-label="انتخاب آواتار HeyGen"
                value={heygenAvatars.some((avatar) => avatar.id === heygenAvatarId) ? heygenAvatarId : ''}
                onChange={(event) => {
                  if (event.target.value) setHeygenAvatarId(event.target.value)
                }}
                disabled={loading || saving}
                style={{ marginTop: 10 }}
              >
                <option value="">انتخاب از لیست آواتارها…</option>
                {heygenAvatars.map((avatar) => (
                  <option key={avatar.id} value={avatar.id}>
                    {avatar.name}
                    {avatar.gender ? ' — ' + avatar.gender : ''} — {avatar.id}
                  </option>
                ))}
              </select>
            ) : null}
            <span className="tbm-tool__muted">
              وضعیت: {heygenAvatarId.trim() ? 'شناسهٔ آواتار وارد شده است' : 'شناسهٔ آواتار تنظیم نشده'}
              {status?.heygenConfigured ? ' — HeyGen آماده است' : ''}
            </span>
          </div>

          <div className="tbm-tool__field" style={{ marginBottom: 0 }}>
            <label htmlFor="heygen-voice-id">شناسهٔ صدای HeyGen (اختیاری)</label>
            <input
              id="heygen-voice-id"
              type="text"
              value={heygenVoiceId}
              onChange={(event) => setHeygenVoiceId(event.target.value)}
              placeholder="اگر خالی بماند، خودکار از صداهای حساب HeyGen انتخاب می‌شود"
              disabled={loading || saving}
              dir="ltr"
            />
            <div className="tbm-tool__row" style={{ marginTop: 8 }}>
              <button
                type="button"
                className="tbm-tool__btn"
                onClick={() => void loadHeygenVoices()}
                disabled={loading || saving || loadingHeygenVoices || clearHeygenKey}
              >
                {loadingHeygenVoices ? <Loader2 size={14} /> : <RefreshCw size={14} />}
                {loadingHeygenVoices ? 'در حال دریافت صداها…' : 'دریافت لیست صداهای HeyGen'}
              </button>
            </div>
            {heygenVoices && heygenVoices.length ? (
              <select
                aria-label="انتخاب صدای HeyGen"
                value={
                  heygenVoices.some((voice) => voice.id === heygenVoiceId) ? heygenVoiceId : ''
                }
                onChange={(event) => {
                  if (event.target.value) setHeygenVoiceId(event.target.value)
                }}
                disabled={loading || saving}
                style={{ marginTop: 10 }}
              >
                <option value="">انتخاب از لیست صداهای HeyGen…</option>
                {heygenVoices.map((voice) => (
                  <option key={voice.id} value={voice.id}>
                    {voice.name}
                    {voice.language ? ' — ' + voice.language : ''}
                    {voice.gender ? ' — ' + voice.gender : ''}
                  </option>
                ))}
              </select>
            ) : null}
            <span className="tbm-tool__muted">
              وضعیت:{' '}
              {heygenVoiceId.trim()
                ? 'صدای HeyGen انتخاب شده است'
                : 'خودکار؛ برای هر ویدیو صدایی هم‌زبان از حساب HeyGen انتخاب می‌شود'}
            </span>
          </div>

          <div className="tbm-tool__field" style={{ marginBottom: 0 }}>
            <label htmlFor="heygen-bg">رنگ پس‌زمینهٔ ویدیوی HeyGen</label>
            <input
              id="heygen-bg"
              type="text"
              value={heygenBackgroundColor}
              onChange={(event) => setHeygenBackgroundColor(event.target.value)}
              placeholder="#061729"
              disabled={loading || saving}
              dir="ltr"
            />
          </div>
        </div>
      </section>

      <section className="tbm-tool__panel">
        <h2>
          <Mic size={16} /> ElevenLabs — صدای گوینده (اختیاری)
        </h2>
        <p className="tbm-tool__muted">
          اگر کلید ElevenLabs تنظیم شده باشد و درخواست آن موفق باشد، متن گویندگی با ElevenLabs ساخته می‌شود.
          اگر حساب ElevenLabs نداشته باشید یا درخواست آن ناموفق باشد، ویدیوی HeyGen به‌طور خودکار با صدای
          داخلی HeyGen ساخته می‌شود و روند تولید متوقف نمی‌شود. در موتور اسلایدی (وقتی HeyGen در دسترس نیست)
          هم در صورت نبود ElevenLabs از صدای OpenAI استفاده می‌شود.
        </p>

        <div style={{ display: 'grid', gap: 14, marginTop: 12 }}>
          <div className="tbm-tool__field" style={{ marginBottom: 0 }}>
            <label htmlFor="elevenlabs-api-key">کلید API ElevenLabs</label>
            <input
              id="elevenlabs-api-key"
              type="password"
              autoComplete="off"
              spellCheck={false}
              value={elevenlabsApiKey}
              onChange={(event) => setElevenlabsApiKey(event.target.value)}
              placeholder={
                status?.storedElevenlabsKey
                  ? 'کلید در پنل ذخیره شده است؛ برای تغییر، کلید جدید را وارد کنید'
                  : 'کلید API را از حساب ElevenLabs بردارید'
              }
              disabled={loading || saving || clearElevenlabsKey}
            />
            <span className="tbm-tool__muted">
              وضعیت: {keyStatus(status?.storedElevenlabsKey, status?.elevenlabsApiKeyConfigured)}
            </span>
            {status?.storedElevenlabsKey ? (
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 12 }}>
                <input
                  type="checkbox"
                  checked={clearElevenlabsKey}
                  onChange={(event) => {
                    setClearElevenlabsKey(event.target.checked)
                    if (event.target.checked) setElevenlabsApiKey('')
                  }}
                  disabled={loading || saving}
                />
                حذف کلید ذخیره‌شده ElevenLabs
              </label>
            ) : null}
          </div>

          <div className="tbm-tool__field" style={{ marginBottom: 0 }}>
            <label htmlFor="elevenlabs-voice-id">شناسهٔ صدای ElevenLabs</label>
            <input
              id="elevenlabs-voice-id"
              type="text"
              value={elevenlabsVoiceId}
              onChange={(event) => setElevenlabsVoiceId(event.target.value)}
              placeholder="Voice ID"
              disabled={loading || saving}
              dir="ltr"
            />
            <div className="tbm-tool__row" style={{ marginTop: 8 }}>
              <button
                type="button"
                className="tbm-tool__btn"
                onClick={() => void loadElevenlabsVoices()}
                disabled={loading || saving || loadingVoices || clearElevenlabsKey}
              >
                {loadingVoices ? <Loader2 size={14} /> : <RefreshCw size={14} />}
                {loadingVoices ? 'در حال دریافت صداها…' : 'دریافت لیست صداهای ElevenLabs'}
              </button>
            </div>
            {elevenlabsVoices && elevenlabsVoices.length ? (
              <select
                aria-label="انتخاب صدای ElevenLabs"
                value={
                  elevenlabsVoices.some((voice) => voice.id === elevenlabsVoiceId)
                    ? elevenlabsVoiceId
                    : ''
                }
                onChange={(event) => {
                  if (event.target.value) setElevenlabsVoiceId(event.target.value)
                }}
                disabled={loading || saving}
                style={{ marginTop: 10 }}
              >
                <option value="">انتخاب از لیست صداها…</option>
                {elevenlabsVoices.map((voice) => (
                  <option key={voice.id} value={voice.id}>
                    {voice.name}
                    {voice.category ? ' — ' + voice.category : ''}
                  </option>
                ))}
              </select>
            ) : null}
            <span className="tbm-tool__muted">
              وضعیت: {elevenlabsVoiceId.trim() ? 'صدای گوینده انتخاب شده است' : 'صدایی انتخاب نشده'}
              {status?.elevenlabsConfigured ? ' — ElevenLabs آماده است' : ''}
            </span>
          </div>

          <div className="tbm-tool__field" style={{ marginBottom: 0 }}>
            <label htmlFor="elevenlabs-model-id">مدل صدای ElevenLabs</label>
            <input
              id="elevenlabs-model-id"
              type="text"
              value={elevenlabsModelId}
              onChange={(event) => setElevenlabsModelId(event.target.value)}
              placeholder="eleven_multilingual_v2"
              disabled={loading || saving}
              dir="ltr"
              list="elevenlabs-model-options"
            />
            <datalist id="elevenlabs-model-options">
              <option value="eleven_multilingual_v2" />
              <option value="eleven_flash_v2_5" />
              <option value="eleven_v3" />
            </datalist>
          </div>
        </div>
      </section>

      <section className="tbm-tool__panel">
        <h2>
          <KeyRound size={16} /> خلاصهٔ وضعیت
        </h2>
        <div style={{ display: 'grid', gap: 6 }}>
          <span className="tbm-tool__muted" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {status?.heygenConfigured ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
            HeyGen:{' '}
            {status?.heygenConfigured
              ? 'آماده است؛ ویدیوها با آواتار و صدای HeyGen ساخته می‌شوند' +
                (heygenVoiceId.trim() ? '' : ' (صدای گوینده خودکار از حساب HeyGen انتخاب می‌شود)')
              : 'هنوز کامل نیست (کلید API + شناسهٔ آواتار لازم است)؛ فعلاً موتور اسلایدی استفاده می‌شود'}
          </span>
          <span className="tbm-tool__muted" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {status?.elevenlabsConfigured ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
            ElevenLabs:{' '}
            {status?.elevenlabsConfigured
              ? 'آماده است؛ تا وقتی کار کند گویندگی با ElevenLabs انجام می‌شود و در صورت خطا HeyGen ادامه می‌دهد'
              : 'اختیاری و تنظیم‌نشده؛ گویندگی به‌طور کامل با صدای داخلی HeyGen انجام می‌شود'}
          </span>
        </div>
      </section>

      {error ? (
        <p className="tbm-tool__alert is-error" role="alert">
          {error}
        </p>
      ) : null}
      {notice ? <p className="tbm-tool__alert is-ok">{notice}</p> : null}

      <button
        type="button"
        className="tbm-tool__btn is-primary"
        onClick={() => void save()}
        disabled={loading || saving}
      >
        {saving ? <Loader2 size={14} /> : <Save size={14} />}
        {saving ? 'در حال ذخیره…' : 'ذخیره تنظیمات ویدیو'}
      </button>
    </main>
  )
}

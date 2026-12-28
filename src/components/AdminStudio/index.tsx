'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { CalendarClock, Check, Clock, Film, Loader2, Newspaper, RefreshCw, Sparkles, X } from 'lucide-react'

import { AdminJalaliDateTimeInput } from '@/components/AdminJalaliDateTimeInput'
import { formatJalaliDate } from '@/utilities/jalali'

type StudioKind = 'article' | 'video'
type Destination =
  | 'instagram-story'
  | 'instagram-post'
  | 'eitaa'
  | 'telegram'
  | 'telegram-story'
  | 'bale'
  | 'whatsapp'
  | 'rubika'

const DESTINATIONS: Array<{ id: Destination; label: string }> = [
  { id: 'instagram-story', label: 'استوری اینستاگرام' },
  { id: 'instagram-post', label: 'پست اینستاگرام' },
  { id: 'eitaa', label: 'کانال‌های ایتا' },
  { id: 'telegram', label: 'ربات تلگرام' },
  { id: 'telegram-story', label: 'استوری تلگرام' },
  { id: 'bale', label: 'استوری بله' },
  { id: 'whatsapp', label: 'استوری واتساپ' },
  { id: 'rubika', label: 'کانال روبیکا' },
]
const DESTINATION_IDS = DESTINATIONS.map((item) => item.id)

const readDestinations = (value: unknown): Destination[] => {
  if (!Array.isArray(value)) return [...DESTINATION_IDS]
  return DESTINATION_IDS.filter((id) => (value as unknown[]).includes(id))
}

type StudioItem = {
  id: string
  kind: StudioKind
  status: string
  prompt: string
  locale: string
  title: string
  data: Record<string, unknown>
  coverUrl?: string | null
  videoUrl?: string | null
  videoDuration?: number | null
  videoRecordId?: string | null
  postId?: string | null
  postStatus?: string | null
  postSlug?: string | null
  scheduledAt?: string | null
  appliedAt?: string | null
  error?: string | null
  createdAt: string
}

const statusLabels: Record<string, string> = {
  pending: 'در انتظار تایید شما',
  scheduled: 'زمان‌بندی شده',
  applied: 'تایید و منتشر شده',
  discarded: 'رد شده',
  failed: 'ناموفق',
}

const formatDate = (value?: string | null) => {
  if (!value) return '-'
  return formatJalaliDate(value, { includeTime: true }) || value
}

const statusClass = (status: string) => {
  if (status === 'applied') return 'is-ok'
  if (status === 'scheduled') return 'is-warn'
  if (status === 'discarded' || status === 'failed') return 'is-danger'
  return 'is-warn'
}

export default function AdminStudio() {
  const [items, setItems] = useState<StudioItem[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [kind, setKind] = useState<StudioKind>('article')
  const [prompt, setPrompt] = useState('')
  const [destinations, setDestinations] = useState<Destination[]>([...DESTINATION_IDS])
  const [scheduledAt, setScheduledAt] = useState('')
  const [busy, setBusy] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const res = await fetch('/api/admin/studio', { credentials: 'same-origin', cache: 'no-store' })
      const json = await res.json()
      if (!res.ok) throw new Error(json?.error || 'خطا در دریافت فهرست')
      setItems(Array.isArray(json.items) ? json.items : [])
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'خطا در دریافت فهرست')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const post = async (body: Record<string, unknown>, busyKey: string) => {
    setBusy(busyKey)
    setError('')
    setNotice('')
    try {
      const res = await fetch('/api/admin/studio', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json?.error || 'خطایی رخ داد.')
      return json as Record<string, unknown>
    } finally {
      setBusy('')
    }
  }

  const generate = async () => {
    if (prompt.trim().length < 8) {
      setError('لطفاً موضوع یا درخواست خود را کامل‌تر بنویسید.')
      return
    }
    try {
      const json = await post(
        {
          action: 'generate',
          kind,
          prompt,
          locale: 'fa',
          ...(kind === 'video' ? { destinations } : {}),
        },
        'generate',
      )
      if (json.duplicate) {
        setNotice('این پرامپت قبلاً استفاده شده و همان خروجی در فهرست پایین هست؛ برای جلوگیری از تکرار، خروجی جدیدی ساخته نشد.')
      } else {
        setNotice(
          kind === 'article'
            ? 'مقاله ساخته شد و در انتظار تایید شماست.'
            : 'فیلم ساخته شد و در انتظار تایید شماست.',
        )
        setPrompt('')
      }
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تولید محتوا انجام نشد.')
    }
  }

  const approve = async (item: StudioItem, schedule: string | null) => {
    try {
      await post(
        {
          action: 'approve',
          id: item.id,
          ...(schedule ? { scheduledAt: schedule } : {}),
        },
        'approve-' + item.id,
      )
      setNotice(
        schedule
          ? 'زمان انتشار ثبت شد. محتوا در تاریخ انتخابی به‌صورت خودکار منتشر می‌شود.'
          : item.kind === 'article'
            ? 'مقاله تایید و روی سایت منتشر شد.'
            : 'فیلم تایید شد و در بخش تاییدشده‌ها قابل مشاهده است.',
      )
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'عملیات انجام نشد.')
    }
  }

  const renderFilm = async (item: StudioItem) => {
    try {
      await post({ action: 'render', id: item.id }, 'render-' + item.id)
      setNotice('فیلم ساخته شد و در همین صفحه قابل مشاهده است.')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ساخت فیلم انجام نشد.')
    }
  }

  const saveTargets = async (item: StudioItem, next: Destination[]) => {
    try {
      await post({ action: 'targets', id: item.id, destinations: next }, 'targets-' + item.id)
      setItems((current) =>
        current.map((entry) =>
          entry.id === item.id
            ? { ...entry, data: { ...entry.data, destinations: next } }
            : entry,
        ),
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ذخیرهٔ مقصد انجام نشد.')
    }
  }

  const toggleItemTarget = (item: StudioItem, target: Destination) => {
    const currentTargets = readDestinations(item.data?.destinations)
    const next = currentTargets.includes(target)
      ? currentTargets.filter((entry) => entry !== target)
      : [...currentTargets, target]
    void saveTargets(item, next)
  }

  const reject = async (item: StudioItem) => {
    try {
      await post({ action: 'reject', id: item.id }, 'reject-' + item.id)
      setNotice('مورد رد شد و از فهرست انتشار خارج شد.')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'عملیات انجام نشد.')
    }
  }

  const pending = items.filter((item) => item.status === 'pending')
  const scheduled = items.filter((item) => item.status === 'scheduled')
  const done = items.filter((item) => item.status === 'applied')
  const rejected = items.filter((item) => item.status === 'discarded' || item.status === 'failed')

  const renderItem = (item: StudioItem) => {
    const data = item.data || {}
    const scenes = Array.isArray(data.scenes) ? (data.scenes as Record<string, unknown>[]) : []
    const hashtags = Array.isArray(data.hashtags) ? (data.hashtags as string[]) : []
    const localSchedule = scheduledAt
    return (
      <article className="tbm-studio__item" key={item.id}>
        <div className="tbm-studio__itemHead">
          <span className={item.kind === 'video' ? 'tbm-tool__badge is-warn' : 'tbm-tool__badge'}>
            {item.kind === 'video' ? 'ویدیو' : 'مقاله'}
          </span>
          <strong>{item.title}</strong>
          <span className={'tbm-tool__badge ' + statusClass(item.status)}>{statusLabels[item.status] || item.status}</span>
          <span className="tbm-tool__muted">{formatDate(item.createdAt)}</span>
        </div>

        <div className="tbm-studio__itemBody">
          {item.kind === 'article' ? (
            <p>{String(data.excerpt || '') || 'خلاصه‌ای ثبت نشده است.'}</p>
          ) : (
            <>
              {data.hook ? <p><b>جملهٔ شروع:</b> {String(data.hook)}</p> : null}
              {data.caption ? <p><b>کپشن:</b> {String(data.caption)}</p> : null}
              {hashtags.length ? <p><b>هشتگ‌ها:</b> {hashtags.join(' ')}</p> : null}
              {scenes.length ? (
                <ul className="tbm-studio__scenes">
                  {scenes.map((scene, index) => (
                    <li key={index}>
                      <b>صحنه {index + 1} ({String(scene.duration || 5)} ثانیه):</b>{' '}
                      {String(scene.onScreenText || '')}
                      {scene.voiceover ? ' — ' + String(scene.voiceover) : ''}
                    </li>
                  ))}
                </ul>
              ) : null}
              {data.cta ? <p><b>دعوت پایانی:</b> {String(data.cta)}</p> : null}
              {data.videoEngine ? (
                <p className="tbm-tool__muted">
                  موتور ویدیو:{' '}
                  {data.videoEngine === 'heygen' ? 'آواتار HeyGen' : 'اسلایدی'}
                  {data.videoVoiceEngine === 'elevenlabs'
                    ? ' — گوینده ElevenLabs'
                    : data.videoVoiceEngine === 'heygen'
                      ? ' — گوینده HeyGen'
                      : data.videoVoiceEngine === 'openai'
                        ? ' — گوینده OpenAI'
                        : ''}
                </p>
              ) : null}
              {data.videoProviderError ? (
                <p className="tbm-tool__muted">
                  HeyGen استفاده نشد و نسخهٔ اسلایدی ساخته شد: {String(data.videoProviderError)}
                </p>
              ) : null}
            </>
          )}
          {item.kind === 'video' && item.videoUrl ? (
            <div className="tbm-studio__video">
              <video
                controls
                playsInline
                preload="metadata"
                poster={item.coverUrl || undefined}
                src={item.videoUrl}
              />
              {item.videoDuration ? (
                <span className="tbm-tool__muted">
                  مدت فیلم: {Math.round(Number(item.videoDuration))} ثانیه
                </span>
              ) : null}
            </div>
          ) : item.coverUrl ? (
            <div className="tbm-studio__media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.coverUrl} alt={item.title} />
            </div>
          ) : null}
          {item.kind === 'video' ? (
            <div className="tbm-studio__targets">
              <span>این ویدیو برای کدام بخش‌ها ارسال شود؟</span>
              <div className="tbm-studio__targetList">
                {DESTINATIONS.map((destination) => {
                  const checked = readDestinations(data.destinations).includes(destination.id)
                  return (
                    <label key={destination.id} className={checked ? 'is-checked' : ''}>
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={busy === 'targets-' + item.id || item.status === 'applied'}
                        onChange={() => toggleItemTarget(item, destination.id)}
                      />
                      <span>{destination.label}</span>
                    </label>
                  )
                })}
              </div>
            </div>
          ) : null}
          {item.kind === 'video' && !item.videoUrl ? (
            <div className="tbm-studio__filmMissing">
              {data.videoError ? (
                <p className="tbm-tool__alert is-error">
                  ساخت خودکار فیلم انجام نشد: {String(data.videoError)}
                </p>
              ) : (
                <p className="tbm-tool__muted">فیلم این مورد هنوز ساخته نشده است.</p>
              )}
              <button
                type="button"
                className="tbm-tool__btn is-primary"
                disabled={busy === 'render-' + item.id}
                onClick={() => void renderFilm(item)}
              >
                {busy === 'render-' + item.id ? <Loader2 size={14} /> : <Film size={14} />}
                {busy === 'render-' + item.id
                  ? 'در حال ساخت فیلم… (ممکن است چند دقیقه طول بکشد)'
                  : 'ساخت و نمایش فیلم'}
              </button>
            </div>
          ) : null}
          {item.kind === 'video' && item.videoUrl && item.status === 'pending' ? (
            <p className="tbm-tool__muted">
              فیلم ساخته شده است؛ بعد از تایید، همین فیلم در بخش تاییدشده‌ها و استودیوی ویدیو برای ارسال به
              مقصدهای تیک‌خورده در دسترس است.
            </p>
          ) : null}
          {item.kind === 'video' && item.status === 'applied' && item.videoRecordId ? (
            <p>
              <Link href="/admin/video-studio" target="_blank" rel="noreferrer">
                ارسال فیلم از استودیوی ویدیو ↗
              </Link>
            </p>
          ) : null}
          {item.status === 'scheduled' ? (
            <p><b>زمان انتشار:</b> {formatDate(item.scheduledAt)}</p>
          ) : null}
          {item.status === 'applied' && item.appliedAt ? (
            <p><b>تاریخ تایید/انتشار:</b> {formatDate(item.appliedAt)}</p>
          ) : null}
          {item.postStatus === 'published' && item.postSlug ? (
            <p>
              <a href={'/fa/posts/' + item.postSlug} target="_blank" rel="noreferrer">
                مشاهده مقاله روی سایت ↗
              </a>
            </p>
          ) : null}
          {item.error ? <p className="tbm-tool__alert is-error">{item.error}</p> : null}
        </div>

        {(item.status === 'pending' || item.status === 'scheduled') && (
          <div className="tbm-studio__actions">
            {item.status === 'pending' && (
              <button
                type="button"
                className="tbm-tool__btn is-primary"
                disabled={busy === 'approve-' + item.id}
                onClick={() => void approve(item, null)}
              >
                {busy === 'approve-' + item.id ? <Loader2 size={14} /> : <Check size={14} />}
                {item.kind === 'article' ? 'تایید و انتشار فوری' : 'تایید'}
              </button>
            )}
            {item.status === 'scheduled' && (
              <button
                type="button"
                className="tbm-tool__btn is-primary"
                disabled={busy === 'approve-' + item.id}
                onClick={() => void approve(item, null)}
              >
                <Check size={14} />
                {item.kind === 'article' ? 'انتشار فوری' : 'تایید'}
              </button>
            )}
            <AdminJalaliDateTimeInput
              ariaLabel="زمان انتشار"
              value={localSchedule || ''}
              onChange={setScheduledAt}
            />
            <button
              type="button"
              className="tbm-tool__btn"
              disabled={!localSchedule || busy === 'approve-' + item.id}
              onClick={() => void approve(item, localSchedule)}
            >
              <CalendarClock size={14} />
              زمان‌بندی انتشار
            </button>
            <button
              type="button"
              className="tbm-tool__btn is-danger"
              disabled={busy === 'reject-' + item.id}
              onClick={() => void reject(item)}
            >
              <X size={14} />
              رد کردن
            </button>
          </div>
        )}
      </article>
    )
  }

  return (
    <main className="tbm-tool" dir="rtl">
      <header className="tbm-tool__hero">
        <p className="tbm-admin-dashboard__eyebrow">TBM GROUP / CONTENT STUDIO</p>
        <h1>استودیو محتوا</h1>
        <p>یک پرامپت بنویسید تا مقاله یا ویدیو ساخته شود؛ بعد از دیدن، تایید یا رد کنید و اگر خواستید زمان انتشار بدهید.</p>
      </header>

      <section className="tbm-tool__panel">
        <div className="tbm-tool__tabs" role="tablist" aria-label="نوع محتوا">
          <button
            type="button"
            className={kind === 'article' ? 'tbm-tool__tab is-active' : 'tbm-tool__tab'}
            onClick={() => setKind('article')}
          >
            <Newspaper size={14} /> مقاله برای سایت
          </button>
          <button
            type="button"
            className={kind === 'video' ? 'tbm-tool__tab is-active' : 'tbm-tool__tab'}
            onClick={() => setKind('video')}
          >
            <Film size={14} /> ویدیو برای اینستاگرام
          </button>
        </div>

        <div className="tbm-tool__field" style={{ marginTop: 14 }}>
          <label htmlFor="studio-prompt">چه محتوایی می‌خواهید؟</label>
          <textarea
            id="studio-prompt"
            rows={4}
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder={
              kind === 'article'
                ? 'مثال: راهنمای ساده انتخاب استابلایزر برای خانه و مغازه؛ چرا ولتاژ نوسان می‌کند و چه زمانی باید با پشتیبانی تماس بگیریم.'
                : 'مثال: ویدیو کوتاه دربارهٔ خطر نوسان برق برای یخچال و کولر و اینکه استابلایزر چطور کمک می‌کند.'
            }
          />
        </div>

        {kind === 'video' ? (
          <>
            <p className="tbm-tool__muted">
              فقط موضوع ویدیو را بنویسید؛ قواعد پایه، لحن، طول و دعوت پایانی از{' '}
              <Link href="/admin/video-settings">تنظیمات ویدیو</Link> خوانده می‌شود. اگر HeyGen (کلید API +
              شناسهٔ آواتار) تنظیم شده باشد، سناریو با آواتار و صدای خود HeyGen ساخته می‌شود؛ ElevenLabs
              اختیاری است و در صورت نبود حساب یا خطا، HeyGen کار را ادامه می‌دهد.
            </p>
            <div className="tbm-studio__targets">
              <span>این ویدیو برای کدام بخش‌ها ارسال شود؟</span>
              <div className="tbm-studio__targetList">
                {DESTINATIONS.map((destination) => {
                  const checked = destinations.includes(destination.id)
                  return (
                    <label key={destination.id} className={checked ? 'is-checked' : ''}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setDestinations((current) =>
                            current.includes(destination.id)
                              ? current.filter((entry) => entry !== destination.id)
                              : [...current, destination.id],
                          )
                        }
                      />
                      <span>{destination.label}</span>
                    </label>
                  )
                })}
              </div>
            </div>
          </>
        ) : null}

        <div className="tbm-tool__row">
          <button
            type="button"
            className="tbm-tool__btn is-primary"
            disabled={busy === 'generate'}
            onClick={() => void generate()}
          >
            {busy === 'generate' ? <Loader2 size={14} /> : <Sparkles size={14} />}
            {busy === 'generate'
              ? kind === 'video'
                ? 'در حال ساخت فیلم… (ممکن است تا چند دقیقه طول بکشد)'
                : 'در حال ساخت… (ممکن است تا یک دقیقه طول بکشد)'
              : 'بساز'}
          </button>
          <button type="button" className="tbm-tool__btn" onClick={() => void load()} disabled={loading}>
            <RefreshCw size={14} /> به‌روزرسانی فهرست
          </button>
        </div>

        {error ? <p className="tbm-tool__alert is-error" role="alert">{error}</p> : null}
        {notice ? <p className="tbm-tool__alert is-ok">{notice}</p> : null}
      </section>

      <section className="tbm-tool__panel">
        <h2><Clock size={16} /> در انتظار تایید شما ({pending.length})</h2>
        {loading ? <p className="tbm-tool__muted">در حال دریافت…</p> : null}
        {loadError ? <p className="tbm-tool__alert is-error">{loadError}</p> : null}
        {!loading && !pending.length ? <p className="tbm-tool__muted">چیزی در انتظار تایید نیست.</p> : null}
        {pending.map(renderItem)}
      </section>

      <section className="tbm-tool__panel">
        <h2><CalendarClock size={16} /> زمان‌بندی‌شده ({scheduled.length})</h2>
        {!scheduled.length ? <p className="tbm-tool__muted">موردی زمان‌بندی نشده است.</p> : null}
        {scheduled.map(renderItem)}
      </section>

      <section className="tbm-tool__panel">
        <h2><Check size={16} /> تاییدشده‌ها ({done.length})</h2>
        {!done.length ? <p className="tbm-tool__muted">هنوز موردی تایید نشده است.</p> : null}
        {done.map(renderItem)}
      </section>

      {rejected.length ? (
        <section className="tbm-tool__panel">
          <h2><X size={16} /> ردشده‌ها ({rejected.length})</h2>
          {rejected.map(renderItem)}
        </section>
      ) : null}
    </main>
  )
}

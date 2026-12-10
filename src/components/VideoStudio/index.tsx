'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Instagram,
  Plus,
  RefreshCw,
  Send,
  Video,
} from 'lucide-react'
import { useTranslation } from '@payloadcms/ui'

type Locale = 'fa' | 'en' | 'ar'

type VideoRow = {
  id: string | number
  title?: string | null
  slug?: string | null
  duration?: number | null
  aspectRatio?: string | null
  aiGenerated?: boolean | null
  storyEnabled?: boolean | null
  storyStatus?: string | null
  storyError?: string | null
  storyPublishedAt?: string | null
  _status?: string | null
  poster?: { url?: string | null; sizes?: { small?: { url?: string | null } } } | number | null
  video?: { url?: string | null } | number | null
}

type MarketingConfig = {
  instagram?: boolean
  serverUrl?: string
}

const copy = {
  fa: {
    eyebrow: 'TBM GROUP / VIDEO STUDIO',
    title: 'استودیوی ویدیو و استوری اینستاگرام',
    subtitle: 'ویدیوهای سایت و انتشار مستقیم آن‌ها به‌عنوان استوری اینستاگرام را از اینجا مدیریت کنید.',
    add: 'افزودن ویدیو',
    manage: 'مدیریت ویدیوها',
    refresh: 'به‌روزرسانی',
    checklistTitle: 'پیش‌نیازهای انتشار استوری',
    instagram: 'اتصال اینستاگرام',
    configured: 'متصل',
    missing: 'تنظیم نشده',
    publicUrl: 'آدرس عمومی HTTPS',
    publicUrlHint: 'اینستاگرام فایل را خودش دریافت می‌کند؛ localhost پشتیبانی نمی‌شود.',
    vertical: 'نسبت تصویر ۹:۱۶',
    verticalHint: 'ویدیوی عمودی بدون حاشیه نمایش داده می‌شود.',
    maxDuration: 'حداکثر ۶۰ ثانیه',
    maxDurationHint: 'ویدیوهای بلندتر توسط اینستاگرام رد می‌شوند.',
    listTitle: 'ویدیوها',
    empty: 'هنوز ویدیویی ثبت نشده است.',
    emptyCta: 'اولین ویدیو را اضافه کنید',
    loading: 'در حال دریافت ویدیوها…',
    unavailable: 'دریافت ویدیوها ممکن نشد.',
    publish: 'انتشار در استوری',
    publishing: 'در حال انتشار…',
    sent: 'منتشر شده',
    disable: 'استوری غیرفعال',
    draft: 'پیش‌نویس',
    failed: 'ناموفق',
    edit: 'ویرایش',
    error: 'خطا',
    instagramNotConfigured: 'برای انتشار، متغیرهای INSTAGRAM_ACCESS_TOKEN و INSTAGRAM_BUSINESS_ACCOUNT_ID را تنظیم کنید.',
    tooLong: 'برای استوری باید حداکثر ۶۰ ثانیه باشد.',
    notPublic: 'آدرس ویدیو باید عمومی و HTTPS باشد.',
    notVertical: 'نسبت تصویر برای استوری ۹:۱۶ نیست؛ ممکن است بریده شود.',
    confirmPublished: 'این ویدیو قبلاً استوری شده است.',
    publishSuccess: 'استوری با موفقیت منتشر شد.',
    note: 'انتشار استوری از طریق Instagram Graph API انجام می‌شود و به اکانت حرفه‌ای متصل به صفحهٔ فیسبوک با دسترسی instagram_content_publish نیاز دارد.',
  },
  en: {
    eyebrow: 'TBM GROUP / VIDEO STUDIO',
    title: 'Video studio and Instagram stories',
    subtitle: 'Manage website videos and publish them directly as Instagram stories.',
    add: 'Add video',
    manage: 'Manage videos',
    refresh: 'Refresh',
    checklistTitle: 'Story publishing requirements',
    instagram: 'Instagram connection',
    configured: 'Connected',
    missing: 'Not configured',
    publicUrl: 'Public HTTPS URL',
    publicUrlHint: 'Instagram fetches the file itself; localhost is not supported.',
    vertical: '9:16 aspect ratio',
    verticalHint: 'Vertical video appears without letterboxing.',
    maxDuration: 'Up to 60 seconds',
    maxDurationHint: 'Longer videos are rejected by Instagram.',
    listTitle: 'Videos',
    empty: 'No videos yet.',
    emptyCta: 'Add the first video',
    loading: 'Loading videos…',
    unavailable: 'Could not load videos.',
    publish: 'Publish as story',
    publishing: 'Publishing…',
    sent: 'Published',
    disable: 'Story disabled',
    draft: 'Draft',
    failed: 'Failed',
    edit: 'Edit',
    error: 'Error',
    instagramNotConfigured: 'Set INSTAGRAM_ACCESS_TOKEN and INSTAGRAM_BUSINESS_ACCOUNT_ID to enable publishing.',
    tooLong: 'Stories must be 60 seconds or shorter.',
    notPublic: 'The video URL must be public and HTTPS.',
    notVertical: 'The aspect ratio is not 9:16; the story may be cropped.',
    confirmPublished: 'This video was already published as a story.',
    publishSuccess: 'Story published successfully.',
    note: 'Stories are published through the Instagram Graph API and require a professional account linked to a Facebook Page with instagram_content_publish permission.',
  },
  ar: {
    eyebrow: 'TBM GROUP / VIDEO STUDIO',
    title: 'استوديو الفيديو وقصص إنستغرام',
    subtitle: 'أدِر فيديوهات الموقع وانشرها مباشرة كقصص إنستغرام.',
    add: 'إضافة فيديو',
    manage: 'إدارة الفيديوهات',
    refresh: 'تحديث',
    checklistTitle: 'متطلبات نشر القصة',
    instagram: 'اتصال إنستغرام',
    configured: 'متصل',
    missing: 'غير مهيأ',
    publicUrl: 'رابط HTTPS عام',
    publicUrlHint: 'إنستغرام يجلب الملف بنفسه؛ localhost غير مدعوم.',
    vertical: 'نسبة 9:16',
    verticalHint: 'الفيديو العمودي يظهر دون حواف.',
    maxDuration: 'حتى 60 ثانية',
    maxDurationHint: 'الفيديوهات الأطول يرفضها إنستغرام.',
    listTitle: 'الفيديوهات',
    empty: 'لا توجد فيديوهات بعد.',
    emptyCta: 'أضف أول فيديو',
    loading: 'جارٍ تحميل الفيديوهات…',
    unavailable: 'تعذر تحميل الفيديوهات.',
    publish: 'نشر كقصة',
    publishing: 'جارٍ النشر…',
    sent: 'تم النشر',
    disable: 'القصة معطلة',
    draft: 'مسودة',
    failed: 'فشل',
    edit: 'تعديل',
    error: 'خطأ',
    instagramNotConfigured: 'قم بتهيئة INSTAGRAM_ACCESS_TOKEN وINSTAGRAM_BUSINESS_ACCOUNT_ID للنشر.',
    tooLong: 'يجب ألا تتجاوز القصة 60 ثانية.',
    notPublic: 'يجب أن يكون رابط الفيديو عاماً وHTTPS.',
    notVertical: 'النسبة ليست 9:16؛ قد تُقتطع القصة.',
    confirmPublished: 'نُشر هذا الفيديو كقصة سابقاً.',
    publishSuccess: 'تم نشر القصة بنجاح.',
    note: 'يتم النشر عبر Instagram Graph API ويتطلب حساباً احترافياً مرتبطاً بصفحة فيسبوك مع صلاحية instagram_content_publish.',
  },
} as const

const posterUrl = (poster: VideoRow['poster']): string | null => {
  if (!poster || typeof poster !== 'object') return null
  return poster.sizes?.small?.url || poster.url || null
}

export default function VideoStudio() {
  const { i18n } = useTranslation()
  const locale = ((i18n.language || 'fa').split('-')[0] || 'fa') as Locale
  const t = copy[locale] ?? copy.fa
  const rtl = locale !== 'en'

  const [config, setConfig] = useState<MarketingConfig | null>(null)
  const [videos, setVideos] = useState<VideoRow[]>([])
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [messages, setMessages] = useState<Record<string, { kind: 'ok' | 'error'; text: string }>>({})

  const load = useCallback(async () => {
    setState('loading')
    try {
      const [configResponse, videosResponse] = await Promise.all([
        fetch('/api/marketing/config', { credentials: 'same-origin', cache: 'no-store' }),
        fetch('/api/videos?limit=60&depth=1&sort=-createdAt&draft=true&locale=fa', {
          credentials: 'same-origin',
          cache: 'no-store',
        }),
      ])

      if (configResponse.ok) setConfig((await configResponse.json()) as MarketingConfig)
      if (!videosResponse.ok) throw new Error('videos')
      const data = (await videosResponse.json()) as { docs?: VideoRow[] }
      setVideos(Array.isArray(data.docs) ? data.docs : [])
      setState('ready')
    } catch {
      setState('error')
    }
  }, [])

  useEffect(() => {
    // The loader updates state only after its async requests resolve.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load()
  }, [load])

  const publish = async (video: VideoRow) => {
    const key = String(video.id)
    setBusyId(key)
    try {
      const response = await fetch('/api/instagram/story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ videoId: video.id }),
      })
      const result = (await response.json().catch(() => ({}))) as {
        published?: boolean
        error?: string
      }
      if (!response.ok || !result.published) {
        setMessages((current) => ({
          ...current,
          [key]: { kind: 'error', text: result.error || t.error },
        }))
      } else {
        setMessages((current) => ({ ...current, [key]: { kind: 'ok', text: t.publishSuccess } }))
        await load()
      }
    } catch {
      setMessages((current) => ({ ...current, [key]: { kind: 'error', text: t.error } }))
    } finally {
      setBusyId(null)
    }
  }

  const localDomain = Boolean(config?.serverUrl && /(?:localhost|127\.0\.0\.1)/i.test(config.serverUrl))
  const instagramReady = Boolean(config?.instagram)

  return (
    <main className="tbm-video-studio" dir={rtl ? 'rtl' : 'ltr'}>
      <header className="tbm-marketing-tools__hero">
        <p className="tbm-admin-dashboard__eyebrow">{t.eyebrow}</p>
        <h1>{t.title}</h1>
        <p>{t.subtitle}</p>
        <div className="tbm-video-studio__actions">
          <Link href="/admin/collections/videos/create" className="is-primary">
            <Plus size={14} />{t.add}
          </Link>
          <Link href="/admin/collections/videos">
            <Video size={14} />{t.manage}
          </Link>
          <button type="button" onClick={() => void load()}>
            <RefreshCw size={14} />{t.refresh}
          </button>
        </div>
      </header>

      <section className="tbm-marketing-tools__panel">
        <div className="tbm-marketing-tools__panelHead">
          <div>
            <h2><Instagram size={16} />{t.checklistTitle}</h2>
            <p>{t.note}</p>
          </div>
        </div>

        <div className="tbm-status-grid">
          <div className={instagramReady ? 'tbm-status is-on' : 'tbm-status'}>
            {instagramReady ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
            <span>{t.instagram}</span>
            <b>{instagramReady ? t.configured : t.missing}</b>
          </div>
          <div className={localDomain ? 'tbm-status' : 'tbm-status is-on'}>
            {localDomain ? <AlertCircle size={15} /> : <CheckCircle2 size={15} />}
            <span>{t.publicUrl}</span>
            <b>{config?.serverUrl || '—'}</b>
          </div>
          <div className="tbm-status is-on">
            <CheckCircle2 size={15} />
            <span>{t.vertical}</span>
            <b>9:16</b>
          </div>
          <div className="tbm-status is-on">
            <CheckCircle2 size={15} />
            <span>{t.maxDuration}</span>
            <b>≤ 60</b>
          </div>
        </div>

        <p className="tbm-marketing-tools__note">
          {t.publicUrlHint} {t.maxDurationHint}
          {!instagramReady ? ' ' + t.instagramNotConfigured : ''}
        </p>
      </section>

      <section className="tbm-marketing-tools__panel">
        <div className="tbm-marketing-tools__panelHead">
          <div>
            <h2><Video size={16} />{t.listTitle}</h2>
          </div>
        </div>

        {state === 'loading' && <p className="tbm-admin-sales__state">{t.loading}</p>}
        {state === 'error' && <p className="tbm-admin-sales__state" role="alert">{t.unavailable}</p>}

        {state === 'ready' && videos.length === 0 && (
          <div className="tbm-video-studio__empty">
            <p>{t.empty}</p>
            <Link href="/admin/collections/videos/create">{t.emptyCta} ↗</Link>
          </div>
        )}

        {videos.length > 0 && (
          <div className="tbm-video-list">
            {videos.map((video) => {
              const key = String(video.id)
              const thumb = posterUrl(video.poster)
              const tooLong = Number(video.duration || 0) > 60
              const notVertical = (video.aspectRatio || '') !== '9:16'
              const sent = video.storyStatus === 'sent'
              const disabled =
                busyId === key ||
                !instagramReady ||
                !video.storyEnabled ||
                video._status !== 'published' ||
                tooLong ||
                sent
              const message = messages[key]

              return (
                <article className="tbm-video-row" key={key}>
                  <div className="tbm-video-row__thumb">
                    {thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={thumb} alt="" />
                    ) : (
                      <span>▶</span>
                    )}
                  </div>
                  <div className="tbm-video-row__body">
                    <div className="tbm-video-row__title">
                      <strong>{video.title || video.slug}</strong>
                      {video.aiGenerated ? <em>AI</em> : null}
                    </div>
                    <div className="tbm-video-row__meta">
                      <span><Clock size={12} />{Number(video.duration || 0)}s</span>
                      <span>{video.aspectRatio}</span>
                      <span>{video._status === 'published' ? 'Published' : t.draft}</span>
                      {sent ? <span className="is-sent">{t.sent}</span> : null}
                      {video.storyError ? <span className="is-error">{video.storyError}</span> : null}
                    </div>
                    {tooLong ? <small className="tbm-video-row__warn">{t.tooLong}</small> : null}
                    {notVertical ? <small className="tbm-video-row__warn">{t.notVertical}</small> : null}
                    {message ? (
                      <small className={message.kind === 'ok' ? 'tbm-video-row__ok' : 'tbm-video-row__warn'}>
                        {message.text}
                      </small>
                    ) : null}
                  </div>
                  <div className="tbm-video-row__actions">
                    <Link href={'/admin/collections/videos/' + video.id}>{t.edit}</Link>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => void publish(video)}
                      title={!instagramReady ? t.instagramNotConfigured : undefined}
                    >
                      <Send size={13} />
                      {busyId === key ? t.publishing : sent ? t.sent : !video.storyEnabled ? t.disable : t.publish}
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </main>
  )
}

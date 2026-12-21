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

type ChannelId = 'rubika' | 'bale' | 'eitaa' | 'telegram' | 'telegram-story' | 'whatsapp'
type Target = 'instagram-story' | 'instagram-post' | ChannelId
const CHANNEL_IDS: ChannelId[] = ['rubika', 'bale', 'eitaa', 'telegram', 'telegram-story', 'whatsapp']
const TARGETS: Target[] = [
  'instagram-story',
  'instagram-post',
  'eitaa',
  'telegram',
  'telegram-story',
  'bale',
  'whatsapp',
  'rubika',
]

const targetField = (target: Target): keyof VideoRow => {
  if (target === 'instagram-story') return 'storyEnabled'
  if (target === 'instagram-post') return 'postEnabled'
  if (target === 'rubika') return 'destinationRubika'
  if (target === 'bale') return 'destinationBale'
  if (target === 'eitaa') return 'destinationEitaa'
  if (target === 'telegram') return 'destinationTelegram'
  if (target === 'telegram-story') return 'destinationTelegramStory'
  return 'destinationWhatsapp'
}

type ChannelDelivery = {
  status?: string | null
  messageId?: string | null
  error?: string | null
  publishedAt?: string | null
  lastAttemptAt?: string | null
}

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
  instagramCaption?: string | null
  postEnabled?: boolean | null
  postStatus?: string | null
  postError?: string | null
  postPublishedAt?: string | null
  destinationEitaa?: boolean | null
  destinationTelegram?: boolean | null
  destinationTelegramStory?: boolean | null
  destinationBale?: boolean | null
  destinationWhatsapp?: boolean | null
  destinationRubika?: boolean | null
  channelDeliveries?: Record<string, ChannelDelivery | null> | null
  _status?: string | null
  poster?: { url?: string | null; sizes?: { small?: { url?: string | null } } } | number | null
  video?: { url?: string | null } | number | null
}

type MarketingConfig = {
  instagram?: boolean
  channels?: Partial<Record<ChannelId, boolean>>
  serverUrl?: string
}

const copy = {
  fa: {
    eyebrow: 'TBM GROUP / VIDEO STUDIO',
    title: 'استودیوی ویدیو، اینستاگرام و کانال‌ها',
    subtitle: 'ویدیوهای سایت را مدیریت کنید، مقصد هر ویدیو را تیک بزنید و آن را در استوری یا پست اینستاگرام و کانال‌های ایتا، ربات و استوری تلگرام، بله، واتساپ و روبیکا منتشر کنید.',
    add: 'افزودن ویدیو',
    manage: 'مدیریت ویدیوها',
    refresh: 'به‌روزرسانی',
    checklistTitle: 'پیش‌نیازهای انتشار',
    instagram: 'اتصال اینستاگرام',
    configured: 'متصل',
    missing: 'تنظیم نشده',
    publicUrl: 'آدرس عمومی HTTPS',
    publicUrlHint: 'اینستاگرام فایل را خودش دریافت می‌کند؛ localhost پشتیبانی نمی‌شود.',
    vertical: 'نسبت تصویر ۹:۱۶',
    verticalHint: 'ویدیوی عمودی بدون حاشیه نمایش داده می‌شود.',
    maxDuration: 'حداکثر ۶۰ ثانیه',
    maxDurationHint: 'ویدیوهای بلندتر برای استوری توسط اینستاگرام رد می‌شوند.',
    listTitle: 'ویدیوها',
    empty: 'هنوز ویدیویی ثبت نشده است.',
    emptyCta: 'اولین ویدیو را اضافه کنید',
    loading: 'در حال دریافت ویدیوها…',
    unavailable: 'دریافت ویدیوها ممکن نشد.',
    publish: 'انتشار در استوری',
    publishing: 'در حال انتشار…',
    sent: 'منتشر شده',
    disable: 'استوری غیرفعال',
    postPublish: 'انتشار به‌عنوان پست',
    postSentLabel: 'پست منتشر شده',
    postDisable: 'پست غیرفعال',
    postSuccess: 'پست اینستاگرام با موفقیت منتشر شد.',
    channelTitle: 'ارسال به کانال‌ها:',
    destinationsTitle: 'مقاصد ارسال (تیک بزنید):',
    sendSelected: 'ارسال به مقاصد تیک‌خورده',
    sendingSelected: 'در حال ارسال به مقاصد…',
    selectDestination: 'حداقل یک مقصدِ فعال را تیک بزنید.',
    targetSaveError: 'ذخیرهٔ انتخاب مقصد ممکن نشد.',
    instagramStory: 'استوری اینستاگرام',
    instagramPost: 'پست اینستاگرام',
    channelSuccess: 'در کانال با موفقیت منتشر شد.',
    channelNotConfigured: 'این کانال در تنظیمات محیطی فعال نشده است.',
    channelFailed: 'خطای کانال:',
    draft: 'پیش‌نویس',
    failed: 'ناموفق',
    edit: 'ویرایش',
    error: 'خطا',
    instagramNotConfigured: 'برای انتشار، متغیرهای INSTAGRAM_ACCESS_TOKEN و INSTAGRAM_BUSINESS_ACCOUNT_ID را تنظیم کنید.',
    tooLong: 'برای استوری باید حداکثر ۶۰ ثانیه باشد.',
    postTooLong: 'برای پست/ریلز اینستاگرام باید حداکثر ۱۵ دقیقه باشد.',
    notPublic: 'آدرس ویدیو باید عمومی و HTTPS باشد.',
    notVertical: 'نسبت تصویر برای استوری ۹:۱۶ نیست؛ ممکن است بریده شود.',
    confirmPublished: 'این ویدیو قبلاً استوری شده است.',
    publishSuccess: 'استوری با موفقیت منتشر شد.',
    note: 'استوری و پست از طریق Instagram Graph API منتشر می‌شوند و به اکانت حرفه‌ای متصل به صفحهٔ فیسبوک با دسترسی instagram_content_publish نیاز دارند. ایتا از طریق EitaaYar، تلگرام با ربات، استوری تلگرام با متد postStory (نیازمند اتصال Business و دسترسی can_manage_stories)، بله از طریق ربات و واتساپ با WhatsApp Cloud API ارسال می‌شود؛ برای واتساپ استوری/کانال API رسمی وجود ندارد و پیام به شماره‌های تنظیم‌شده می‌رود. برای هر ویدیو فقط مقصدهایی که تیک خورده‌اند ارسال می‌شوند.',
    rubika: 'روبیکا',
    bale: 'بله',
    eitaa: 'ایتا',
    telegram: 'تلگرام',
    'telegram-story': 'استوری تلگرام',
    whatsapp: 'واتساپ',
  },
  en: {
    eyebrow: 'TBM GROUP / VIDEO STUDIO',
    title: 'Video studio, Instagram and channels',
    subtitle: 'Manage website videos, tick each video destination, and publish them as Instagram stories or posts and to Eitaa, Telegram bot and story, Bale, WhatsApp and Rubika channels.',
    add: 'Add video',
    manage: 'Manage videos',
    refresh: 'Refresh',
    checklistTitle: 'Publishing requirements',
    instagram: 'Instagram connection',
    configured: 'Connected',
    missing: 'Not configured',
    publicUrl: 'Public HTTPS URL',
    publicUrlHint: 'Instagram fetches the file itself; localhost is not supported.',
    vertical: '9:16 aspect ratio',
    verticalHint: 'Vertical video appears without letterboxing.',
    maxDuration: 'Up to 60 seconds',
    maxDurationHint: 'Longer videos are rejected by Instagram for stories.',
    listTitle: 'Videos',
    empty: 'No videos yet.',
    emptyCta: 'Add the first video',
    loading: 'Loading videos…',
    unavailable: 'Could not load videos.',
    publish: 'Publish as story',
    publishing: 'Publishing…',
    sent: 'Published',
    disable: 'Story disabled',
    postPublish: 'Publish as post',
    postSentLabel: 'Post published',
    postDisable: 'Post disabled',
    postSuccess: 'Instagram post published successfully.',
    channelTitle: 'Send to channels:',
    destinationsTitle: 'Destinations (tick to enable):',
    sendSelected: 'Send to ticked destinations',
    sendingSelected: 'Sending to destinations…',
    selectDestination: 'Tick at least one enabled destination.',
    targetSaveError: 'Could not save the destination selection.',
    instagramStory: 'Instagram story',
    instagramPost: 'Instagram post',
    channelSuccess: 'Published to the channel successfully.',
    channelNotConfigured: 'This channel is not configured in the environment.',
    channelFailed: 'Channel error:',
    draft: 'Draft',
    failed: 'Failed',
    edit: 'Edit',
    error: 'Error',
    instagramNotConfigured: 'Set INSTAGRAM_ACCESS_TOKEN and INSTAGRAM_BUSINESS_ACCOUNT_ID to enable publishing.',
    tooLong: 'Stories must be 60 seconds or shorter.',
    postTooLong: 'Instagram posts/Reels must be 15 minutes or shorter.',
    notPublic: 'The video URL must be public and HTTPS.',
    notVertical: 'The aspect ratio is not 9:16; the story may be cropped.',
    confirmPublished: 'This video was already published as a story.',
    publishSuccess: 'Story published successfully.',
    note: 'Stories and posts are published through the Instagram Graph API and require a professional account linked to a Facebook Page with instagram_content_publish permission. Eitaa uses EitaaYar, Telegram uses the bot API, Telegram story uses postStory (requires a Business connection and can_manage_stories right), Bale uses its bot API and WhatsApp uses the WhatsApp Cloud API; WhatsApp has no official Status/Channel posting API, so messages go to configured numbers. Only ticked destinations are sent for each video.',
    rubika: 'Rubika',
    bale: 'Bale',
    eitaa: 'Eitaa',
    telegram: 'Telegram',
    'telegram-story': 'Telegram story',
    whatsapp: 'WhatsApp',
  },
  ar: {
    eyebrow: 'TBM GROUP / VIDEO STUDIO',
    title: 'استوديو الفيديو وإنستغرام والقنوات',
    subtitle: 'أدِر فيديوهات الموقع وحدد وجهة كل فيديو وانشره كقصة أو منشور إنستغرام وعلى قنوات إيتا وبوت وقصة تلغرام وبله وواتساب وروبيكا.',
    add: 'إضافة فيديو',
    manage: 'إدارة الفيديوهات',
    refresh: 'تحديث',
    checklistTitle: 'متطلبات النشر',
    instagram: 'اتصال إنستغرام',
    configured: 'متصل',
    missing: 'غير مهيأ',
    publicUrl: 'رابط HTTPS عام',
    publicUrlHint: 'إنستغرام يجلب الملف بنفسه؛ localhost غير مدعوم.',
    vertical: 'نسبة 9:16',
    verticalHint: 'الفيديو العمودي يظهر دون حواف.',
    maxDuration: 'حتى 60 ثانية',
    maxDurationHint: 'الفيديوهات الأطول يرفضها إنستغرام للقصص.',
    listTitle: 'الفيديوهات',
    empty: 'لا توجد فيديوهات بعد.',
    emptyCta: 'أضف أول فيديو',
    loading: 'جارٍ تحميل الفيديوهات…',
    unavailable: 'تعذر تحميل الفيديوهات.',
    publish: 'نشر كقصة',
    publishing: 'جارٍ النشر…',
    sent: 'تم النشر',
    disable: 'القصة معطلة',
    postPublish: 'نشر كمنشور',
    postSentLabel: 'تم نشر المنشور',
    postDisable: 'المنشور معطل',
    postSuccess: 'تم نشر منشور إنستغرام بنجاح.',
    channelTitle: 'الإرسال إلى القنوات:',
    destinationsTitle: 'وجهات الإرسال (حدد ما تريد):',
    sendSelected: 'إرسال إلى الوجهات المحددة',
    sendingSelected: 'جارٍ الإرسال إلى الوجهات…',
    selectDestination: 'حدد وجهة واحدة مفعّلة على الأقل.',
    targetSaveError: 'تعذر حفظ اختيار الوجهة.',
    instagramStory: 'قصة إنستغرام',
    instagramPost: 'منشور إنستغرام',
    channelSuccess: 'تم النشر في القناة بنجاح.',
    channelNotConfigured: 'هذه القناة غير مهيأة في إعدادات البيئة.',
    channelFailed: 'خطأ القناة:',
    draft: 'مسودة',
    failed: 'فشل',
    edit: 'تعديل',
    error: 'خطأ',
    instagramNotConfigured: 'قم بتهيئة INSTAGRAM_ACCESS_TOKEN وINSTAGRAM_BUSINESS_ACCOUNT_ID للنشر.',
    tooLong: 'يجب ألا تتجاوز القصة 60 ثانية.',
    postTooLong: 'يجب ألا يتجاوز منشور/ريلز إنستغرام 15 دقيقة.',
    notPublic: 'يجب أن يكون رابط الفيديو عاماً وHTTPS.',
    notVertical: 'النسبة ليست 9:16؛ قد تُقتطع القصة.',
    confirmPublished: 'نُشر هذا الفيديو كقصة سابقاً.',
    publishSuccess: 'تم نشر القصة بنجاح.',
    note: 'تُنشر القصص والمنشورات عبر Instagram Graph API وتتطلب حساباً احترافياً مرتبطاً بصفحة فيسبوك مع صلاحية instagram_content_publish. تُستخدم EitaaYar لإيتا وواجهة البوت لتلغرام وpostStory لقصة تلغرام (يتطلب اتصال Business وصلاحية can_manage_stories) وبله وWhatsApp Cloud API لواتساب؛ لا يوفر واتساب واجهة رسمية للنشر في الحالة أو القناة، لذلك تُرسل الرسائل إلى الأرقام المهيأة. يُرسل لكل فيديو فقط إلى الوجهات المحددة.',
    rubika: 'روبيكا',
    bale: 'بله',
    eitaa: 'إيتا',
    telegram: 'تلغرام',
    'telegram-story': 'قصة تلغرام',
    whatsapp: 'واتساب',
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
  const [busyKey, setBusyKey] = useState<string | null>(null)
  const [savingTarget, setSavingTarget] = useState<string | null>(null)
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

  const successText = (target: Target) =>
    target === 'instagram-post'
      ? t.postSuccess
      : target === 'instagram-story'
        ? t.publishSuccess
        : t.channelSuccess

  const toggleTarget = async (video: VideoRow, target: Target, enabled: boolean) => {
    const key = String(video.id)
    const field = targetField(target)
    setSavingTarget(key + ':' + target)
    try {
      const response = await fetch('/api/social/targets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ videoId: video.id, target, enabled }),
      })
      if (!response.ok) throw new Error('target')
      setVideos((current) =>
        current.map((item) => (String(item.id) === key ? { ...item, [field]: enabled } : item)),
      )
      setMessages((current) => {
        const next = { ...current }
        delete next[key]
        return next
      })
    } catch {
      setMessages((current) => ({
        ...current,
        [key]: { kind: 'error', text: t.targetSaveError },
      }))
    } finally {
      setSavingTarget(null)
    }
  }

  const publishSelected = async (video: VideoRow) => {
    const key = String(video.id)
    const selected = TARGETS.filter(
      (target) => video[targetField(target)] !== false && canSend(video, target),
    )

    if (selected.length === 0) {
      setMessages((current) => ({
        ...current,
        [key]: { kind: 'error', text: t.selectDestination },
      }))
      return
    }

    setBusyKey(key + ':selected')
    const results: string[] = []
    let allOk = true
    try {
      for (const target of selected) {
        try {
          const response = await fetch('/api/social/publish', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({ videoId: video.id, target }),
          })
          const result = (await response.json().catch(() => ({}))) as {
            published?: boolean
            error?: string
          }
          if (!response.ok || !result.published) {
            allOk = false
            results.push(targetLabel(target) + ': ' + (result.error || t.error))
          } else {
            results.push(targetLabel(target) + ': ' + successText(target))
          }
        } catch {
          allOk = false
          results.push(targetLabel(target) + ': ' + t.error)
        }
      }
      setMessages((current) => ({
        ...current,
        [key]: { kind: allOk ? 'ok' : 'error', text: results.join(' | ') },
      }))
      await load()
    } finally {
      setBusyKey(null)
    }
  }

  const localDomain = Boolean(config?.serverUrl && /(?:localhost|127\.0\.0\.1)/i.test(config.serverUrl))
  const instagramReady = Boolean(config?.instagram)
  const channelReady = (id: ChannelId) => Boolean(config?.channels?.[id])
  const channelLabel = (id: ChannelId) => t[id]
  const targetLabel = (target: Target) =>
    target === 'instagram-story'
      ? t.instagramStory
      : target === 'instagram-post'
        ? t.instagramPost
        : channelLabel(target)
  const canSend = (video: VideoRow, target: Target) => {
    if (video._status !== 'published') return false
    if (target === 'instagram-story') {
      return (
        instagramReady &&
        video.storyEnabled !== false &&
        video.storyStatus !== 'sent' &&
        Number(video.duration || 0) <= 60
      )
    }
    if (target === 'instagram-post') {
      return (
        instagramReady &&
        video.postEnabled !== false &&
        video.postStatus !== 'sent' &&
        Number(video.duration || 0) <= 900
      )
    }
    return channelReady(target)
  }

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
          {CHANNEL_IDS.map((id) => (
            <div key={id} className={channelReady(id) ? 'tbm-status is-on' : 'tbm-status'}>
              {channelReady(id) ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
              <span>{channelLabel(id)}</span>
              <b>{channelReady(id) ? t.configured : t.missing}</b>
            </div>
          ))}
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
              const postTooLong = Number(video.duration || 0) > 900
              const notVertical = (video.aspectRatio || '') !== '9:16'
              const draft = video._status !== 'published'
              const sent = video.storyStatus === 'sent'
              const postSent = video.postStatus === 'sent'
              const busy = busyKey !== null
              const sendableSelected = TARGETS.some(
                (target) => video[targetField(target)] !== false && canSend(video, target),
              )
              const message = messages[key]
              const failedChannels = Object.entries(video.channelDeliveries || {}).filter(
                ([, delivery]) => delivery?.status === 'failed',
              )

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
                      <span>{draft ? t.draft : 'Published'}</span>
                      {sent ? <span className="is-sent">{t.sent}</span> : null}
                      {postSent ? <span className="is-sent">{t.postSentLabel}</span> : null}
                      {video.storyError ? <span className="is-error">{video.storyError}</span> : null}
                      {video.postError ? <span className="is-error">{video.postError}</span> : null}
                    </div>
                    {tooLong ? <small className="tbm-video-row__warn">{t.tooLong}</small> : null}
                    {postTooLong ? <small className="tbm-video-row__warn">{t.postTooLong}</small> : null}
                    {notVertical ? <small className="tbm-video-row__warn">{t.notVertical}</small> : null}
                    {video.instagramCaption ? (
                      <small className="tbm-video-row__caption">{video.instagramCaption}</small>
                    ) : null}
                    <div className="tbm-video-row__targets">
                      <span>{t.destinationsTitle}</span>
                      <div className="tbm-video-row__targetList">
                        {TARGETS.map((target) => {
                          const checked = video[targetField(target)] !== false
                          const isChannel = target !== 'instagram-story' && target !== 'instagram-post'
                          const delivery = isChannel
                            ? video.channelDeliveries?.[target as ChannelId]
                            : null
                          const done =
                            target === 'instagram-story'
                              ? sent
                              : target === 'instagram-post'
                                ? postSent
                                : delivery?.status === 'sent'
                          const ready =
                            target === 'instagram-story' || target === 'instagram-post'
                              ? instagramReady
                              : channelReady(target as ChannelId)
                          return (
                            <label
                              key={target}
                              className={checked ? 'is-checked' : ''}
                              title={
                                !ready
                                  ? target === 'instagram-story' || target === 'instagram-post'
                                    ? t.instagramNotConfigured
                                    : t.channelNotConfigured
                                  : undefined
                              }
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                disabled={busy || savingTarget === key + ':' + target}
                                onChange={(event) =>
                                  void toggleTarget(video, target, event.target.checked)
                                }
                              />
                              <span>
                                {targetLabel(target)}
                                {done ? ' ✓' : ''}
                              </span>
                            </label>
                          )
                        })}
                      </div>
                    </div>
                    {failedChannels.length > 0 ? (
                      <small className="tbm-video-row__warn">
                        {t.channelFailed}{' '}
                        {failedChannels
                          .map(
                            ([id, delivery]) =>
                              channelLabel(id as ChannelId) + ': ' + (delivery?.error || t.failed),
                          )
                          .join(' | ')}
                      </small>
                    ) : null}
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
                      disabled={busy || savingTarget !== null || draft || !sendableSelected}
                      onClick={() => void publishSelected(video)}
                      title={
                        !sendableSelected
                          ? draft
                            ? t.draft
                            : t.selectDestination
                          : undefined
                      }
                    >
                      <Send size={13} />
                      {busyKey === key + ':selected' ? t.sendingSelected : t.sendSelected}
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

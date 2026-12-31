'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  CalendarClock,
  Check,
  Clock,
  Film,
  Loader2,
  Newspaper,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { useUploadHandlers } from '@payloadcms/ui'

import { AdminJalaliDateTimeInput } from '@/components/AdminJalaliDateTimeInput'
import { formatJalaliDate } from '@/utilities/jalali'

type StudioKind = 'article' | 'video'
type StudioTab = StudioKind | 'upload'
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
  videoMimeType?: string | null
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

const aspectRatioFromSize = (width: number, height: number) => {
  const ratio = width > 0 && height > 0 ? width / height : 0
  return ratio >= 1.2 ? '16:9' : ratio >= 0.95 ? '1:1' : ratio >= 0.79 ? '4:5' : '9:16'
}

export default function AdminStudio() {
  const { getUploadHandler } = useUploadHandlers()
  const [items, setItems] = useState<StudioItem[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [tab, setTab] = useState<StudioTab>('article')
  const [prompt, setPrompt] = useState('')
  const [destinations, setDestinations] = useState<Destination[]>([...DESTINATION_IDS])
  const [scheduledAt, setScheduledAt] = useState('')
  const [busy, setBusy] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [uploadFile, setUploadFile] = useState<File | null>(null)
  const [uploadPreviewUrl, setUploadPreviewUrl] = useState('')
  const [uploadTitle, setUploadTitle] = useState('')
  const [uploadCaption, setUploadCaption] = useState('')
  const [uploadDuration, setUploadDuration] = useState(0)
  const [uploadAspectRatio, setUploadAspectRatio] = useState('9:16')
  const [uploadMetaError, setUploadMetaError] = useState('')
  const uploadObjectUrlRef = useRef('')

  useEffect(
    () => () => {
      if (uploadObjectUrlRef.current) URL.revokeObjectURL(uploadObjectUrlRef.current)
    },
    [],
  )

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
    if (tab === 'upload') return
    if (prompt.trim().length < 8) {
      setError('لطفاً موضوع یا درخواست خود را کامل‌تر بنویسید.')
      return
    }
    try {
      const json = await post(
        {
          action: 'generate',
          kind: tab,
          prompt,
          locale: 'fa',
          ...(tab === 'video' ? { destinations } : {}),
        },
        'generate',
      )
      if (json.duplicate) {
        setNotice('این پرامپت قبلاً استفاده شده و همان خروجی در فهرست پایین هست؛ برای جلوگیری از تکرار، خروجی جدیدی ساخته نشد.')
      } else {
        setNotice(
          tab === 'article'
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

  const remove = async (item: StudioItem) => {
    const isImage =
      item.kind === 'video' &&
      (item.videoMimeType?.startsWith('image/') || item.data?.mediaKind === 'image')
    const label = item.kind === 'article' ? 'مقاله' : isImage ? 'عکس' : 'ویدیو'
    const confirmed = window.confirm(
      `${label} «${item.title}» برای همیشه از سایت و فهرست حذف شود؟ این کار قابل بازگشت نیست.`,
    )
    if (!confirmed) return
    try {
      await post({ action: 'delete', id: item.id }, 'delete-' + item.id)
      setNotice(`${label} حذف شد.`)
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حذف انجام نشد.')
    }
  }

  const clearUploadFile = () => {
    if (uploadObjectUrlRef.current) {
      URL.revokeObjectURL(uploadObjectUrlRef.current)
      uploadObjectUrlRef.current = ''
    }
    setUploadFile(null)
    setUploadPreviewUrl('')
    setUploadDuration(0)
    setUploadAspectRatio('9:16')
    setUploadMetaError('')
  }

  const pickUploadFile = (file: File | null) => {
    setError('')
    setNotice('')
    setUploadMetaError('')
    clearUploadFile()
    if (!file) return
    const isVideo = file.type.startsWith('video/')
    const isImage = file.type.startsWith('image/')
    if (!isVideo && !isImage) {
      setError('فایل انتخاب‌شده باید ویدیو یا عکس باشد.')
      return
    }
    if (isVideo && file.size > 500 * 1024 * 1024) {
      setError('حجم فایل ویدیو نباید بیشتر از ۵۰۰ مگابایت باشد.')
      return
    }
    if (isImage && file.size > 50 * 1024 * 1024) {
      setError('حجم فایل عکس نباید بیشتر از ۵۰ مگابایت باشد.')
      return
    }
    const url = URL.createObjectURL(file)
    uploadObjectUrlRef.current = url
    setUploadFile(file)
    setUploadPreviewUrl(url)
    setUploadTitle((current) => (current.trim() ? current : file.name.replace(/\.[^.]+$/, '')))
    if (isImage) {
      const probe = new Image()
      probe.onload = () => {
        if (uploadObjectUrlRef.current !== url) return
        setUploadAspectRatio(aspectRatioFromSize(probe.naturalWidth, probe.naturalHeight))
        setUploadDuration(0)
      }
      probe.onerror = () => {
        if (uploadObjectUrlRef.current !== url) return
        setUploadMetaError('خواندن ابعاد عکس ممکن نشد؛ فایل دیگری انتخاب کنید.')
      }
      probe.src = url
      return
    }
    const probe = document.createElement('video')
    probe.preload = 'metadata'
    probe.onloadedmetadata = () => {
      if (uploadObjectUrlRef.current !== url) return
      const width = probe.videoWidth || 0
      const height = probe.videoHeight || 0
      setUploadAspectRatio(aspectRatioFromSize(width, height))
      const duration = Number.isFinite(probe.duration) ? probe.duration : 0
      setUploadDuration(duration)
      if (duration > 600) {
        setUploadMetaError('مدت‌زمان ویدیو بیشتر از ۱۰ دقیقه است؛ حداکثر ۶۰۰ ثانیه مجاز است.')
      }
      probe.removeAttribute('src')
    }
    probe.onerror = () => {
      if (uploadObjectUrlRef.current !== url) return
      setUploadMetaError('خواندن مدت‌زمان ویدیو ممکن نشد؛ فایل دیگری انتخاب کنید.')
    }
    probe.src = url
  }

  const uploadMedia = async () => {
    if (!uploadFile) {
      setError('ابتدا فایل ویدیو یا عکس را انتخاب کنید.')
      return
    }
    const title = uploadTitle.trim()
    if (!title) {
      setError('عنوان را وارد کنید.')
      return
    }
    if (uploadMetaError) {
      setError(uploadMetaError)
      return
    }
    const isImage = uploadFile.type.startsWith('image/')
    const duration = isImage ? 0 : Math.round(uploadDuration)
    if (!isImage) {
      if (!duration || duration < 1) {
        setError('مدت‌زمان ویدیو مشخص نشد؛ فایل دیگری انتخاب کنید.')
        return
      }
      if (duration > 600) {
        setError('مدت‌زمان ویدیو باید حداکثر ۱۰ دقیقه (۶۰۰ ثانیه) باشد.')
        return
      }
    }
    setBusy('upload')
    setError('')
    setNotice('')
    try {
      const handler = getUploadHandler({ collectionSlug: 'media' })
      let filename = uploadFile.name
      let fileField: File | string = uploadFile
      if (typeof handler === 'function') {
        const clientUploadContext = await handler({
          file: uploadFile,
          updateFilename: (value) => {
            filename = value
          },
        })
        fileField = JSON.stringify({
          clientUploadContext,
          collectionSlug: 'media',
          filename,
          mimeType: uploadFile.type || (isImage ? 'image/jpeg' : 'video/mp4'),
          size: uploadFile.size,
        })
      }
      const formData = new FormData()
      formData.append('_payload', JSON.stringify({ alt: title }))
      formData.append('file', fileField)
      const mediaRes = await fetch('/api/media', {
        method: 'POST',
        credentials: 'same-origin',
        body: formData,
      })
      const mediaJson = (await mediaRes.json().catch(() => ({}))) as Record<string, unknown>
      const mediaDoc = (
        mediaJson.doc && typeof mediaJson.doc === 'object' ? mediaJson.doc : mediaJson
      ) as { id?: string | number }
      if (!mediaRes.ok || !mediaDoc?.id) {
        const errors = Array.isArray(mediaJson.errors)
          ? (mediaJson.errors as { message?: string }[])
          : []
        throw new Error(
          errors[0]?.message ||
            (typeof mediaJson.message === 'string' ? mediaJson.message : 'آپلود فایل انجام نشد.'),
        )
      }
      await post(
        {
          action: 'upload',
          title,
          caption: uploadCaption,
          mediaId: mediaDoc.id,
          duration,
          aspectRatio: uploadAspectRatio,
          destinations,
          locale: 'fa',
        },
        'upload',
      )
      setNotice('محتوا آپلود و منتشر شد و در بخش تاییدشده‌ها قرار گرفت.')
      clearUploadFile()
      setUploadTitle('')
      setUploadCaption('')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'آپلود فایل انجام نشد.')
    } finally {
      setBusy('')
    }
  }

  const destinationLabel = (id: string) => DESTINATIONS.find((item) => item.id === id)?.label || id

  const publishVideoItem = async (item: StudioItem) => {
    if (!item.videoRecordId) {
      setError('رکورد ویدیو پیدا نشد.')
      return
    }
    const targets = readDestinations(item.data?.destinations)
    if (!targets.length) {
      setError('حداقل یک مقصد برای ارسال تیک بزنید.')
      return
    }
    setBusy('publish-' + item.id)
    setError('')
    setNotice('')
    try {
      const succeeded: string[] = []
      const failed: string[] = []
      for (const target of targets) {
        try {
          const response = await fetch('/api/social/publish', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ videoId: item.videoRecordId, target }),
          })
          const result = (await response.json().catch(() => ({}))) as {
            published?: boolean
            error?: string
          }
          if (response.ok && result.published) {
            succeeded.push(destinationLabel(target))
          } else {
            failed.push(destinationLabel(target) + ': ' + (result.error || 'خطا'))
          }
        } catch {
          failed.push(destinationLabel(target) + ': خطا')
        }
      }
      if (succeeded.length) {
        setNotice('ارسال شد: ' + succeeded.join('، '))
      }
      if (failed.length) {
        setError('ارسال به این مقصدها انجام نشد: ' + failed.join(' | '))
      }
    } finally {
      setBusy('')
    }
  }

  const pending = items.filter((item) => item.status === 'pending')
  const scheduled = items.filter((item) => item.status === 'scheduled')
  const done = items.filter((item) => item.status === 'applied')

  const renderItem = (item: StudioItem) => {
    const data = item.data || {}
    const scenes = Array.isArray(data.scenes) ? (data.scenes as Record<string, unknown>[]) : []
    const hashtags = Array.isArray(data.hashtags) ? (data.hashtags as string[]) : []
    const localSchedule = scheduledAt
    const isImageItem =
      item.kind === 'video' &&
      (item.videoMimeType?.startsWith('image/') || data.mediaKind === 'image')
    const itemKindLabel = item.kind === 'article' ? 'مقاله' : isImageItem ? 'عکس' : 'ویدیو'
    return (
      <article className="tbm-studio__item" key={item.id}>
        <div className="tbm-studio__itemHead">
          <span className={item.kind === 'video' ? 'tbm-tool__badge is-warn' : 'tbm-tool__badge'}>
            {itemKindLabel}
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
                  {data.videoEngine === 'heygen'
                    ? 'آواتار HeyGen'
                    : data.videoEngine === 'upload'
                      ? isImageItem
                        ? 'آپلود دستی عکس'
                        : 'آپلود دستی ویدیو'
                      : 'اسلایدی'}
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
            isImageItem ? (
              <div className="tbm-studio__media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.videoUrl} alt={item.title} />
              </div>
            ) : (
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
            )
          ) : item.coverUrl ? (
            <div className="tbm-studio__media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.coverUrl} alt={item.title} />
            </div>
          ) : null}
          {item.kind === 'video' ? (
            <div className="tbm-studio__targets">
              <span>این محتوا برای کدام بخش‌ها ارسال شود؟</span>
              <div className="tbm-studio__targetList">
                {DESTINATIONS.map((destination) => {
                  const checked = readDestinations(data.destinations).includes(destination.id)
                  return (
                    <label key={destination.id} className={checked ? 'is-checked' : ''}>
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={
                          busy === 'targets-' + item.id ||
                          busy === 'publish-' + item.id ||
                          busy === 'delete-' + item.id
                        }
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
                مدیریت در استودیوی ویدیو ↗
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

        {(item.status === 'pending' || item.status === 'scheduled' || item.status === 'applied') && (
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
            {item.status !== 'applied' && (
              <>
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
              </>
            )}
            {item.status === 'applied' && item.kind === 'video' && item.videoRecordId ? (
              <button
                type="button"
                className="tbm-tool__btn is-primary"
                disabled={busy === 'publish-' + item.id || busy === 'delete-' + item.id}
                onClick={() => void publishVideoItem(item)}
              >
                {busy === 'publish-' + item.id ? <Loader2 size={14} /> : <Send size={14} />}
                {busy === 'publish-' + item.id ? 'در حال ارسال…' : 'ارسال به مقاصد تیک‌خورده'}
              </button>
            ) : null}
            {item.status === 'applied' && (
              <button
                type="button"
                className="tbm-tool__btn is-danger"
                disabled={busy === 'delete-' + item.id || busy === 'publish-' + item.id}
                onClick={() => void remove(item)}
              >
                {busy === 'delete-' + item.id ? <Loader2 size={14} /> : <Trash2 size={14} />}
                حذف {itemKindLabel}
              </button>
            )}
          </div>
        )}
      </article>
    )
  }

  const renderDestinationsPicker = () => (
    <div className="tbm-studio__targets">
      <span>این محتوا برای کدام بخش‌ها ارسال شود؟</span>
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
  )

  return (
    <main className="tbm-tool" dir="rtl">
      <header className="tbm-tool__hero">
        <p className="tbm-admin-dashboard__eyebrow">TBM GROUP / CONTENT STUDIO</p>
        <h1>استودیو محتوا</h1>
        <p>
          یک پرامپت بنویسید تا مقاله یا ویدیو ساخته شود، یا ویدیو/عکس آماده را آپلود و منتشر کنید؛ بعد از
          انتشار می‌توانید محتوا را به مقاصد تیک‌خورده بفرستید یا مقاله/رسانه را حذف کنید.
        </p>
      </header>

      <section className="tbm-tool__panel">
        <div className="tbm-tool__tabs" role="tablist" aria-label="نوع محتوا">
          <button
            type="button"
            className={tab === 'article' ? 'tbm-tool__tab is-active' : 'tbm-tool__tab'}
            onClick={() => setTab('article')}
          >
            <Newspaper size={14} /> مقاله برای سایت
          </button>
          <button
            type="button"
            className={tab === 'video' ? 'tbm-tool__tab is-active' : 'tbm-tool__tab'}
            onClick={() => setTab('video')}
          >
            <Film size={14} /> ویدیو برای اینستاگرام
          </button>
          <button
            type="button"
            className={tab === 'upload' ? 'tbm-tool__tab is-active' : 'tbm-tool__tab'}
            onClick={() => setTab('upload')}
          >
            <Upload size={14} /> آپلود ویدیو یا عکس
          </button>
        </div>

        {tab === 'upload' ? (
          <>
            <p className="tbm-tool__muted" style={{ marginTop: 14 }}>
              ویدیو یا عکس آمادهٔ خود را انتخاب کنید تا بدون ساخت هوش مصنوعی مستقیم منتشر شود و در بخش
              «تاییدشده‌ها» قرار بگیرد. بعد از انتشار می‌توانید همان‌جا آن را به مقصدهای تیک‌خورده ارسال
              یا حذف کنید.
            </p>
            <div className="tbm-tool__field" style={{ marginTop: 14 }}>
              <label htmlFor="studio-upload-file">فایل ویدیو یا عکس</label>
              <input
                id="studio-upload-file"
                type="file"
                accept="video/*,image/*"
                onChange={(event) => pickUploadFile(event.target.files?.[0] || null)}
              />
              {uploadFile ? (
                <span className="tbm-tool__muted">
                  {uploadFile.name} — {(uploadFile.size / (1024 * 1024)).toFixed(1)} مگابایت
                  {uploadFile.type.startsWith('video/') && uploadDuration
                    ? ` — ${Math.round(uploadDuration)} ثانیه`
                    : ''}
                  {uploadAspectRatio ? ` — نسبت ${uploadAspectRatio}` : ''}
                </span>
              ) : null}
              {uploadMetaError ? <p className="tbm-tool__alert is-error">{uploadMetaError}</p> : null}
            </div>
            {uploadPreviewUrl ? (
              uploadFile?.type.startsWith('image/') ? (
                <div className="tbm-studio__media tbm-studio__uploadPreview">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={uploadPreviewUrl} alt={uploadTitle || 'پیش‌نمایش عکس'} />
                </div>
              ) : (
                <div className="tbm-studio__video tbm-studio__uploadPreview">
                  <video controls playsInline preload="metadata" src={uploadPreviewUrl} />
                </div>
              )
            ) : null}
            <div className="tbm-tool__field">
              <label htmlFor="studio-upload-title">عنوان</label>
              <input
                id="studio-upload-title"
                type="text"
                value={uploadTitle}
                onChange={(event) => setUploadTitle(event.target.value)}
                placeholder="مثال: معرفی استابلایزر خانگی TBM"
              />
            </div>
            <div className="tbm-tool__field">
              <label htmlFor="studio-upload-caption">کپشن / متن انتشار (اختیاری)</label>
              <textarea
                id="studio-upload-caption"
                rows={3}
                value={uploadCaption}
                onChange={(event) => setUploadCaption(event.target.value)}
                placeholder="متن کوتاه برای پست اینستاگرام و کانال‌ها…"
              />
            </div>
            {renderDestinationsPicker()}
            <div className="tbm-tool__row" style={{ marginTop: 14 }}>
              <button
                type="button"
                className="tbm-tool__btn is-primary"
                disabled={busy === 'upload' || !uploadFile || Boolean(uploadMetaError)}
                onClick={() => void uploadMedia()}
              >
                {busy === 'upload' ? <Loader2 size={14} /> : <Upload size={14} />}
                {busy === 'upload' ? 'در حال آپلود و انتشار…' : 'آپلود و انتشار'}
              </button>
              <button
                type="button"
                className="tbm-tool__btn"
                onClick={() => void load()}
                disabled={loading || busy === 'upload'}
              >
                <RefreshCw size={14} /> به‌روزرسانی فهرست
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="tbm-tool__field" style={{ marginTop: 14 }}>
              <label htmlFor="studio-prompt">چه محتوایی می‌خواهید؟</label>
              <textarea
                id="studio-prompt"
                rows={4}
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder={
                  tab === 'article'
                    ? 'مثال: راهنمای ساده انتخاب استابلایزر برای خانه و مغازه؛ چرا ولتاژ نوسان می‌کند و چه زمانی باید با پشتیبانی تماس بگیریم.'
                    : 'مثال: ویدیو کوتاه دربارهٔ خطر نوسان برق برای یخچال و کولر و اینکه استابلایزر چطور کمک می‌کند.'
                }
              />
            </div>

            {tab === 'video' ? (
              <>
                <p className="tbm-tool__muted">
                  فقط موضوع ویدیو را بنویسید؛ قواعد پایه، لحن، طول و دعوت پایانی از{' '}
                  <Link href="/admin/video-settings">تنظیمات ویدیو</Link> خوانده می‌شود. اگر HeyGen (کلید API +
                  شناسهٔ آواتار) تنظیم شده باشد، سناریو با آواتار و صدای خود HeyGen ساخته می‌شود؛ ElevenLabs
                  اختیاری است و در صورت نبود حساب یا خطا، HeyGen کار را ادامه می‌دهد.
                </p>
                {renderDestinationsPicker()}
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
                  ? tab === 'video'
                    ? 'در حال ساخت فیلم… (ممکن است تا چند دقیقه طول بکشد)'
                    : 'در حال ساخت… (ممکن است تا یک دقیقه طول بکشد)'
                  : 'بساز'}
              </button>
              <button type="button" className="tbm-tool__btn" onClick={() => void load()} disabled={loading}>
                <RefreshCw size={14} /> به‌روزرسانی فهرست
              </button>
            </div>
          </>
        )}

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
    </main>
  )
}

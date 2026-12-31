'use client'

import { useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, Send } from 'lucide-react'
import { useDocumentInfo, useTranslation } from '@payloadcms/ui'

import type { ChannelId } from '@/lib/marketing/channels'

type Locale = 'fa' | 'en' | 'ar'

type MarketingConfig = {
  instagram?: boolean
  channels?: Record<ChannelId, boolean>
}

type Target = 'instagram-story' | 'instagram-post' | ChannelId

const CHANNELS: Array<{ id: ChannelId; fa: string; en: string; ar: string }> = [
  { id: 'eitaa', fa: 'کانال‌های ایتا', en: 'Eitaa channels', ar: 'قنوات إيتا' },
  { id: 'telegram', fa: 'ربات تلگرام', en: 'Telegram bot', ar: 'بوت تلغرام' },
  { id: 'telegram-story', fa: 'استوری تلگرام', en: 'Telegram story', ar: 'قصة تلغرام' },
  { id: 'bale', fa: 'استوری بله', en: 'Bale story', ar: 'قصة بله' },
  { id: 'whatsapp', fa: 'استوری واتساپ', en: 'WhatsApp story', ar: 'قصة واتساب' },
  { id: 'rubika', fa: 'کانال روبیکا', en: 'Rubika channel', ar: 'قناة روبيكا' },
]

const copy = {
  fa: {
    title: 'انتشار در اینستاگرام و کانال‌ها',
    note: 'فایل باید ذخیره شده باشد؛ کانال‌های ایتا، بله، روبیکا و تلگرام فایل محلی را مستقیم ارسال می‌کنند، اما اینستاگرام و واتساپ به آدرس عمومی HTTPS نیاز دارند. ایتا از طریق EitaaYar، تلگرام با ربات، استوری تلگرام با postStory (نیازمند اتصال Business)، بله از طریق ربات و واتساپ با WhatsApp Cloud API ارسال می‌شود؛ برای واتساپ، به‌جای استوری/کانال، پیام به شماره‌های تنظیم‌شده در WhatsApp Cloud API ارسال می‌شود.',
    caption: 'متن پست / کانال (Caption)',
    placeholder: 'متن کوتاه برای پست اینستاگرام و کانال‌ها…',
    story: 'استوری اینستاگرام',
    post: 'پست اینستاگرام',
    publishing: 'در حال انتشار…',
    success: 'با موفقیت منتشر شد.',
    error: 'انتشار انجام نشد.',
    notConfigured: 'این سرویس در تنظیمات محیطی فعال نشده است.',
  },
  en: {
    title: 'Publish to Instagram and channels',
    note: 'Save the file first. Eitaa, Bale, Rubika and Telegram upload the stored file directly, even from local storage, while Instagram and WhatsApp require a public HTTPS URL. Eitaa uses EitaaYar, Telegram uses the bot API, Telegram story uses postStory (requires a Business connection), Bale uses its bot API and WhatsApp uses the WhatsApp Cloud API. WhatsApp does not expose an official Status/Channel posting API, so messages are sent to configured numbers through the WhatsApp Cloud API.',
    caption: 'Post / channel caption',
    placeholder: 'Short caption for Instagram and channels…',
    story: 'Instagram story',
    post: 'Instagram post',
    publishing: 'Publishing…',
    success: 'Published successfully.',
    error: 'Publishing failed.',
    notConfigured: 'This service is not configured in the environment.',
  },
  ar: {
    title: 'النشر على إنستغرام والقنوات',
    note: 'احفظ الملف أولاً. تُرسل قنوات إيتا وبله وروبيكا وتلغرام الملف المحلي مباشرةً، بينما يحتاج إنستغرام وواتساب إلى رابط HTTPS عام. تُستخدم EitaaYar لإيتا وواجهة البوت لتلغرام وpostStory لقصة تلغرام (يتطلب اتصال Business) وبله وWhatsApp Cloud API لواتساب. لا يوفر واتساب واجهة رسمية للنشر في الحالة أو القناة، لذلك تُرسل الرسائل إلى الأرقام المهيأة عبر WhatsApp Cloud API.',
    caption: 'نص المنشور / القناة',
    placeholder: 'نص قصير لمنشور إنستغرام والقنوات…',
    story: 'قصة إنستغرام',
    post: 'منشور إنستغرام',
    publishing: 'جارٍ النشر…',
    success: 'تم النشر بنجاح.',
    error: 'فشل النشر.',
    notConfigured: 'هذه الخدمة غير مهيأة في إعدادات البيئة.',
  },
} as const

export function SocialMediaPublisher() {
  const info = useDocumentInfo()
  const { i18n } = useTranslation()
  const locale = ((i18n.language || 'fa').split('-')[0] || 'fa') as Locale
  const t = copy[locale] ?? copy.fa
  const rtl = locale !== 'en'

  const documentId = info.id ? String(info.id) : ''
  const mimeType = typeof info.data?.mimeType === 'string' ? info.data.mimeType : ''
  const kind: 'video' | 'image' | null = mimeType.startsWith('video/')
    ? 'video'
    : mimeType.startsWith('image/')
      ? 'image'
      : null

  const [config, setConfig] = useState<MarketingConfig | null>(null)
  const [caption, setCaption] = useState('')
  const [busy, setBusy] = useState<Target | null>(null)
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)

  useEffect(() => {
    if (!documentId || !kind) return
    let active = true
    fetch('/api/marketing/config', { credentials: 'same-origin', cache: 'no-store' })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: MarketingConfig | null) => {
        if (active && data) setConfig(data)
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [documentId, kind])

  if (!documentId || !kind) return null

  const instagramReady = Boolean(config?.instagram)

  const publish = async (target: Target) => {
    setBusy(target)
    setMessage(null)
    try {
      const response = await fetch('/api/social/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ mediaId: documentId, target, caption }),
      })
      const result = (await response.json().catch(() => ({}))) as {
        published?: boolean
        error?: string
      }
      if (!response.ok || !result.published) {
        setMessage({ kind: 'error', text: result.error || t.error })
      } else {
        setMessage({ kind: 'ok', text: t.success })
      }
    } catch {
      setMessage({ kind: 'error', text: t.error })
    } finally {
      setBusy(null)
    }
  }

  const buttons: Array<{ target: Target; label: string; ready: boolean }> = [
    { target: 'instagram-story', label: t.story, ready: instagramReady },
    { target: 'instagram-post', label: t.post, ready: instagramReady },
    ...CHANNELS.map((channel) => ({
      target: channel.id,
      label: locale === 'en' ? channel.en : locale === 'ar' ? channel.ar : channel.fa,
      ready: Boolean(config?.channels?.[channel.id]),
    })),
  ]

  return (
    <section className="tbm-social-media" dir={rtl ? 'rtl' : 'ltr'}>
      <div className="tbm-social-media__head">
        <h3>{t.title}</h3>
        <p>{t.note}</p>
      </div>
      <label className="tbm-social-media__caption">
        <span>{t.caption}</span>
        <textarea
          rows={2}
          value={caption}
          maxLength={2200}
          placeholder={t.placeholder}
          onChange={(event) => setCaption(event.target.value)}
        />
      </label>
      <div className="tbm-social-media__actions">
        {buttons.map((button) => (
          <button
            key={button.target}
            type="button"
            disabled={busy !== null || !button.ready}
            title={!button.ready ? t.notConfigured : undefined}
            onClick={() => void publish(button.target)}
          >
            <Send size={13} />
            {busy === button.target ? t.publishing : button.label}
          </button>
        ))}
      </div>
      {message ? (
        <p className={message.kind === 'ok' ? 'tbm-social-media__ok' : 'tbm-social-media__error'}>
          {message.kind === 'ok' ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
          {message.text}
        </p>
      ) : null}
    </section>
  )
}

export default SocialMediaPublisher

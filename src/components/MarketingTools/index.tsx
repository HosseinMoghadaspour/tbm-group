'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { AlertCircle, CheckCircle2, Copy, ExternalLink, Link2, Megaphone } from 'lucide-react'
import { useTranslation } from '@payloadcms/ui'

import { buildUtmUrl, utmPresets } from '@/lib/marketing/utm'

type Locale = 'fa' | 'en' | 'ar'

type MarketingConfig = {
  serverUrl: string
  resend: boolean
  leadNotifications: boolean
  ga4: boolean
  gtm: boolean
  indexNow: boolean
  instagram: boolean
  ai?: boolean
  telefonchi?: boolean
  telefonchiLeadWebhook?: boolean
  telefonchiWebhook?: boolean
  didar?: boolean
  didarDeals?: boolean
  googleVerification: boolean
  bingVerification: boolean
  social: string[]
}

const copy = {
  fa: {
    eyebrow: 'TBM GROUP / MARKETING TOOLS',
    title: 'ابزارهای بازاریابی',
    subtitle: 'ساخت لینک کمپین با UTM و بررسی وضعیت اتصال سرویس‌ها.',
    builderTitle: 'لینک‌ساز کمپین (UTM)',
    builderText: 'آدرس صفحه و پارامترها را وارد کنید؛ لینک نهایی را در شبکه‌های اجتماعی، ایمیل یا کاتالوگ استفاده کنید.',
    base: 'دامنه',
    path: 'مسیر صفحه',
    source: 'منبع (utm_source)',
    medium: 'رسانه (utm_medium)',
    campaign: 'کمپین (utm_campaign)',
    term: 'کلمه کلیدی (utm_term)',
    content: 'محتوای تبلیغ (utm_content)',
    presets: 'پیش‌تنظیم کانال‌ها',
    result: 'لینک نهایی',
    copy: 'کپی',
    copied: 'کپی شد',
    open: 'باز کردن',
    empty: 'برای ساخت لینک، دامنه یا مسیر معتبر وارد کنید.',
    statusTitle: 'وضعیت اتصال سرویس‌ها',
    statusText: 'این موارد فقط از متغیرهای محیطی فعال می‌شوند و کلیدها در پنل نمایش داده نمی‌شوند.',
    configured: 'فعال',
    missing: 'تنظیم نشده',
    resend: 'ارسال ایمیل (Resend)',
    leadNotifications: 'ایمیل اطلاع‌رسانی سرنخ',
    ga4: 'Google Analytics 4',
    gtm: 'Google Tag Manager',
    indexNow: 'IndexNow',
    instagram: 'استوری اینستاگرام',
    aiStatus: 'تولید محتوا با AI',
    telefonchi: 'تلفنچی (تلفن ابری)',
    telefonchiLeadWebhook: 'ارسال سرنخ به تلفنچی',
    didar: 'دیدار (CRM) - مسیر پشتیبان',
    didarDeals: 'ایجاد معامله در دیدار',
    googleVerification: 'تأیید گوگل',
    bingVerification: 'تأیید Bing',
    social: 'پروفایل‌های اجتماعی',
    none: 'هیچ پروفایلی تنظیم نشده',
    note: 'لینک‌های UTM فقط برای سنجش کانال هستند؛ هیچ اطلاعات شخصی در آن‌ها قرار ندهید.',
    localWarning: 'دامنهٔ فعلی محلی است؛ پیش از انتشار لینک، دامنهٔ اصلی سایت را وارد کنید.',
  },
  en: {
    eyebrow: 'TBM GROUP / MARKETING TOOLS',
    title: 'Marketing tools',
    subtitle: 'Build UTM campaign links and review integration status.',
    builderTitle: 'Campaign link builder (UTM)',
    builderText: 'Enter the page path and parameters, then use the final link in social posts, email or print.',
    base: 'Domain',
    path: 'Page path',
    source: 'Source (utm_source)',
    medium: 'Medium (utm_medium)',
    campaign: 'Campaign (utm_campaign)',
    term: 'Term (utm_term)',
    content: 'Content (utm_content)',
    presets: 'Channel presets',
    result: 'Final link',
    copy: 'Copy',
    copied: 'Copied',
    open: 'Open',
    empty: 'Enter a valid domain or path to build the link.',
    statusTitle: 'Integration status',
    statusText: 'These are enabled only through environment variables; keys are never shown in the admin.',
    configured: 'Active',
    missing: 'Not configured',
    resend: 'Email delivery (Resend)',
    leadNotifications: 'Lead notification email',
    ga4: 'Google Analytics 4',
    gtm: 'Google Tag Manager',
    indexNow: 'IndexNow',
    instagram: 'Instagram Stories',
    aiStatus: 'AI content generation',
    telefonchi: 'Telefonchi (cloud PBX)',
    telefonchiLeadWebhook: 'Lead delivery to Telefonchi',
    didar: 'Didar (CRM) - manual fallback',
    didarDeals: 'Deal creation in Didar',
    googleVerification: 'Google verification',
    bingVerification: 'Bing verification',
    social: 'Social profiles',
    none: 'No profiles configured',
    note: 'UTM links are only for channel measurement; never include personal data in them.',
    localWarning: 'The current domain is local; enter the production domain before sharing the link.',
  },
  ar: {
    eyebrow: 'TBM GROUP / MARKETING TOOLS',
    title: 'أدوات التسويق',
    subtitle: 'إنشاء روابط الحملات UTM ومراجعة حالة الاتصال بالخدمات.',
    builderTitle: 'منشئ روابط الحملات (UTM)',
    builderText: 'أدخلوا مسار الصفحة والمعلمات ثم استخدموا الرابط النهائي في الشبكات أو البريد أو الكتالوج.',
    base: 'النطاق',
    path: 'مسار الصفحة',
    source: 'المصدر (utm_source)',
    medium: 'الوسيط (utm_medium)',
    campaign: 'الحملة (utm_campaign)',
    term: 'الكلمة (utm_term)',
    content: 'المحتوى (utm_content)',
    presets: 'إعدادات القنوات',
    result: 'الرابط النهائي',
    copy: 'نسخ',
    copied: 'تم النسخ',
    open: 'فتح',
    empty: 'أدخلوا نطاقاً أو مساراً صالحاً لإنشاء الرابط.',
    statusTitle: 'حالة الاتصال',
    statusText: 'تُفعّل هذه العناصر فقط عبر متغيرات البيئة ولا تُعرض المفاتيح في اللوحة.',
    configured: 'مفعّل',
    missing: 'غير مهيأ',
    resend: 'إرسال البريد (Resend)',
    leadNotifications: 'بريد إشعار العملاء',
    ga4: 'Google Analytics 4',
    gtm: 'Google Tag Manager',
    indexNow: 'IndexNow',
    instagram: 'قصص إنستغرام',
    aiStatus: 'توليد المحتوى بالذكاء الاصطناعي',
    telefonchi: 'تلفنچي (هاتف سحابي)',
    telefonchiLeadWebhook: 'إرسال العملاء إلى تلفنچي',
    didar: 'دیدار (CRM) - مسار احتياطي',
    didarDeals: 'إنشاء الصفقات في دیدار',
    googleVerification: 'تحقق Google',
    bingVerification: 'تحقق Bing',
    social: 'ملفات التواصل',
    none: 'لا توجد ملفات مهيأة',
    note: 'روابط UTM لقياس القنوات فقط؛ لا تضعوا فيها بيانات شخصية.',
    localWarning: 'النطاق الحالي محلي؛ أدخلوا نطاق الإنتاج قبل مشاركة الرابط.',
  },
} as const

const field = (value: string, onChange: (value: string) => void, label: string, placeholder?: string) => (
  <label className="tbm-utm-field">
    <span>{label}</span>
    <input value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} dir="ltr" />
  </label>
)

export default function MarketingTools() {
  const { i18n } = useTranslation()
  const locale = ((i18n.language || 'fa').split('-')[0] || 'fa') as Locale
  const t = copy[locale] ?? copy.fa
  const rtl = locale !== 'en'

  const [config, setConfig] = useState<MarketingConfig | null>(null)
  const [baseUrl, setBaseUrl] = useState('https://tbmgroup.ir')
  const [path, setPath] = useState('/fa/contact')
  const [source, setSource] = useState('linkedin')
  const [medium, setMedium] = useState('social')
  const [campaign, setCampaign] = useState('')
  const [term, setTerm] = useState('')
  const [content, setContent] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let cancelled = false
    void fetch('/api/marketing/config', { credentials: 'same-origin', cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('config')
        return (await response.json()) as MarketingConfig
      })
      .then((data) => {
        if (!cancelled) {
          setConfig(data)
          if (data.serverUrl) setBaseUrl(data.serverUrl)
        }
      })
      .catch(() => {
        // The builder still works with its default domain.
      })
    return () => {
      cancelled = true
    }
  }, [])

  const url = useMemo(
    () => buildUtmUrl({ baseUrl, path, source, medium, campaign, term, content }),
    [baseUrl, path, source, medium, campaign, term, content],
  )

  const copyUrl = async () => {
    if (!url) return
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard can be blocked; the link stays selectable in the field.
    }
  }

  const statusItems = config
    ? [
        { key: 'resend', label: t.resend, ok: config.resend },
        { key: 'leadNotifications', label: t.leadNotifications, ok: config.leadNotifications },
        { key: 'ga4', label: t.ga4, ok: config.ga4 },
        { key: 'gtm', label: t.gtm, ok: config.gtm },
        { key: 'indexNow', label: t.indexNow, ok: config.indexNow },
        { key: 'instagram', label: t.instagram, ok: config.instagram },
        { key: 'ai', label: t.aiStatus, ok: Boolean(config.ai) },
        { key: 'telefonchi', label: t.telefonchi, ok: Boolean(config.telefonchi) },
        { key: 'telefonchiLeadWebhook', label: t.telefonchiLeadWebhook, ok: Boolean(config.telefonchiLeadWebhook) },
        { key: 'didar', label: t.didar, ok: Boolean(config.didar) },
        { key: 'didarDeals', label: t.didarDeals, ok: Boolean(config.didarDeals) },
        { key: 'googleVerification', label: t.googleVerification, ok: config.googleVerification },
        { key: 'bingVerification', label: t.bingVerification, ok: config.bingVerification },
      ]
    : []

  return (
    <main className="tbm-marketing-tools" dir={rtl ? 'rtl' : 'ltr'}>
      <header className="tbm-marketing-tools__hero">
        <p className="tbm-admin-dashboard__eyebrow">{t.eyebrow}</p>
        <h1>{t.title}</h1>
        <p>{t.subtitle}</p>
      </header>

      <section className="tbm-marketing-tools__panel">
        <div className="tbm-marketing-tools__panelHead">
          <div>
            <h2><Link2 size={16} />{t.builderTitle}</h2>
            <p>{t.builderText}</p>
          </div>
        </div>

        <div className="tbm-utm-presets">
          <span>{t.presets}</span>
          {utmPresets.map((preset) => (
            <button
              type="button"
              key={preset.key}
              className={source === preset.source && medium === preset.medium ? 'is-active' : ''}
              onClick={() => {
                setSource(preset.source)
                setMedium(preset.medium)
              }}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="tbm-utm-grid">
          {field(baseUrl, setBaseUrl, t.base, 'https://tbmgroup.ir')}
          {field(path, setPath, t.path, '/fa/contact')}
          {field(source, setSource, t.source, 'linkedin')}
          {field(medium, setMedium, t.medium, 'social')}
          {field(campaign, setCampaign, t.campaign, 'ups-q4')}
          {field(term, setTerm, t.term, 'stabilizer')}
          {field(content, setContent, t.content, 'banner-a')}
        </div>

        {/(?:localhost|127\.0\.0\.1)/i.test(baseUrl) ? (
          <p className="tbm-marketing-tools__note">{t.localWarning}</p>
        ) : null}

        <div className="tbm-utm-result">
          <span>{t.result}</span>
          {url ? (
            <>
              <input readOnly value={url} dir="ltr" onFocus={(event) => event.currentTarget.select()} />
              <button type="button" onClick={copyUrl}>
                <Copy size={14} />{copied ? t.copied : t.copy}
              </button>
              <a href={url} target="_blank" rel="noreferrer">
                <ExternalLink size={14} />{t.open}
              </a>
            </>
          ) : (
            <p className="tbm-utm-empty"><AlertCircle size={14} />{t.empty}</p>
          )}
        </div>

        <p className="tbm-marketing-tools__note">{t.note}</p>
      </section>

      <section className="tbm-marketing-tools__panel">
        <div className="tbm-marketing-tools__panelHead">
          <div>
            <h2><Megaphone size={16} />{t.statusTitle}</h2>
            <p>{t.statusText}</p>
          </div>
        </div>

        <div className="tbm-status-grid">
          {statusItems.map((item) => (
            <div className={item.ok ? 'tbm-status is-on' : 'tbm-status'} key={item.key}>
              {item.ok ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
              <span>{item.label}</span>
              <b>{item.ok ? t.configured : t.missing}</b>
            </div>
          ))}
          <div className={config?.social.length ? 'tbm-status is-on' : 'tbm-status'}>
            {config?.social.length ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
            <span>{t.social}</span>
            <b>{config?.social.length ? config.social.join(', ') : t.none}</b>
          </div>
        </div>
      </section>
    </main>
  )
}

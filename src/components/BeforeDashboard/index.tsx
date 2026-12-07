'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { useTranslation } from '@payloadcms/ui'
import { Banner } from '@payloadcms/ui/elements/Banner'
import { SeedButton } from './SeedButton'
import './index.scss'

type AdvisorMetrics = {
  totalLeads: number
  last30Days: number
  hotLeads: number
  warmLeads: number
  technicalLeads: number
  informationLeads: number
  overdueFollowUps: number
  wonLeads: number
  lostLeads: number
  winRate: number | null
  stages: Record<string, number>
}

const links = [
  { href: '/admin/collections/site-pages', key: 'pages', label: { fa: 'صفحات سایت', en: 'Website pages', ar: 'صفحات الموقع' }, description: { fa: 'درباره ما، خدمات، کاربردها و تماس با ما', en: 'About, services, applications and contact pages', ar: 'من نحن والخدمات ومجالات الاستخدام والاتصال' } },
  { href: '/admin/collections/products', key: 'products', label: { fa: 'کاتالوگ محصولات', en: 'Product catalog', ar: 'كتالوج المنتجات' }, description: { fa: 'عنوان، تصاویر، توضیحات و مشخصات هر محصول', en: 'Titles, images, descriptions and product details', ar: 'العناوين والصور والأوصاف وتفاصيل المنتجات' } },
  { href: '/admin/globals/home-page', key: 'home', label: { fa: 'صفحه اصلی', en: 'Homepage', ar: 'الصفحة الرئيسية' }, description: { fa: 'بنر اصلی، محصولات منتخب، آمار و خدمات', en: 'Hero, featured products, stats and services', ar: 'الواجهة والمنتجات المميزة والإحصاءات والخدمات' } },
  { href: '/admin/globals/header', key: 'header', label: { fa: 'منوی سایت', en: 'Website navigation', ar: 'قائمة الموقع' }, description: { fa: 'لینک‌ها و عنوان منوی اصلی در سه زبان', en: 'Main menu links and labels in three languages', ar: 'روابط وعناوين القائمة الرئيسية بثلاث لغات' } },
  { href: '/admin/globals/footer', key: 'footer', label: { fa: 'فوتر سایت', en: 'Website footer', ar: 'تذييل الموقع' }, description: { fa: 'لینک‌ها، توضیحات و اطلاعات تماس فوتر', en: 'Footer links, description and contact details', ar: 'روابط التذييل والوصف وبيانات الاتصال' } },
  { href: '/admin/collections/content-automation-plans', key: 'contentPlans', label: { fa: 'برنامه‌ریزی تولید محتوا با AI', en: 'AI content schedules', ar: 'جدولة المحتوى بالذكاء الاصطناعي' }, description: { fa: 'تعیین موضوع، زبان، نوع خروجی و زمان‌بندی تولید خودکار', en: 'Define topics, languages, deliverables and recurring production schedules', ar: 'تحديد الموضوعات واللغات والمخرجات ومواعيد الإنتاج المتكرر' } },
  { href: '/admin/collections/content-automation-runs', key: 'contentRuns', label: { fa: 'بازبینی خروجی‌های هوش مصنوعی', en: 'AI content review queue', ar: 'مراجعة مخرجات الذكاء الاصطناعي' }, description: { fa: 'بررسی مقاله‌ها، تصویرها، فایل‌های پاورپوینت و انتشار پس از تأیید', en: 'Review articles, images and PowerPoint files before publication', ar: 'مراجعة المقالات والصور وملفات PowerPoint قبل النشر' } },
  { href: '/admin/globals/content-ai-settings', key: 'contentSettings', label: { fa: 'تنظیمات و حقایق تأییدشده AI', en: 'AI settings and approved facts', ar: 'إعدادات الذكاء الاصطناعي والحقائق المعتمدة' }, description: { fa: 'حقایق مجاز شرکت، متن مرجع پیش‌فرض، توقف اضطراری و وبهوک خطا', en: 'Approved company facts, default reference notes, pause switch and alert webhook', ar: 'حقائق الشركة المعتمدة والملاحظات الافتراضية وإيقاف الطوارئ وتنبيه الأخطاء' } },
  { href: '/admin/collections/presentations', key: 'presentations', label: { fa: 'ارائه‌ها و اسلایدهای عمومی', en: 'Public presentations', ar: 'العروض التقديمية العامة' }, description: { fa: 'فایل‌های پاورپوینت منتشرشده در صفحه ارائه‌ها', en: 'Published PowerPoint files shown on the presentations page', ar: 'ملفات PowerPoint المنشورة في صفحة العروض' } },
  { href: '/admin/collections/posts', key: 'posts', label: { fa: 'مقالات و راهنماها', en: 'Articles and guides', ar: 'المقالات والأدلة' }, description: { fa: 'ویرایش دستی مقاله‌های منتشرشده و پیش‌نویس', en: 'Manually edit published articles and drafts', ar: 'تحرير المقالات المنشورة والمسودات يدوياً' } },
]

const copy = {
  fa: {
    title: 'مدیریت وب‌سایت TBM',
    subtitle: 'محتوای این بخش‌ها مستقیماً در وب‌سایت نمایش داده می‌شود. برای ترجمه، زبان محتوا را از انتخاب‌گر بالای فرم تغییر دهید.',
    hint: 'نکته مهم: زبان رابط پنل با زبان محتوای سایت متفاوت است. انتخاب‌گر «زبان پنل» فقط ظاهر مدیریت را عوض می‌کند؛ انتخاب‌گر locale داخل هر سند، نسخه فارسی، انگلیسی یا عربی محتوا را ویرایش می‌کند.',
    seed: 'ورود محتوای اولیه',
    site: 'مشاهده وب‌سایت',
    salesTitle: 'عملکرد فروش مشاور هوشمند',
    salesDescription: 'نمای کلی Leadها و پیگیری‌های ثبت‌شده در CRM. این آمار از داده‌های واقعی ثبت‌شده در پنل محاسبه می‌شود.',
    openLeads: 'مدیریت سرنخ‌های فروش',
    loading: 'در حال دریافت آمار فروش…',
    unavailable: 'دریافت آمار ممکن نشد. دسترسی ورود به پنل و اتصال API را بررسی کنید.',
    total: 'کل سرنخ‌ها',
    last30: '۳۰ روز اخیر',
    hot: 'آماده پیگیری سریع',
    warm: 'نیازمند پرورش',
    technical: 'نیازمند بررسی مهندس',
    information: 'اطلاع‌رسانی',
    overdue: 'پیگیری‌های عقب‌افتاده',
    winRate: 'نرخ برد معاملات',
    pipeline: 'قیف فروش',
    stageNew: 'جدید',
    stageContacted: 'تماس گرفته‌شده',
    stageQualified: 'تأیید نیاز',
    stageQuoted: 'پیشنهاد قیمت',
    stageNegotiation: 'مذاکره',
    stageWon: 'موفق',
    stageLost: 'از دست‌رفته',
    stageNurture: 'پیگیری آتی',
    stageDisqualified: 'نامرتبط',
  },
  en: {
    title: 'TBM website management',
    subtitle: 'Changes in these sections are displayed on the live website. To translate content, use the content locale selector at the top of the editor.',
    hint: 'Important: Admin interface language and website content locale are separate. “Admin language” changes the dashboard interface; the locale selector in each document changes its Persian, English or Arabic content.',
    seed: 'Import starter content',
    site: 'View website',
    salesTitle: 'Smart Advisor sales performance',
    salesDescription: 'Overview of CRM leads and recorded follow-ups. Metrics are calculated from actual records in the admin panel.',
    openLeads: 'Manage sales leads',
    loading: 'Loading sales metrics…',
    unavailable: 'Could not load metrics. Check admin authentication and API availability.',
    total: 'Total leads',
    last30: 'Last 30 days',
    hot: 'Priority follow-up',
    warm: 'Nurture',
    technical: 'Engineer review',
    information: 'Information',
    overdue: 'Overdue follow-ups',
    winRate: 'Won deal rate',
    pipeline: 'Sales pipeline',
    stageNew: 'New',
    stageContacted: 'Contacted',
    stageQualified: 'Qualified',
    stageQuoted: 'Quotation',
    stageNegotiation: 'Negotiation',
    stageWon: 'Won',
    stageLost: 'Lost',
    stageNurture: 'Nurture',
    stageDisqualified: 'Disqualified',
  },
  ar: {
    title: 'إدارة موقع TBM',
    subtitle: 'يظهر المحتوى في هذه الأقسام مباشرة على الموقع. لترجمة المحتوى استخدم محدد لغة المحتوى أعلى المحرر.',
    hint: 'ملاحظة مهمة: لغة واجهة لوحة الإدارة تختلف عن لغة محتوى الموقع. يغيّر “لغة اللوحة” واجهة الإدارة فقط، بينما يغيّر محدد اللغة داخل كل مستند النسخة الفارسية أو الإنجليزية أو العربية.',
    seed: 'استيراد المحتوى الأولي',
    site: 'عرض الموقع',
    salesTitle: 'أداء مبيعات المستشار الذكي',
    salesDescription: 'نظرة عامة على العملاء المحتملين والمتابعات المسجلة في CRM. تُحسب المؤشرات من السجلات الفعلية في لوحة الإدارة.',
    openLeads: 'إدارة العملاء المحتملين',
    loading: 'جارٍ تحميل مؤشرات المبيعات…',
    unavailable: 'تعذر تحميل المؤشرات. تحقق من تسجيل الدخول واتصال API.',
    total: 'إجمالي العملاء المحتملين',
    last30: 'آخر 30 يوماً',
    hot: 'متابعة ذات أولوية',
    warm: 'متابعة لاحقة',
    technical: 'مراجعة مهندس',
    information: 'معلومات',
    overdue: 'متابعات متأخرة',
    winRate: 'معدل الصفقات الناجحة',
    pipeline: 'مسار المبيعات',
    stageNew: 'جديد',
    stageContacted: 'تم التواصل',
    stageQualified: 'تم التأهيل',
    stageQuoted: 'عرض سعر',
    stageNegotiation: 'تفاوض',
    stageWon: 'ناجح',
    stageLost: 'خاسر',
    stageNurture: 'متابعة لاحقة',
    stageDisqualified: 'غير مؤهل',
  },
}

const pipelineStages = [
  ['new', 'stageNew'],
  ['contacted', 'stageContacted'],
  ['qualified', 'stageQualified'],
  ['quoted', 'stageQuoted'],
  ['negotiation', 'stageNegotiation'],
  ['won', 'stageWon'],
  ['lost', 'stageLost'],
  ['nurture', 'stageNurture'],
  ['disqualified', 'stageDisqualified'],
] as const

export default function BeforeDashboard() {
  const { i18n } = useTranslation()
  const locale = (i18n.language || 'fa').split('-')[0] as 'fa' | 'en' | 'ar'
  const t = copy[locale] ?? copy.fa
  const rtl = locale !== 'en'
  const [metrics, setMetrics] = useState<AdvisorMetrics | null>(null)
  const [metricsState, setMetricsState] = useState<'loading' | 'ready' | 'error'>('loading')

  useEffect(() => {
    let cancelled = false

    void fetch('/api/advisor/metrics', {
      credentials: 'same-origin',
      cache: 'no-store',
    })
      .then(async (response) => {
        if (!response.ok) throw new Error('Unable to load advisor metrics')
        return (await response.json()) as AdvisorMetrics
      })
      .then((data) => {
        if (!cancelled) {
          setMetrics(data)
          setMetricsState('ready')
        }
      })
      .catch(() => {
        if (!cancelled) setMetricsState('error')
      })

    return () => {
      cancelled = true
    }
  }, [])

  const metricCards = metrics
    ? [
        { label: t.total, value: metrics.totalLeads },
        { label: t.last30, value: metrics.last30Days },
        { label: t.hot, value: metrics.hotLeads },
        { label: t.warm, value: metrics.warmLeads },
        { label: t.technical, value: metrics.technicalLeads },
        { label: t.information, value: metrics.informationLeads },
        { label: t.overdue, value: metrics.overdueFollowUps },
        { label: t.winRate, value: metrics.winRate === null ? '—' : metrics.winRate + '%' },
      ]
    : []

  return (
    <section className="tbm-admin-dashboard" dir={rtl ? 'rtl' : 'ltr'}>
      <div className="tbm-admin-dashboard__hero">
        <div className="tbm-admin-dashboard__eyebrow">TBM GROUP / CONTENT STUDIO</div>
        <h2>{t.title}</h2>
        <p>{t.subtitle}</p>
        <div className="tbm-admin-dashboard__actions">
          <a href="/" target="_blank" rel="noreferrer">{t.site} ↗</a>
          <span className="tbm-admin-dashboard__seed"><SeedButton /></span>
        </div>
      </div>
      <Banner className="tbm-admin-dashboard__notice" type="info">
        <p>{t.hint}</p>
      </Banner>

      <section className="tbm-admin-sales" aria-labelledby="tbm-sales-title" aria-busy={metricsState === 'loading'}>
        <div className="tbm-admin-sales__header">
          <div>
            <h3 id="tbm-sales-title">{t.salesTitle}</h3>
            <p>{t.salesDescription}</p>
          </div>
          <Link href="/admin/collections/leads">{t.openLeads} ↗</Link>
        </div>

        {metricsState === 'loading' && <p className="tbm-admin-sales__state">{t.loading}</p>}
        {metricsState === 'error' && <p className="tbm-admin-sales__state" role="alert">{t.unavailable}</p>}

        {metrics && (
          <>
            <div className="tbm-admin-sales__metrics">
              {metricCards.map((metric) => (
                <div className="tbm-admin-sales__metric" key={metric.label}>
                  <span>{metric.label}</span>
                  <strong>{metric.value}</strong>
                </div>
              ))}
            </div>
            <div className="tbm-admin-sales__pipeline">
              <h4>{t.pipeline}</h4>
              <div className="tbm-admin-sales__stages">
                {pipelineStages.map(([stage, label]) => (
                  <div className="tbm-admin-sales__stage" key={stage}>
                    <span>{t[label]}</span>
                    <strong>{metrics.stages[stage] ?? 0}</strong>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </section>

      <div className="tbm-admin-dashboard__grid">
        {links.map((item) => (
          <a className="tbm-admin-dashboard__card" href={item.href} key={item.key}>
            <span className="tbm-admin-dashboard__card-arrow">↗</span>
            <strong>{item.label[locale] || item.label.fa}</strong>
            <span>{item.description[locale] || item.description.fa}</span>
          </a>
        ))}
      </div>
    </section>
  )
}

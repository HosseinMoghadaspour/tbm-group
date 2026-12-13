'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  ArrowUpRight,
  BarChart3,
  Bot,
  FilePlus2,
  Film,
  Globe,
  Home,
  Image as ImageIcon,
  Inbox,
  LayoutPanelTop,
  Layers,
  Mail,
  Mails,
  Megaphone,
  Menu,
  Newspaper,
  PackagePlus,
  PhoneCall,
  Settings,
  Sparkles,
  TrendingUp,
  Users,
  Video,
  Workflow,
} from 'lucide-react'
import { useTranslation } from '@payloadcms/ui'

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

type MarketingMetrics = {
  rangeDays: number
  sessions: number
  leadCount: number
  events: Record<string, number>
  topPages: { path: string; views: number }[]
  topChannels: { source: string; medium: string; leads: number }[]
  newsletter: { active: number; pending: number }
  winRate: number | null
  conversionRate: number | null
}

type Locale = 'fa' | 'en' | 'ar'
type Localized = Record<Locale, string>

type QuickAction = {
  href: string
  icon: React.ComponentType<{ size?: number }>
  label: Localized
  description: Localized
}

type SectionLink = {
  href: string
  icon: React.ComponentType<{ size?: number }>
  label: Localized
  hint?: Localized
}

const quickActions: QuickAction[] = [
  {
    href: '/admin/collections/posts/create',
    icon: FilePlus2,
    label: { fa: 'افزودن مقاله', en: 'Add article', ar: 'إضافة مقال' },
    description: { fa: 'ایجاد مقاله یا راهنمای جدید', en: 'Create a new article or guide', ar: 'إنشاء مقال أو دليل جديد' },
  },
  {
    href: '/admin/collections/products/create',
    icon: PackagePlus,
    label: { fa: 'افزودن محصول', en: 'Add product', ar: 'إضافة منتج' },
    description: { fa: 'افزودن محصول به کاتالوگ', en: 'Add a product to the catalog', ar: 'إضافة منتج إلى الكتالوج' },
  },
  {
    href: '/admin/collections/content-automation-runs',
    icon: Sparkles,
    label: { fa: 'بازبینی خروجی AI', en: 'Review AI content', ar: 'مراجعة محتوى AI' },
    description: { fa: 'تأیید مقاله، تصویر و اسلاید', en: 'Approve articles, images and slides', ar: 'اعتماد المقالات والصور والشرائح' },
  },
  {
    href: '/admin/collections/leads',
    icon: Users,
    label: { fa: 'مدیریت سرنخ‌ها', en: 'Manage leads', ar: 'إدارة العملاء المحتملين' },
    description: { fa: 'پیگیری درخواست‌های مشتریان', en: 'Follow up customer requests', ar: 'متابعة طلبات العملاء' },
  },
]

const sections: { title: Localized; links: SectionLink[] }[] = [
  {
    title: { fa: 'محتوای سایت', en: 'Website content', ar: 'محتوى الموقع' },
    links: [
      { href: '/admin/collections/site-pages', icon: LayoutPanelTop, label: { fa: 'صفحات وب‌سایت', en: 'Website pages', ar: 'صفحات الموقع' }, hint: { fa: 'درباره ما، محصولات، تماس', en: 'About, products, contact', ar: 'من نحن، المنتجات، الاتصال' } },
      { href: '/admin/globals/product-categories', icon: Layers, label: { fa: 'دسته‌بندی محصولات', en: 'Product categories', ar: 'فئات المنتجات' }, hint: { fa: 'ویرایش درخت محصولات', en: 'Edit the product tree', ar: 'تعديل شجرة المنتجات' } },
      { href: '/admin/collections/products', icon: PackagePlus, label: { fa: 'محصولات', en: 'Products', ar: 'المنتجات' } },
      { href: '/admin/collections/posts', icon: Newspaper, label: { fa: 'مقالات', en: 'Articles', ar: 'المقالات' } },
      { href: '/admin/collections/presentations', icon: LayoutPanelTop, label: { fa: 'ارائه‌ها', en: 'Presentations', ar: 'العروض' } },
      { href: '/admin/collections/media', icon: ImageIcon, label: { fa: 'رسانه و تصاویر', en: 'Media and images', ar: 'الوسائط والصور' } },
      { href: '/admin/collections/categories', icon: Menu, label: { fa: 'دسته‌بندی مقالات', en: 'Article categories', ar: 'فئات المقالات' } },
      { href: '/admin/globals/home-page', icon: Home, label: { fa: 'صفحه اصلی', en: 'Homepage', ar: 'الصفحة الرئيسية' } },
      { href: '/admin/globals/header', icon: Menu, label: { fa: 'منوی سایت', en: 'Navigation', ar: 'قائمة الموقع' } },
      { href: '/admin/globals/footer', icon: Globe, label: { fa: 'فوتر سایت', en: 'Footer', ar: 'تذييل الموقع' } },
      { href: '/admin/collections/forms', icon: Mail, label: { fa: 'فرم‌های سایت', en: 'Website forms', ar: 'نماذج الموقع' } },
      { href: '/admin/collections/pages', icon: LayoutPanelTop, label: { fa: 'صفحات بلوکی', en: 'Block pages', ar: 'صفحات الكتل' }, hint: { fa: 'صفحه‌های پیشرفته', en: 'Advanced pages', ar: 'صفحات متقدمة' } },
    ],
  },
  {
    title: { fa: 'ویدیو و اینستاگرام', en: 'Video and Instagram', ar: 'الفيديو وإنستغرام' },
    links: [
      { href: '/admin/video-studio', icon: Video, label: { fa: 'استودیوی ویدیو', en: 'Video studio', ar: 'استوديو الفيديو' }, hint: { fa: 'انتشار استوری اینستاگرام', en: 'Publish Instagram stories', ar: 'نشر قصص إنستغرام' } },
      { href: '/admin/collections/videos', icon: Film, label: { fa: 'ویدیوهای سایت', en: 'Website videos', ar: 'فيديوهات الموقع' } },
      { href: '/admin/collections/media', icon: ImageIcon, label: { fa: 'فایل‌های رسانه', en: 'Media files', ar: 'ملفات الوسائط' } },
    ],
  },
  {
    title: { fa: 'استودیوی هوش مصنوعی', en: 'AI Content Studio', ar: 'استوديو المحتوى الذكي' },
    links: [
      { href: '/admin/ai-queue', icon: Sparkles, label: { fa: 'صف محتوای AI', en: 'AI content queue', ar: 'صف محتوى AI' }, hint: { fa: 'بازبینی و زمان‌بندی انتشار', en: 'Review and schedule publishing', ar: 'المراجعة وجدولة النشر' } },
      { href: '/admin/collections/content-automation-plans', icon: Workflow, label: { fa: 'برنامه‌های تولید محتوا', en: 'Content plans', ar: 'خطط المحتوى' } },
      { href: '/admin/collections/content-automation-runs', icon: Sparkles, label: { fa: 'بازبینی خروجی‌ها', en: 'Content review', ar: 'مراجعة المحتوى' } },
      { href: '/admin/globals/content-ai-settings', icon: Settings, label: { fa: 'تنظیمات هوش مصنوعی', en: 'AI settings', ar: 'إعدادات AI' } },
    ],
  },
  {
    title: { fa: 'فروش و CRM', en: 'Sales and CRM', ar: 'المبيعات وCRM' },
    links: [
      { href: '/admin/collections/leads', icon: Users, label: { fa: 'سرنخ‌های فروش', en: 'Sales leads', ar: 'العملاء المحتملون' } },
      { href: '/admin/collections/phone-calls', icon: PhoneCall, label: { fa: 'تماس‌های تلفنی', en: 'Phone calls', ar: 'المكالمات الهاتفية' } },
      { href: '/admin/collections/chat-conversations', icon: Bot, label: { fa: 'گفتگوهای مشاور', en: 'Advisor conversations', ar: 'محادثات المستشار' } },
      { href: '/admin/collections/form-submissions', icon: Inbox, label: { fa: 'درخواست‌های فرم', en: 'Form submissions', ar: 'طلبات النماذج' } },
      { href: '/admin/globals/advisor-settings', icon: Settings, label: { fa: 'تنظیمات مشاور هوشمند', en: 'Smart Advisor settings', ar: 'إعدادات المستشار الذكي' } },
    ],
  },
  {
    title: { fa: 'بازاریابی', en: 'Marketing', ar: 'التسويق' },
    links: [
      { href: '/admin/marketing-tools', icon: Megaphone, label: { fa: 'ابزارهای بازاریابی', en: 'Marketing tools', ar: 'أدوات التسويق' }, hint: { fa: 'لینک UTM و وضعیت اتصال سرویس‌ها', en: 'UTM builder and integration status', ar: 'منشئ UTM وحالة الاتصال' } },
      { href: '/admin/collections/analytics-events', icon: BarChart3, label: { fa: 'رویدادهای بازاریابی', en: 'Marketing events', ar: 'الأحداث التسويقية' }, hint: { fa: 'بازدید، کلیک و ارسال فرم', en: 'Views, clicks and submissions', ar: 'المشاهدات والنقرات والإرسال' } },
      { href: '/admin/collections/subscribers', icon: Mails, label: { fa: 'اعضای خبرنامه', en: 'Newsletter subscribers', ar: 'مشتركو النشرة' } },
    ],
  },
  {
    title: { fa: 'تنظیمات', en: 'Settings', ar: 'الإعدادات' },
    links: [
      { href: '/admin/collections/users', icon: Users, label: { fa: 'کاربران پنل', en: 'Admin users', ar: 'مستخدمو اللوحة' } },
      { href: '/admin/collections/redirects', icon: Globe, label: { fa: 'ریدایرکت‌ها', en: 'Redirects', ar: 'إعادة التوجيه' } },
    ],
  },
]

const copy = {
  fa: {
    eyebrow: 'TBM GROUP / ADMIN',
    title: 'مدیریت وب‌سایت TBM',
    subtitle: 'همه‌چیز در یک نگاه؛ محتوا، هوش مصنوعی و فروش را ساده و سریع مدیریت کنید.',
    site: 'مشاهده سایت',
    newArticle: 'مقاله جدید',
    plans: 'برنامه‌های محتوا',
    quickTitle: 'کارهای پرکاربرد',
    sectionsTitle: 'دسترسی سریع',
    checklistTitle: 'شروع سریع',
    checklist: [
      { title: 'اطلاعات شرکت را کامل کنید', text: 'حقایق تأییدشده و متن مرجع AI را در تنظیمات وارد کنید.', href: '/admin/globals/content-ai-settings', action: 'تنظیمات AI' },
      { title: 'یک برنامه تولید محتوا بسازید', text: 'موضوع، زبان، نوع خروجی و زمان‌بندی را مشخص کنید.', href: '/admin/collections/content-automation-plans/create', action: 'ساخت برنامه' },
      { title: 'خروجی‌ها را بازبینی کنید', text: 'مقاله، تصویر و اسلاید را بررسی و تأیید کنید.', href: '/admin/collections/content-automation-runs', action: 'بازبینی' },
    ],
    salesTitle: 'وضعیت فروش و CRM',
    salesDescription: 'نمای کلی سرنخ‌ها و پیگیری‌های ثبت‌شده.',
    openLeads: 'مدیریت سرنخ‌ها',
    loading: 'در حال دریافت آمار…',
    unavailable: 'دریافت آمار ممکن نشد.',
    total: 'کل سرنخ‌ها',
    last30: '۳۰ روز اخیر',
    hot: 'آماده پیگیری',
    overdue: 'پیگیری عقب‌افتاده',
    winRate: 'نرخ برد',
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
    marketingTitle: 'عملکرد بازاریابی',
    marketingDescription: 'بازدیدها، فرم‌ها، سرنخ‌ها و کانال‌های جذب در ۳۰ روز گذشته.',
    sessions: 'بازدیدکننده',
    pageViews: 'بازدید صفحه',
    formSubmits: 'ارسال فرم',
    marketingLeads: 'سرنخ جدید',
    subscribers: 'عضو فعال خبرنامه',
    conversion: 'نرخ تبدیل',
    topPages: 'پربازدیدترین صفحه‌ها',
    channels: 'کانال‌های جذب سرنخ',
    noData: 'هنوز داده‌ای ثبت نشده است.',
    openAnalytics: 'همه رویدادها',
    marketingLoading: 'در حال دریافت آمار بازاریابی…',
    marketingUnavailable: 'دریافت آمار بازاریابی ممکن نشد.',
    newsletterPending: 'در انتظار تأیید',
    note: 'انتخاب‌گر «زبان پنل» ظاهر مدیریت را تغییر می‌دهد؛ برای ترجمه محتوا از انتخاب‌گر locale داخل هر سند استفاده کنید. تغییرات پس از ذخیره در سایت نمایش داده می‌شوند.',
  },
  en: {
    eyebrow: 'TBM GROUP / ADMIN',
    title: 'TBM website management',
    subtitle: 'Everything in one place; manage content, AI and sales simply and quickly.',
    site: 'View website',
    newArticle: 'New article',
    plans: 'Content plans',
    quickTitle: 'Frequently used',
    sectionsTitle: 'Quick access',
    checklistTitle: 'Quick start',
    checklist: [
      { title: 'Complete company facts', text: 'Add approved facts and AI reference notes.', href: '/admin/globals/content-ai-settings', action: 'AI settings' },
      { title: 'Create a content plan', text: 'Choose topic, language, output and schedule.', href: '/admin/collections/content-automation-plans/create', action: 'Create plan' },
      { title: 'Review generated content', text: 'Review and approve articles, images and slides.', href: '/admin/collections/content-automation-runs', action: 'Review' },
    ],
    salesTitle: 'Sales and CRM status',
    salesDescription: 'Overview of leads and recorded follow-ups.',
    openLeads: 'Manage leads',
    loading: 'Loading metrics…',
    unavailable: 'Could not load metrics.',
    total: 'Total leads',
    last30: 'Last 30 days',
    hot: 'Priority follow-up',
    overdue: 'Overdue follow-ups',
    winRate: 'Win rate',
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
    marketingTitle: 'Marketing performance',
    marketingDescription: 'Visits, forms, leads and acquisition channels over the last 30 days.',
    sessions: 'Visitors',
    pageViews: 'Page views',
    formSubmits: 'Form submits',
    marketingLeads: 'New leads',
    subscribers: 'Active subscribers',
    conversion: 'Conversion rate',
    topPages: 'Top pages',
    channels: 'Lead channels',
    noData: 'No data recorded yet.',
    openAnalytics: 'All events',
    marketingLoading: 'Loading marketing metrics…',
    marketingUnavailable: 'Could not load marketing metrics.',
    newsletterPending: 'Pending confirmation',
    note: 'The “Admin language” selector changes the interface; use the locale selector inside each document to translate content. Changes appear on the website after saving.',
  },
  ar: {
    eyebrow: 'TBM GROUP / ADMIN',
    title: 'إدارة موقع TBM',
    subtitle: 'كل شيء في مكان واحد؛ أدر المحتوى والذكاء الاصطناعي والمبيعات بسهولة وسرعة.',
    site: 'عرض الموقع',
    newArticle: 'مقال جديد',
    plans: 'خطط المحتوى',
    quickTitle: 'الأكثر استخداماً',
    sectionsTitle: 'وصول سريع',
    checklistTitle: 'بداية سريعة',
    checklist: [
      { title: 'أكمل حقائق الشركة', text: 'أضف الحقائق المعتمدة وملاحظات AI المرجعية.', href: '/admin/globals/content-ai-settings', action: 'إعدادات AI' },
      { title: 'أنشئ خطة محتوى', text: 'حدد الموضوع واللغة والمخرجات والجدولة.', href: '/admin/collections/content-automation-plans/create', action: 'إنشاء خطة' },
      { title: 'راجع المحتوى المُنشأ', text: 'راجع واعتمد المقالات والصور والشرائح.', href: '/admin/collections/content-automation-runs', action: 'مراجعة' },
    ],
    salesTitle: 'حالة المبيعات وCRM',
    salesDescription: 'نظرة عامة على العملاء المحتملين والمتابعات.',
    openLeads: 'إدارة العملاء المحتملين',
    loading: 'جارٍ تحميل المؤشرات…',
    unavailable: 'تعذر تحميل المؤشرات.',
    total: 'إجمالي العملاء',
    last30: 'آخر 30 يوماً',
    hot: 'متابعة ذات أولوية',
    overdue: 'متابعات متأخرة',
    winRate: 'معدل الفوز',
    pipeline: 'مسار المبيعات',
    stageNew: 'جديد',
    stageContacted: 'تم التواصل',
    stageQualified: 'مؤهل',
    stageQuoted: 'عرض سعر',
    stageNegotiation: 'تفاوض',
    stageWon: 'ناجح',
    stageLost: 'خاسر',
    stageNurture: 'متابعة لاحقة',
    stageDisqualified: 'غير مؤهل',
    marketingTitle: 'أداء التسويق',
    marketingDescription: 'الزيارات والنماذج والعملاء المحتملون وقنوات الجذب خلال 30 يوماً.',
    sessions: 'الزوار',
    pageViews: 'مشاهدات الصفحات',
    formSubmits: 'إرسال النماذج',
    marketingLeads: 'عملاء جدد',
    subscribers: 'مشتركون نشطون',
    conversion: 'معدل التحويل',
    topPages: 'أكثر الصفحات زيارة',
    channels: 'قنوات جذب العملاء',
    noData: 'لا توجد بيانات بعد.',
    openAnalytics: 'كل الأحداث',
    marketingLoading: 'جارٍ تحميل مؤشرات التسويق…',
    marketingUnavailable: 'تعذر تحميل مؤشرات التسويق.',
    newsletterPending: 'بانتظار التأكيد',
    note: 'محدد «لغة اللوحة» يغيّر واجهة الإدارة؛ استخدم محدد اللغة داخل كل مستند لترجمة المحتوى. تظهر التغييرات على الموقع بعد الحفظ.',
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
  const locale = ((i18n.language || 'fa').split('-')[0] || 'fa') as Locale
  const t = copy[locale] ?? copy.fa
  const rtl = locale !== 'en'
  const [metrics, setMetrics] = useState<AdvisorMetrics | null>(null)
  const [metricsState, setMetricsState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [marketing, setMarketing] = useState<MarketingMetrics | null>(null)
  const [marketingState, setMarketingState] = useState<'loading' | 'ready' | 'error'>('loading')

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

  useEffect(() => {
    let cancelled = false

    void fetch('/api/marketing/metrics', {
      credentials: 'same-origin',
      cache: 'no-store',
    })
      .then(async (response) => {
        if (!response.ok) throw new Error('Unable to load marketing metrics')
        return (await response.json()) as MarketingMetrics
      })
      .then((data) => {
        if (!cancelled) {
          setMarketing(data)
          setMarketingState('ready')
        }
      })
      .catch(() => {
        if (!cancelled) setMarketingState('error')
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
        { label: t.overdue, value: metrics.overdueFollowUps },
        { label: t.winRate, value: metrics.winRate === null ? '—' : metrics.winRate + '%' },
      ]
    : []

  return (
    <section className="tbm-admin-dashboard" dir={rtl ? 'rtl' : 'ltr'}>
      <div className="tbm-admin-dashboard__hero">
        <div>
          <p className="tbm-admin-dashboard__eyebrow">{t.eyebrow}</p>
          <h2>{t.title}</h2>
          <p>{t.subtitle}</p>
        </div>
        <div className="tbm-admin-dashboard__actions">
          <a href="/" target="_blank" rel="noreferrer">
            <Globe size={15} />{t.site}
          </a>
          <Link href="/admin/collections/posts/create">
            <FilePlus2 size={15} />{t.newArticle}
          </Link>
          <Link href="/admin/collections/content-automation-plans">
            <Sparkles size={15} />{t.plans}
          </Link>
        </div>
      </div>

      <div className="tbm-admin-quick">
        <div className="tbm-admin-section__title"><span />{t.quickTitle}</div>
        <div className="tbm-admin-quick__grid">
          {quickActions.map((action) => {
            const Icon = action.icon
            return (
              <Link href={action.href} className="tbm-admin-quick__card" key={action.href}>
                <span className="tbm-admin-quick__icon"><Icon size={19} /></span>
                <strong>{action.label[locale] || action.label.fa}</strong>
                <small>{action.description[locale] || action.description.fa}</small>
                <ArrowUpRight size={14} className="tbm-admin-quick__arrow" />
              </Link>
            )
          })}
        </div>
      </div>

      <div className="tbm-admin-checklist">
        <div className="tbm-admin-section__title"><span />{t.checklistTitle}</div>
        <div className="tbm-admin-checklist__grid">
          {t.checklist.map((item, index) => (
            <div className="tbm-admin-checklist__item" key={item.title}>
              <b>{index + 1}</b>
              <div>
                <strong>{item.title}</strong>
                <p>{item.text}</p>
                <Link href={item.href}>{item.action}<ArrowUpRight size={12} /></Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="tbm-admin-sections">
        <div className="tbm-admin-section__title"><span />{t.sectionsTitle}</div>
        <div className="tbm-admin-sections__grid">
          {sections.map((section) => (
            <section className="tbm-admin-section" key={section.title.fa}>
              <h3>{section.title[locale] || section.title.fa}</h3>
              <div className="tbm-admin-section__links">
                {section.links.map((link) => {
                  const Icon = link.icon
                  return (
                    <Link href={link.href} key={link.href} title={link.hint?.[locale] || link.label[locale]}>
                      <Icon size={15} />
                      <span>{link.label[locale] || link.label.fa}</span>
                      <ArrowUpRight size={12} />
                    </Link>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      </div>

      <section className="tbm-admin-sales" aria-busy={metricsState === 'loading'}>
        <div className="tbm-admin-sales__header">
          <div>
            <h3>{t.salesTitle}</h3>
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

      <section className="tbm-admin-marketing" aria-busy={marketingState === 'loading'}>
        <div className="tbm-admin-sales__header">
          <div>
            <h3><TrendingUp size={16} />{t.marketingTitle}</h3>
            <p>{t.marketingDescription}</p>
          </div>
          <Link href="/admin/collections/analytics-events">{t.openAnalytics} ↗</Link>
        </div>

        {marketingState === 'loading' && <p className="tbm-admin-sales__state">{t.marketingLoading}</p>}
        {marketingState === 'error' && <p className="tbm-admin-sales__state" role="alert">{t.marketingUnavailable}</p>}

        {marketing && (
          <>
            <div className="tbm-admin-marketing__metrics">
              {[
                { label: t.sessions, value: marketing.sessions },
                { label: t.pageViews, value: marketing.events.page_view ?? 0 },
                { label: t.formSubmits, value: marketing.events.form_submit ?? 0 },
                { label: t.marketingLeads, value: marketing.leadCount },
                { label: t.subscribers, value: marketing.newsletter.active },
                {
                  label: t.conversion,
                  value: marketing.conversionRate === null ? '—' : marketing.conversionRate + '%',
                },
              ].map((metric) => (
                <div className="tbm-admin-sales__metric" key={metric.label}>
                  <span>{metric.label}</span>
                  <strong>{metric.value}</strong>
                </div>
              ))}
            </div>

            <div className="tbm-admin-marketing__grid">
              <div className="tbm-admin-marketing__panel">
                <h4>{t.topPages}</h4>
                {marketing.topPages.length ? (
                  <ul>
                    {marketing.topPages.map((page) => (
                      <li key={page.path}>
                        <span title={page.path}>{page.path}</span>
                        <b>{page.views}</b>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="tbm-admin-sales__state">{t.noData}</p>
                )}
              </div>

              <div className="tbm-admin-marketing__panel">
                <h4>{t.channels}</h4>
                {marketing.topChannels.length ? (
                  <ul>
                    {marketing.topChannels.map((channel) => (
                      <li key={channel.source + channel.medium}>
                        <span title={channel.source + ' / ' + channel.medium}>
                          {channel.source} <small>/ {channel.medium}</small>
                        </span>
                        <b>{channel.leads}</b>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="tbm-admin-sales__state">{t.noData}</p>
                )}
                <p className="tbm-admin-marketing__foot">
                  <Mails size={13} />
                  {marketing.newsletter.active} {t.subscribers} · {marketing.newsletter.pending} {t.newsletterPending}
                </p>
              </div>
            </div>
          </>
        )}
      </section>

      <p className="tbm-admin-note">{t.note}</p>
    </section>
  )
}

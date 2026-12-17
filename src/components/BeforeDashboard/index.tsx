'use client'

import Link from 'next/link'
import { ArrowUpRight, Globe, Handshake, MessageSquareText, PhoneCall, Sparkles } from 'lucide-react'

import './index.scss'

type Locale = 'fa' | 'en' | 'ar'

const copy = {
  fa: {
    eyebrow: 'TBM GROUP / ADMIN',
    title: 'خیلی خوش آمدید',
    subtitle: 'از اینجا کارهای اصلی را در چند ثانیه انجام دهید؛ همه‌چیز ساده و روشن است.',
    site: 'مشاهده سایت',
    cards: [
      { href: '/admin/content-studio', title: 'استودیو محتوا', text: 'یک پرامپت بنویسید تا مقاله یا ویدیو ساخته شود؛ بعد از دیدن، تایید یا رد کنید و زمان انتشار بدهید.', action: 'ساخت محتوا' },
      { href: '/admin/chat-settings', title: 'مدیریت چت', text: 'اطلاعات و توضیحات شرکت را بنویسید تا چت‌بات بر اساس آن مشتری را راهنمایی کند و به تماس با پشتیبانی تشویق کند.', action: 'تنظیم چت' },
      { href: '/admin/telefonchi', title: 'تماس‌های تلفنچی', text: 'تماس‌های ورودی و خروجی به‌صورت مرتب و دسته‌بندی‌شده؛ بی‌پاسخ‌ها و تماس‌های پیگیری‌نشده مشخص هستند.', action: 'دیدن تماس‌ها' },
      { href: '/admin/didar', title: 'مشتریان دیدار (CRM)', text: 'سرنخ‌های سایت و وضعیت ارسال آن‌ها به دیدار، دسته‌بندی‌شده بر اساس مرحله فروش.', action: 'دیدن مشتریان' },
    ],
    goalTitle: 'هدف اصلی سایت',
    goalText: 'راهنمایی ساده مشتری و تشویق او به تماس با پشتیبانی؛ پشتیبانی خودش کار فروش را ادامه می‌دهد. شماره پشتیبانی: ۰۲۱ ۸۸۷۰ ۰۲۸۰',
  },
  en: {
    eyebrow: 'TBM GROUP / ADMIN',
    title: 'Welcome',
    subtitle: 'Everything you need is here in a few simple steps.',
    site: 'View website',
    cards: [
      { href: '/admin/content-studio', title: 'Content studio', text: 'Write one prompt to generate an article or video plan. Review it, approve or reject it, and set a publish time.', action: 'Create content' },
      { href: '/admin/chat-settings', title: 'Chat management', text: 'Write company information and instructions so the chat guides customers and encourages them to call support.', action: 'Edit chat' },
      { href: '/admin/telefonchi', title: 'Telefonchi calls', text: 'Incoming and outgoing calls, neatly categorised, with unanswered calls easy to spot.', action: 'View calls' },
      { href: '/admin/didar', title: 'Didar customers (CRM)', text: 'Website leads and their Didar sync status, grouped by sales stage.', action: 'View customers' },
    ],
    goalTitle: 'Main website goal',
    goalText: 'Guide customers simply and encourage them to call support; support handles the sale. Support phone: +98 21 8870 0280',
  },
  ar: {
    eyebrow: 'TBM GROUP / ADMIN',
    title: 'مرحباً بك',
    subtitle: 'كل ما تحتاجه هنا في خطوات بسيطة وواضحة.',
    site: 'عرض الموقع',
    cards: [
      { href: '/admin/content-studio', title: 'استوديو المحتوى', text: 'اكتب أمراً واحداً لإنشاء مقال أو خطة فيديو، ثم راجعها ووافق أو ارفض وحدد وقت النشر.', action: 'إنشاء محتوى' },
      { href: '/admin/chat-settings', title: 'إدارة المحادثة', text: 'اكتب معلومات الشركة وتعليمات المحادثة ليرشد العميل ويشجعه على الاتصال بالدعم.', action: 'تعديل المحادثة' },
      { href: '/admin/telefonchi', title: 'مكالمات تلفنتشي', text: 'المكالمات الواردة والصادرة مصنفة ومرتبة، مع تمييز المكالمات التي لم يُرد عليها.', action: 'عرض المكالمات' },
      { href: '/admin/didar', title: 'عملاء ديدار (CRM)', text: 'عملاء الموقع وحالة مزامنتهم مع ديدار، مصنفون حسب مرحلة البيع.', action: 'عرض العملاء' },
    ],
    goalTitle: 'هدف الموقع الرئيسي',
    goalText: 'إرشاد العميل ببساطة وتشجيعه على الاتصال بالدعم؛ الدعم يتولى البيع. هاتف الدعم: 021 8870 0280',
  },
} as const

const icons = [Sparkles, MessageSquareText, PhoneCall, Handshake]

export default function BeforeDashboard() {
  // The simplified admin is Persian-first for the TBM team.
  const locale: Locale = 'fa'
  const t = copy[locale]
  const rtl = true

  return (
    <section className="tbm-admin-dashboard tbm-simple-home" dir={rtl ? 'rtl' : 'ltr'}>
      <div className="tbm-admin-dashboard__hero">
        <div>
          <p className="tbm-admin-dashboard__eyebrow">{t.eyebrow}</p>
          <h2>{t.title}</h2>
          <p>{t.subtitle}</p>
        </div>
        <div className="tbm-admin-dashboard__actions">
          <a href="/" target="_blank" rel="noreferrer">
            <Globe size={15} />
            {t.site}
          </a>
        </div>
      </div>

      <div className="tbm-simple-home__grid">
        {t.cards.map((card, index) => {
          const Icon = icons[index] || Sparkles
          return (
            <Link href={card.href} className="tbm-simple-home__card" key={card.href}>
              <span className="tbm-simple-home__icon">
                <Icon size={22} />
              </span>
              <strong>{card.title}</strong>
              <p>{card.text}</p>
              <span className="tbm-simple-home__action">
                {card.action}
                <ArrowUpRight size={14} />
              </span>
            </Link>
          )
        })}
      </div>

      <div className="tbm-simple-home__goal">
        <strong>{t.goalTitle}</strong>
        <p>{t.goalText}</p>
      </div>
    </section>
  )
}

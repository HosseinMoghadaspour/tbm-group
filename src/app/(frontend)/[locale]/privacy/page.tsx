import type { Metadata } from 'next'
import { Clock3, ShieldCheck } from 'lucide-react'
import { BrandLogo } from '@/components/BrandLogo'
import { DepthDecor } from '@/components/DepthDecor'
import { SupportPhoneList } from '@/components/SupportBand/SupportPhoneList'
import { supportHours } from '@/data/support'
import type { Locale } from '@/i18n/routing'
import { withBrand } from '@/utilities/seoTitle'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { getServerSideURL } from '@/utilities/getURL'
import {
  buildAlternates,
  INDEX_ROBOTS,
  localizedUrl,
  openGraphAlternateLocales,
  openGraphLocale,
  schemaLanguage,
} from '@/utilities/seo'

const content = {
  fa: {
    title: 'سیاست حریم خصوصی و کوکی‌ها',
    intro: 'این صفحه توضیح می‌دهد گروه صنعتی TBM چه اطلاعاتی را از بازدیدکنندگان سایت دریافت می‌کند، چگونه از آن استفاده می‌کند و شما چه حق انتخاب‌هایی دارید.',
    sections: [
      {
        title: 'چه اطلاعاتی دریافت می‌کنیم؟',
        body: 'وقتی فرم تماس، استعلام قیمت، گارانتی یا درخواست مشاوره را ارسال می‌کنید، نام، شماره تماس، ایمیل، شرکت، شهر و متن درخواست شما را ذخیره می‌کنیم. رویدادهای تحلیلی (بازدید صفحه، کلیک و ارسال فرم) به‌صورت ناشناس و بدون نام، تلفن یا ایمیل ثبت می‌شوند.',
      },
      {
        title: 'چرا این اطلاعات را نگه می‌داریم؟',
        body: 'برای پاسخ به درخواست شما، پیگیری فروش و خدمات پس از فروش، بهبود تجربهٔ سایت و سنجش اثربخشی کانال‌های بازاریابی. اطلاعات شخصی را برای مقاصد دیگر یا تبلیغات شخص ثالث استفاده نمی‌کنیم.',
      },
      {
        title: 'کوکی‌ها',
        body: 'کوکی‌های ضروری برای عملکرد سایت و کوکی‌ها و رویدادهای تحلیلی ناشناس برای بهبود تجربهٔ سایت همیشه فعال هستند. اطلاعات شخصی مانند نام، تلفن یا ایمیل در این رویدادها ذخیره نمی‌شود. می‌توانید کوکی‌های ذخیره‌شده را از تنظیمات مرورگر خود پاک کنید.',
      },
      {
        title: 'خبرنامه و تأیید دوعاملی',
        body: 'عضویت در خبرنامه فقط پس از بازکردن لینک تأیید در ایمیل شما فعال می‌شود. تا زمانی که تأیید نکنید ایمیلی ارسال نمی‌شود و هر ایمیل حاوی لینک لغو عضویت است.',
      },
      {
        title: 'مدت نگهداری و امنیت',
        body: 'اطلاعات درخواست‌ها فقط تا زمان پیگیری و مطابق رویهٔ داخلی TBM نگهداری می‌شود. دسترسی به اطلاعات مشتریان محدود به پرسنل مجاز است و از طریق ابزارهای کنترل‌شده انجام می‌شود.',
      },
      {
        title: 'حقوق شما',
        body: 'می‌توانید برای مشاهده، اصلاح یا حذف اطلاعات خود با info@tbmgroup.ir تماس بگیرید. درخواست شما در چارچوب قوانین و رویه‌های شرکت بررسی می‌شود.',
      },
    ],
    contactTitle: 'تماس درباره حریم خصوصی',
  },
  en: {
    title: 'Privacy and cookie policy',
    intro: 'This page explains what TBM Industrial Group collects from website visitors, how it is used and what choices you have.',
    sections: [
      {
        title: 'What we collect',
        body: 'When you submit a contact, quotation, warranty or advisory form we store your name, phone number, email, company, city and request text. Analytics events (page views, clicks and form submissions) are stored anonymously without names, phone numbers or emails.',
      },
      {
        title: 'Why we keep it',
        body: 'To answer your request, follow up on sales and after-sales service, improve the website experience and measure marketing channel effectiveness. We do not sell personal data or use it for third-party advertising.',
      },
      {
        title: 'Cookies',
        body: 'Essential cookies for website functionality and anonymous analytics cookies/events are always active to improve the site experience. No personal data such as name, phone or email is stored in these events. You can clear stored cookies from your browser settings.',
      },
      {
        title: 'Newsletter and double opt-in',
        body: 'Newsletter membership becomes active only after you open the confirmation link in your inbox. No newsletter is sent before confirmation, and every email includes an unsubscribe link.',
      },
      {
        title: 'Retention and security',
        body: 'Request data is retained only for follow-up and according to TBM internal procedures. Access to customer data is limited to authorised staff and controlled systems.',
      },
      {
        title: 'Your rights',
        body: 'You can contact info@tbmgroup.ir to request access, correction or deletion of your data. Requests are reviewed under applicable company policies and legal requirements.',
      },
    ],
    contactTitle: 'Privacy contact',
  },
  ar: {
    title: 'سياسة الخصوصية وملفات الارتباط',
    intro: 'توضح هذه الصفحة ما تجمعه مجموعة TBM الصناعية من زوار الموقع وكيف يُستخدم وما الخيارات المتاحة لكم.',
    sections: [
      {
        title: 'ما الذي نجمعه',
        body: 'عند إرسال نموذج الاتصال أو طلب السعر أو الضمان أو الاستشارة نخزّن الاسم ورقم الهاتف والبريد والشركة والمدينة ونص الطلب. تُسجّل أحداث التحليلات (مشاهدات الصفحات والنقرات وإرسال النماذج) بشكل مجهول دون أسماء أو هواتف أو بريد.',
      },
      {
        title: 'لماذا نحتفظ بها',
        body: 'للرد على طلبكم ومتابعة المبيعات وخدمات ما بعد البيع وتحسين تجربة الموقع وقياس فعالية قنوات التسويق. لا نبيع البيانات الشخصية ولا نستخدمها لإعلانات طرف ثالث.',
      },
      {
        title: 'ملفات الارتباط',
        body: 'ملفات الارتباط الضرورية ل عمل الموقع وملفات وأحداث التحليلات المجهولة تعمل دائماً لتحسين تجربة الموقع. لا تُخزّن بيانات شخصية مثل الاسم أو الهاتف أو البريد في هذه الأحداث. يمكنكم مسح ملفات الارتباط المخزنة من إعدادات المتصفح.',
      },
      {
        title: 'النشرة والتأكيد المزدوج',
        body: 'لا يصبح الاشتراك في النشرة فعالاً إلا بعد فتح رابط التأكيد في بريدكم. لا تُرسل أي نشرة قبل التأكيد، وكل رسالة تحتوي رابط إلغاء الاشتراك.',
      },
      {
        title: 'الاحتفاظ والأمان',
        body: 'تُحفظ بيانات الطلب فقط للمتابعة ووفق إجراءات TBM الداخلية. الوصول إلى بيانات العملاء مقصور على الموظفين المصرح لهم والأنظمة الخاضعة للرقابة.',
      },
      {
        title: 'حقوقكم',
        body: 'يمكنكم مراسلة info@tbmgroup.ir لطلب الوصول إلى بياناتكم أو تصحيحها أو حذفها. تُراجع الطلبات وفق سياسات الشركة والمتطلبات القانونية.',
      },
    ],
    contactTitle: 'التواصل بشأن الخصوصية',
  },
} as const

type Props = { params: Promise<{ locale: Locale }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = content[locale] ?? content.fa
  const canonical = localizedUrl(locale, '/privacy')
  const alternates = buildAlternates({ locale, path: '/privacy' })

  return {
    title: { absolute: withBrand(t.title) },
    description: t.intro,
    alternates,
    robots: INDEX_ROBOTS,
    openGraph: mergeOpenGraph({
      type: 'website',
      title: t.title,
      description: t.intro,
      url: canonical,
      siteName: 'TBM Group',
      locale: openGraphLocale(locale),
      alternateLocale: openGraphAlternateLocales(locale),
    }),
    twitter: {
      card: 'summary_large_image',
      title: withBrand(t.title),
      description: t.intro,
      images: ['/og/tbm-og.png'],
    },
  }
}

export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params
  const t = content[locale] ?? content.fa
  const rtl = locale !== 'en'
  const base = getServerSideURL()
  const url = base + '/' + locale + '/privacy'
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': url + '#webpage',
        url,
        name: t.title,
        inLanguage: schemaLanguage(locale),
        isPartOf: { '@id': base + '/#website' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: locale === 'en' ? 'Home' : locale === 'ar' ? 'الرئيسية' : 'صفحه اصلی', item: base + '/' + locale },
          { '@type': 'ListItem', position: 2, name: t.title, item: url },
        ],
      },
    ],
  }

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#061729] px-5 pb-20 pt-32 text-white md:pt-36" dir={rtl ? 'rtl' : 'ltr'}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_0%,rgba(201,157,85,.16),transparent_42%),radial-gradient(ellipse_at_100%_100%,rgba(35,182,200,.1),transparent_46%)]"
      />
      <DepthDecor variant="both" side="both" bounded />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />
      <div className="relative z-[2] mx-auto max-w-3xl">
        <div className="relative mb-6 w-[152px] rounded-2xl border border-[#fff6e0]/90 bg-gradient-to-br from-[#fffaf0] via-[#ead9bb] to-[#d4ba8c] px-4 pb-3 pt-2.5 shadow-[0_18px_38px_rgba(0,0,0,.38),0_0_0_5px_rgba(201,157,85,.1)]">
          <BrandLogo
            className="block h-auto w-full object-contain"
            width={150}
            height={55}
            priority
            alt={locale === 'en' ? 'TBM Industrial Group' : locale === 'ar' ? 'مجموعة TBM الصناعية' : 'گروه صنعتی TBM'}
          />
        </div>
        <p className="mb-3 text-xs font-black tracking-[0.18em] text-[#c99d55]">
          {locale === 'en' ? 'TBM GROUP / PRIVACY' : locale === 'ar' ? 'مجموعة TBM / الخصوصية' : 'گروه صنعتی TBM / حریم خصوصی'}
        </p>
        <h1 className="mb-5 text-3xl font-black leading-tight text-white md:text-4xl">{t.title}</h1>
        <p className="mb-10 text-sm leading-8 text-white/70">{t.intro}</p>

        <div className="space-y-8">
          {t.sections.map((section, index) => (
            <section key={section.title} id={index === 2 ? 'cookies' : undefined}>
              <h2 className="mb-2 text-lg font-extrabold text-[#efd39d]">{section.title}</h2>
              <p className="text-sm leading-8 text-white/70">{section.body}</p>
            </section>
          ))}
        </div>

        <section className="relative mt-12 overflow-hidden rounded-2xl border border-[#c99d55]/35 bg-[#081f33] p-5 shadow-[0_18px_38px_rgba(0,0,0,.18)] transition duration-300 hover:-translate-y-1 hover:border-[#c99d55]/60 hover:shadow-[0_24px_50px_rgba(0,0,0,.3)]">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold text-[#efd39d]">
            <ShieldCheck size={20} aria-hidden="true" />
            {t.contactTitle}
          </h2>
          <p className="text-sm leading-8 text-white/70">
            <a className="text-[#efd39d] underline" href="mailto:info@tbmgroup.ir">info@tbmgroup.ir</a>
          </p>
          <p className="mt-3 flex items-center gap-2 text-xs text-white/60">
            <Clock3 size={14} aria-hidden="true" className="shrink-0 text-[#efd39d]" />
            {supportHours[locale] ?? supportHours.fa}
          </p>
          <div className="mt-4">
            <SupportPhoneList
              locale={locale}
              ids={['tehran', 'salesPrimary', 'afterSales', 'emergency']}
            />
          </div>
          <p className="mt-4 text-xs text-white/45">
            {locale === 'en'
              ? 'TBM Industrial Group — Dezful, Khuzestan, Iran'
              : locale === 'ar'
                ? 'مجموعة TBM الصناعية — دزفول، خوزستان، إيران'
                : 'گروه صنعتی TBM — دزفول، خوزستان، ایران'}
          </p>
        </section>
      </div>
    </main>
  )
}

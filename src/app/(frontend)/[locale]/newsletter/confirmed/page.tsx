import type { Metadata } from 'next'
import Link from 'next/link'

import type { Locale } from '@/i18n/routing'

type Props = {
  params: Promise<{ locale: Locale }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

type Status = 'confirmed' | 'unsubscribed' | 'invalid' | 'expired'

const copy = {
  fa: {
    eyebrow: 'گروه صنعتی TBM / خبرنامه',
    confirmed: {
      title: 'عضویت شما تأیید شد',
      text: 'از این پس راهنماهای فنی، مقالات و اطلاع‌رسانی محصولات TBM را دریافت می‌کنید. هر زمان بخواهید می‌توانید از لینک انتهای ایمیل انصراف دهید.',
    },
    unsubscribed: {
      title: 'عضویت شما لغو شد',
      text: 'ایمیل شما از فهرست خبرنامه حذف شد. اگر دوباره مایل بودید، از فرم انتهای سایت عضو شوید.',
    },
    invalid: {
      title: 'لینک معتبر نیست',
      text: 'این لینک منقضی شده یا قبلاً استفاده شده است. لطفاً دوباره از فرم خبرنامه درخواست کنید.',
    },
    expired: {
      title: 'لینک منقضی شده است',
      text: 'برای تأیید عضویت، دوباره از فرم خبرنامه درخواست بفرستید تا لینک تازه دریافت کنید.',
    },
    home: 'بازگشت به صفحه اصلی',
    products: 'مشاهده محصولات',
  },
  en: {
    eyebrow: 'TBM GROUP / NEWSLETTER',
    confirmed: {
      title: 'Your subscription is confirmed',
      text: 'You will now receive TBM technical guides, articles and product updates. You can unsubscribe at any time from the link at the end of each email.',
    },
    unsubscribed: {
      title: 'You have been unsubscribed',
      text: 'Your email address was removed from the newsletter list. You can subscribe again from the form in the website footer.',
    },
    invalid: {
      title: 'This link is not valid',
      text: 'The link has expired or was already used. Please request a new one from the newsletter form.',
    },
    expired: {
      title: 'This link has expired',
      text: 'Request a fresh confirmation link from the newsletter form to complete your subscription.',
    },
    home: 'Back to homepage',
    products: 'Browse products',
  },
  ar: {
    eyebrow: 'TBM GROUP / NEWSLETTER',
    confirmed: {
      title: 'تم تأكيد اشتراككم',
      text: 'ستستلمون الآن أدلة TBM الفنية والمقالات وتحديثات المنتجات. يمكنكم إلغاء الاشتراك في أي وقت من الرابط في نهاية كل رسالة.',
    },
    unsubscribed: {
      title: 'تم إلغاء اشتراككم',
      text: 'أُزيل بريدكم من قائمة النشرة. يمكنكم الاشتراك مجدداً من النموذج في أسفل الموقع.',
    },
    invalid: {
      title: 'الرابط غير صالح',
      text: 'انتهت صلاحية الرابط أو استُخدم سابقاً. يرجى طلب رابط جديد من نموذج النشرة.',
    },
    expired: {
      title: 'انتهت صلاحية الرابط',
      text: 'اطلبوا رابط تأكيد جديداً من نموذج النشرة لإكمال الاشتراك.',
    },
    home: 'العودة إلى الصفحة الرئيسية',
    products: 'تصفح المنتجات',
  },
} as const

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = copy[locale] ?? copy.fa
  return {
    title: t.confirmed.title + ' | TBM Group',
    robots: { index: false, follow: false },
    alternates: { canonical: '/' + locale + '/newsletter/confirmed' },
  }
}

export default async function NewsletterConfirmedPage({ params, searchParams }: Props) {
  const { locale } = await params
  const { status } = await searchParams
  const t = copy[locale] ?? copy.fa
  const key: Status =
    status === 'unsubscribed' || status === 'invalid' || status === 'expired'
      ? (status as Status)
      : 'confirmed'
  const content = t[key]
  const rtl = locale !== 'en'

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-2xl flex-col justify-center px-5 py-20" dir={rtl ? 'rtl' : 'ltr'}>
      <p className="mb-3 text-xs font-black tracking-[0.18em] text-[#c99d55]">{t.eyebrow}</p>
      <h1 className="mb-4 text-3xl font-black leading-tight text-white md:text-4xl">{content.title}</h1>
      <p className="mb-8 text-sm leading-8 text-white/70">{content.text}</p>
      <div className="flex flex-wrap gap-3">
        <Link
          href={'/' + locale}
          className="rounded-lg border border-[#c99d55]/40 px-4 py-2 text-xs font-bold text-[#efd39d] no-underline"
        >
          {t.home}
        </Link>
        <Link
          href={'/' + locale + '/products'}
          className="rounded-lg bg-[#c99d55] px-4 py-2 text-xs font-bold text-[#061729] no-underline"
        >
          {t.products}
        </Link>
      </div>
    </main>
  )
}

'use client'

import { useParams } from 'next/navigation'
import { Link } from '@/i18n/navigation'
import { Home, Headphones, Search, ShieldAlert } from 'lucide-react'
import { BrandLogo } from '@/components/BrandLogo'
import { DepthDecor } from '@/components/DepthDecor'
import { SupportPhoneList } from '@/components/SupportBand/SupportPhoneList'
import { routing, type Locale } from '@/i18n/routing'

const copy = {
  fa: {
    code: '۴۰۴',
    title: 'این صفحه پیدا نشد',
    description: 'ممکن است نشانی صفحه تغییر کرده باشد یا صفحه موردنظر حذف شده باشد. از مسیرهای زیر برای ادامه استفاده کنید.',
    home: 'بازگشت به صفحه اصلی',
    products: 'مشاهده محصولات',
    search: 'جستجو در سایت',
    support: 'برای پیدا کردن محصول یا دریافت راهنمایی با کارشناسان TBM تماس بگیرید',
    logoAlt: 'گروه صنعتی TBM',
  },
  en: {
    code: '404',
    title: 'This page could not be found',
    description: 'The address may have changed or the page may have been removed. Use one of the links below to continue.',
    home: 'Back to homepage',
    products: 'Explore products',
    search: 'Search the website',
    support: 'Contact TBM specialists to find a product or get technical guidance',
    logoAlt: 'TBM Industrial Group',
  },
  ar: {
    code: '404',
    title: 'لم يتم العثور على الصفحة',
    description: 'ربما تغير عنوان الصفحة أو تمت إزالتها. استخدم أحد الروابط أدناه للمتابعة.',
    home: 'العودة إلى الرئيسية',
    products: 'استكشف المنتجات',
    search: 'البحث في الموقع',
    support: 'تواصل مع متخصصي TBM للعثور على المنتج أو الحصول على إرشاد فني',
    logoAlt: 'مجموعة TBM الصناعية',
  },
} satisfies Record<Locale, Record<string, string>>

export function NotFoundContent() {
  const params = useParams<{ locale?: string }>()
  const candidate = params?.locale
  const locale: Locale = routing.locales.includes(candidate as Locale)
    ? (candidate as Locale)
    : routing.defaultLocale
  const t = copy[locale] ?? copy.fa

  return (
    <main className="relative isolate flex min-h-[72vh] items-center overflow-hidden bg-[#081a2c] px-5 py-32 text-white">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_20%_20%,rgba(201,157,85,.18),transparent_30rem),linear-gradient(125deg,#07182a,#17344f)]" />
      <DepthDecor variant="both" side="both" />
      <div className="relative z-[2] mx-auto w-full max-w-3xl text-center">
        <div className="relative mx-auto mb-7 w-[156px] rounded-2xl border border-[#fff6e0]/90 bg-gradient-to-br from-[#fffaf0] via-[#ead9bb] to-[#d4ba8c] px-4 pb-3 pt-2.5 shadow-[0_18px_38px_rgba(0,0,0,.38),0_0_0_5px_rgba(201,157,85,.1)]">
          <BrandLogo className="block h-auto w-full object-contain" width={156} height={57} priority alt={t.logoAlt} />
        </div>
        <div className="mx-auto mb-7 grid h-16 w-16 place-items-center rounded-2xl border border-[#eed19a]/35 bg-[#eed19a]/10 text-[#eed19a]">
          <ShieldAlert size={29} />
        </div>
        <p className="m-0 text-7xl font-black tracking-tight text-[#eed19a] md:text-8xl">{t.code}</p>
        <h1 className="mt-4 text-3xl font-black leading-relaxed md:text-4xl">{t.title}</h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-8 text-white/70">{t.description}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/" className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-gradient-to-r from-[#eed19a] to-[#b98942] px-5 text-xs font-extrabold text-[#17283a]">
            <Home size={16} />{t.home}
          </Link>
          <Link href="/products" className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-white/20 px-5 text-xs font-extrabold text-white hover:bg-white/5">
            {t.products}
          </Link>
          <Link href="/search" className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-white/20 px-5 text-xs font-extrabold text-white hover:bg-white/5">
            <Search size={15} />{t.search}
          </Link>
        </div>
        <div className="mx-auto mt-10 max-w-xl rounded-2xl border border-[#c99d55]/30 bg-[#081f33]/80 p-5">
          <p className="mb-3 flex items-center justify-center gap-2 text-xs font-bold text-[#eed19a]">
            <Headphones size={15} aria-hidden="true" />
            {t.support}
          </p>
          <div className="flex justify-center">
            <SupportPhoneList locale={locale} ids={['tehran', 'salesPrimary', 'afterSales']} />
          </div>
        </div>
      </div>
    </main>
  )
}

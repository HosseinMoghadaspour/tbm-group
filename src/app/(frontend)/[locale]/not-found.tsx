import { Link } from '@/i18n/navigation'
import { Home, Search, ShieldAlert } from 'lucide-react'
import type { Locale } from '@/i18n/routing'

const copy = {
  fa: {
    code: '۴۰۴',
    title: 'این صفحه پیدا نشد',
    description: 'ممکن است نشانی صفحه تغییر کرده باشد یا صفحه موردنظر حذف شده باشد. از مسیرهای زیر برای ادامه استفاده کنید.',
    home: 'بازگشت به صفحه اصلی',
    products: 'مشاهده محصولات',
    search: 'جستجو در سایت',
  },
  en: {
    code: '404',
    title: 'This page could not be found',
    description: 'The address may have changed or the page may have been removed. Use one of the links below to continue.',
    home: 'Back to homepage',
    products: 'Explore products',
    search: 'Search the website',
  },
  ar: {
    code: '404',
    title: 'لم يتم العثور على الصفحة',
    description: 'ربما تغير عنوان الصفحة أو تمت إزالتها. استخدم أحد الروابط أدناه للمتابعة.',
    home: 'العودة إلى الرئيسية',
    products: 'استكشف المنتجات',
    search: 'البحث في الموقع',
  },
} satisfies Record<Locale, Record<string, string>>

export default function NotFound() {
  // Reading the locale from headers makes this page static-to-dynamic at
  // runtime for non-localized 404 paths. Use the default locale instead so the
  // 404 response stays deterministic and returns a real 404 status.
  const locale: Locale = 'fa'
  const t = copy[locale] ?? copy.fa

  return (
    <main className="relative isolate flex min-h-[72vh] items-center overflow-hidden bg-[#081a2c] px-5 py-32 text-white">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_20%_20%,rgba(201,157,85,.18),transparent_30rem),linear-gradient(125deg,#07182a,#17344f)]" />
      <div className="mx-auto w-full max-w-3xl text-center">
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
      </div>
    </main>
  )
}

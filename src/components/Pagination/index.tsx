import type { FC } from 'react'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'

const copy = {
  fa: { previous: 'قبلی', next: 'بعدی' },
  en: { previous: 'Previous', next: 'Next' },
  ar: { previous: 'السابق', next: 'التالي' },
}

export const Pagination: FC<{
  page: number
  totalPages: number
  locale?: Locale
}> = ({ page, totalPages, locale = 'fa' }) => {
  const t = copy[locale] ?? copy.fa
  if (totalPages <= 1) return null

  const hrefForPage = (pageNumber: number) =>
    pageNumber <= 1 ? '/posts' : '/posts/page/' + pageNumber

  const pages = new Set<number>([1, totalPages, page - 1, page, page + 1])
  const visible = [...pages].filter((value) => value >= 1 && value <= totalPages).sort((a, b) => a - b)

  return (
    <nav aria-label={locale === 'en' ? 'Article pagination' : locale === 'ar' ? 'ترقيم صفحات المقالات' : 'صفحه‌بندی مقالات'}>
      <ul className="flex flex-wrap items-center justify-center gap-2 py-7">
        <li>
          {page > 1 ? (
            <Link
              href={hrefForPage(page - 1)}
              className="inline-flex min-h-10 items-center rounded-lg border border-[#ded7cb] bg-white px-4 text-xs font-bold text-[#17334e] hover:border-[#c99d55]"
            >
              {t.previous}
            </Link>
          ) : (
            <span className="inline-flex min-h-10 items-center rounded-lg border border-[#ece7df] px-4 text-xs text-[#a6adb5]">
              {t.previous}
            </span>
          )}
        </li>
        {visible.map((value, index) => (
          <li key={value} className="contents">
            {index > 0 && visible[index - 1] !== value - 1 && (
              <span className="px-1 text-xs text-[#8b96a3]" aria-hidden="true">…</span>
            )}
            <Link
              href={hrefForPage(value)}
              aria-current={value === page ? 'page' : undefined}
              className={
                value === page
                  ? 'inline-flex h-10 min-w-10 items-center justify-center rounded-lg border border-[#102a43] bg-[#102a43] px-3 text-xs font-bold text-white'
                  : 'inline-flex h-10 min-w-10 items-center justify-center rounded-lg border border-[#ded7cb] bg-white px-3 text-xs font-bold text-[#17334e] hover:border-[#c99d55]'
              }
            >
              {value}
            </Link>
          </li>
        ))}
        <li>
          {page < totalPages ? (
            <Link
              href={hrefForPage(page + 1)}
              className="inline-flex min-h-10 items-center rounded-lg border border-[#ded7cb] bg-white px-4 text-xs font-bold text-[#17334e] hover:border-[#c99d55]"
            >
              {t.next}
            </Link>
          ) : (
            <span className="inline-flex min-h-10 items-center rounded-lg border border-[#ece7df] px-4 text-xs text-[#a6adb5]">
              {t.next}
            </span>
          )}
        </li>
      </ul>
    </nav>
  )
}

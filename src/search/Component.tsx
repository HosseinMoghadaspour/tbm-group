'use client'

import { useEffect, useState, type FC, type FormEvent } from 'react'
import { Search as SearchIcon, X } from 'lucide-react'
import { useRouter } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'

const copy: Record<Locale, { placeholder: string; label: string; clear: string; submit: string }> = {
  fa: {
    placeholder: 'نام محصول، مدل یا موضوع موردنظر را جستجو کنید...',
    label: 'جستجو در سایت',
    clear: 'پاک کردن جستجو',
    submit: 'جستجو',
  },
  en: {
    placeholder: 'Search products, models or technical topics...',
    label: 'Search the website',
    clear: 'Clear search',
    submit: 'Search',
  },
  ar: {
    placeholder: 'ابحث عن المنتجات أو الطرازات أو الموضوعات الفنية...',
    label: 'البحث في الموقع',
    clear: 'مسح البحث',
    submit: 'بحث',
  },
}

export const Search: FC<{ initialQuery?: string; locale?: Locale }> = ({
  initialQuery = '',
  locale = 'fa',
}) => {
  const [value, setValue] = useState(initialQuery)
  const router = useRouter()
  const t = copy[locale] ?? copy.fa

  useEffect(() => {
    setValue(initialQuery)
  }, [initialQuery])

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const query = value.trim().slice(0, 100)
    router.push(query ? '/search?q=' + encodeURIComponent(query) : '/search')
  }

  return (
    <form
      className="flex w-full items-center gap-3 rounded-xl border border-[#dfd8cc] bg-white p-2 shadow-[0_12px_38px_rgba(10,30,50,.07)] focus-within:border-[#c99d55] focus-within:ring-4 focus-within:ring-[#c99d55]/10"
      role="search"
      onSubmit={submit}
    >
      <SearchIcon className="ms-3 shrink-0 text-[#a77b3c]" size={21} aria-hidden="true" />
      <label htmlFor="tbm-site-search" className="sr-only">{t.label}</label>
      <input
        id="tbm-site-search"
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={t.placeholder}
        autoComplete="off"
        maxLength={100}
        className="min-w-0 flex-1 border-0 bg-transparent px-1 py-3 text-sm text-[#17273a] outline-none placeholder:text-[#8995a3] focus:ring-0"
      />
      {value && (
        <button
          type="button"
          aria-label={t.clear}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[#788595] hover:bg-[#f2eee7]"
          onClick={() => setValue('')}
        >
          <X size={17} />
        </button>
      )}
      <button
        type="submit"
        className="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg bg-[#102a43] px-5 text-xs font-bold text-white transition hover:bg-[#1b3d5b]"
      >
        {t.submit}
        <SearchIcon size={15} aria-hidden="true" />
      </button>
    </form>
  )
}

import type { FC } from 'react'
import type { Post } from '@/payload-types'
import { Media } from '@/components/Media'
import { formatAuthors } from '@/utilities/formatAuthors'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { ArrowLeft, CalendarDays, UserRound } from 'lucide-react'

const labels = {
  fa: { home: 'صفحه اصلی', articles: 'مقالات', author: 'نویسنده', published: 'تاریخ انتشار' },
  en: { home: 'Home', articles: 'Articles', author: 'Author', published: 'Published' },
  ar: { home: 'الرئيسية', articles: 'المقالات', author: 'الكاتب', published: 'تاريخ النشر' },
}

export const PostHero: FC<{ post: Post; locale?: Locale }> = ({ post, locale = 'fa' }) => {
  const t = labels[locale] ?? labels.fa
  const { categories, heroImage, populatedAuthors, publishedAt, title } = post
  const authors = populatedAuthors ?? []
  const hasAuthors = Boolean(authors.length && formatAuthors(authors))
  const date = publishedAt
    ? new Intl.DateTimeFormat(locale === 'fa' ? 'fa-IR' : locale, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'Asia/Tehran',
      }).format(new Date(publishedAt))
    : null

  return (
    <header className="relative isolate overflow-hidden bg-[#081a2c] text-white">
      {heroImage && typeof heroImage === 'object' && (
        <div className="absolute inset-0 -z-20">
          <Media fill priority resource={heroImage} imgClassName="object-cover opacity-35" />
        </div>
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-[#07182a]/90 via-[#0a1e32]/90 to-[#102c47]/95" />
      <div className="container relative mx-auto max-w-[1240px] pb-14 pt-36 md:pb-20">
        <nav className="mb-9 flex flex-wrap items-center gap-2 text-[11px] text-white/60" aria-label="Breadcrumb">
          <Link href="/">{t.home}</Link>
          <ArrowLeft size={13} />
          <Link href="/posts">{t.articles}</Link>
          <ArrowLeft size={13} />
          <span className="text-[#eed19a]">{title}</span>
        </nav>
        {categories && categories.length > 0 && (
          <div className="mb-5 flex flex-wrap gap-2">
            {categories.map((category, index) =>
              typeof category === 'object' && category !== null ? (
                <span key={category.id ?? index} className="rounded-full border border-[#eed19a]/35 bg-[#eed19a]/10 px-3 py-1 text-[10px] font-bold text-[#f2d7a6]">
                  {category.title}
                </span>
              ) : null,
            )}
          </div>
        )}
        <h1 className="max-w-[900px] text-3xl font-black leading-[1.55] tracking-tight text-white md:text-5xl">
          {title}
        </h1>
        <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4 text-xs text-white/65">
          {hasAuthors && (
            <div className="flex items-center gap-2">
              <UserRound size={16} className="text-[#eed19a]" />
              <span>{t.author}: {formatAuthors(authors)}</span>
            </div>
          )}
          {date && (
            <div className="flex items-center gap-2">
              <CalendarDays size={16} className="text-[#eed19a]" />
              <span>{t.published}: <time dateTime={publishedAt || undefined}>{date}</time></span>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

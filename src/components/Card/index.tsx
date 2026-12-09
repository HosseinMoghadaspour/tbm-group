'use client'

import { Fragment, type FC } from 'react'
import { useLocale } from 'next-intl'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { cn } from '@/utilities/ui'
import useClickableCard from '@/utilities/useClickableCard'
import { Media } from '@/components/Media'
import type { Post } from '@/payload-types'

export type CardPostData = Pick<Post, 'slug' | 'categories' | 'meta' | 'title'>

const readMore: Record<Locale, string> = {
  fa: 'ادامه مطلب',
  en: 'Read article',
  ar: 'اقرأ المقال',
}

export const Card: FC<{
  alignItems?: 'center'
  className?: string
  doc?: CardPostData
  relationTo?: 'posts'
  showCategories?: boolean
  title?: string
}> = ({ className, doc, relationTo, showCategories, title: titleFromProps }) => {
  const { card, link } = useClickableCard({})
  const locale = useLocale() as Locale
  const { slug, categories, meta, title } = doc || {}
  const { description, image: metaImage } = meta || {}
  const hasCategories = Boolean(categories && Array.isArray(categories) && categories.length > 0)
  const titleToUse = titleFromProps || title
  const href = relationTo === 'posts' && slug ? '/posts/' + slug : '/posts'

  return (
    <article
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-xl border border-[#c99d55]/30 bg-[#081f33] text-[#f4f7fa] shadow-[0_10px_26px_rgba(0,0,0,.2)] transition duration-300 hover:-translate-y-1.5 hover:border-[#efd39d]/70 hover:shadow-[0_18px_40px_rgba(0,0,0,.32)]',
        className,
      )}
      ref={card.ref}
    >
      <Link href={href} className="relative block aspect-[16/10] overflow-hidden bg-[#e8ecee]" ref={link.ref}>
        {metaImage && typeof metaImage !== 'string' ? (
          <Media
            resource={metaImage}
            size="(max-width: 768px) 100vw, 33vw"
            imgClassName="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full place-items-center bg-gradient-to-br from-[#0a1e32] to-[#1d3e59] text-4xl font-black tracking-tight text-[#eed19a]">
            TBM
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        {showCategories && hasCategories && (
          <div className="mb-3 flex flex-wrap gap-2">
            {categories?.map((category, index) => {
              if (typeof category === 'object' && category !== null) {
                return (
                  <Fragment key={category.id ?? index}>
                    <span className="rounded-full border border-[#c99d55]/35 bg-[#0a263c] px-2.5 py-1 text-[10px] font-bold text-[#efd39d]">
                      {category.title || 'TBM'}
                    </span>
                  </Fragment>
                )
              }
              return null
            })}
          </div>
        )}

        {titleToUse && (
          <h2 className="m-0 text-base font-extrabold leading-8 text-[#f4f7fa]">
            <Link className="transition-colors hover:text-[#efd39d]" href={href}>
              {titleToUse}
            </Link>
          </h2>
        )}

        {description && <p className="mt-2 line-clamp-3 text-xs leading-7 text-[#aebdcb]">{description.replace(/\s/g, ' ')}</p>}

        <Link href={href} className="mt-auto inline-flex w-fit items-center gap-2 pt-5 text-xs font-extrabold text-[#efd39d]">
          {readMore[locale] ?? readMore.fa}
          <span aria-hidden="true">←</span>
        </Link>
      </div>
    </article>
  )
}

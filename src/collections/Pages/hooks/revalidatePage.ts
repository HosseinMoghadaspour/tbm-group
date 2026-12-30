import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath, revalidateTag } from 'next/cache'

import type { Page } from '../../../payload-types'
import { localeUrls, submitIndexNow } from '@/lib/seo/indexnow'
import { getPublishedPageLocales } from '@/utilities/publishedLocales'

const locales = ['fa', 'en', 'ar'] as const

const revalidatePagePaths = (path: string) => {
  for (const locale of locales) {
    revalidatePath(`/${locale}${path === '/' ? '' : path}`)
  }
  revalidateTag('pages-sitemap', 'max')
}

export const revalidatePage: CollectionAfterChangeHook<Page> = ({
  doc,
  previousDoc,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    if (doc._status === 'published' && doc.slug) {
      const slug = doc.slug
      const path = slug === 'home' ? '/' : `/${slug}`

      payload.logger.info(`Revalidating page at path: ${path}`)

      revalidatePagePaths(path)
      void getPublishedPageLocales(payload, slug)
        .then((availableLocales) =>
          submitIndexNow(localeUrls(slug === 'home' ? '' : '/' + slug, availableLocales)),
        )
        .catch(() => {})
    }

    // If the page was previously published, we need to revalidate the old path
    if (previousDoc?._status === 'published' && doc._status !== 'published') {
      const oldPath = previousDoc.slug === 'home' ? '/' : `/${previousDoc.slug}`

      payload.logger.info(`Revalidating old page at path: ${oldPath}`)

      revalidatePagePaths(oldPath)
    }
  }
  return doc
}

export const revalidateDelete: CollectionAfterDeleteHook<Page> = ({ doc, req: { context } }) => {
  if (!context.disableRevalidate) {
    const path = doc?.slug === 'home' ? '/' : `/${doc?.slug}`
    revalidatePagePaths(path)
  }

  return doc
}

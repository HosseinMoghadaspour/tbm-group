import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath, revalidateTag } from 'next/cache'

import type { Post } from '../../../payload-types'
import { localeUrls, submitIndexNow } from '@/lib/seo/indexnow'
import { getPublishedPostLocales } from '@/utilities/publishedLocales'

const locales = ['fa', 'en', 'ar'] as const

const revalidatePostPaths = (slug: string) => {
  for (const locale of locales) {
    revalidatePath(`/${locale}/posts/${slug}`)
    revalidatePath(`/${locale}/posts`)
  }
  revalidateTag('posts-sitemap', 'max')
}

export const revalidatePost: CollectionAfterChangeHook<Post> = ({
  doc,
  previousDoc,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    if (doc._status === 'published' && doc.slug) {
      payload.logger.info(`Revalidating post at path: /posts/${doc.slug}`)
      revalidatePostPaths(doc.slug)
      void getPublishedPostLocales(payload, doc.slug)
        .then((locales) => submitIndexNow(localeUrls('/posts/' + doc.slug, locales)))
        .catch(() => {})
    }

    // If the post was previously published, we need to revalidate the old path
    if (previousDoc?._status === 'published' && doc._status !== 'published') {
      payload.logger.info(`Revalidating old post at path: /posts/${previousDoc.slug}`)
      revalidatePostPaths(previousDoc.slug)
    }
  }
  return doc
}

export const revalidateDelete: CollectionAfterDeleteHook<Post> = ({ doc, req: { context } }) => {
  if (!context.disableRevalidate && doc?.slug) {
    revalidatePostPaths(doc.slug)
  }

  return doc
}

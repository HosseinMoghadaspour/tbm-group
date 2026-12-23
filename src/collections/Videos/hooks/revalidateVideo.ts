import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'
import { revalidatePath } from 'next/cache'

import type { Video } from '../../../payload-types'
import { localeUrls, submitIndexNow } from '@/lib/seo/indexnow'
import { getPublishedVideoLocales } from '@/utilities/publishedLocales'

const locales = ['fa', 'en', 'ar'] as const

const revalidateVideoPaths = (slug?: string | null) => {
  for (const locale of locales) {
    revalidatePath(`/${locale}/videos`)
    if (slug) revalidatePath(`/${locale}/videos/${slug}`)
  }
}

export const revalidateVideo: CollectionAfterChangeHook<Video> = ({
  doc,
  previousDoc,
  req: { payload, context },
}) => {
  if (context.disableRevalidate) return doc

  if (doc._status === 'published' && doc.slug) {
    payload.logger.info(`Revalidating video at path: /videos/${doc.slug}`)
    revalidateVideoPaths(doc.slug)
    void getPublishedVideoLocales(payload, doc.slug)
      .then((locales) => submitIndexNow(localeUrls('/videos/' + doc.slug, locales)))
      .catch(() => {})
  }

  if (previousDoc?._status === 'published' && doc._status !== 'published') {
    payload.logger.info(`Revalidating old video at path: /videos/${previousDoc.slug}`)
    revalidateVideoPaths(previousDoc.slug)
  }

  return doc
}

export const revalidateVideoDelete: CollectionAfterDeleteHook<Video> = ({
  doc,
  req: { context },
}) => {
  if (!context.disableRevalidate) revalidateVideoPaths(doc?.slug)
  return doc
}

import type { Payload, PayloadRequest, File } from 'payload'
import type { Form, Media } from '@/payload-types'

import { contactForm as contactFormData } from './contact-form'
import { contact as contactPageData } from './contact-page'
import { home } from './home'
import { image1 } from './image-1'
import { image2 } from './image-2'
import { image3 } from './image-3'
import { imageHero1 } from './image-hero-1'
import { post1 } from './post-1'
import { post2 } from './post-2'
import { post3 } from './post-3'
import { seedEditableWebsiteContent } from './cms-seed'

const categories = [
  { title: 'استابلایزر و تثبیت ولتاژ', slug: 'voltage-stabilizers' },
  { title: 'برق پشتیبان و UPS', slug: 'ups-backup-power' },
  { title: 'تولید برق و ژنراتور', slug: 'power-generation' },
  { title: 'کیفیت برق و راهنمای خرید', slug: 'power-quality-guides' },
  { title: 'تجهیزات کنترل صنعتی', slug: 'industrial-control' },
]

const localizedPaths = ['en', 'ar'] as const
const legacyDemoPostSlugs = [
  'digital-horizons',
  'global-gaze',
  'dollar-and-sense-the-financial-forecast',
]

type ArticleFactory = (args: {
  heroImage: Media
  locale: 'fa' | 'en' | 'ar'
}) => ReturnType<typeof post1>

export const seed = async ({
  payload,
}: {
  payload: Payload
  req: PayloadRequest
}): Promise<void> => {
  payload.logger.info('Seeding TBM Group website content (non-destructive mode)...')

  // Remove only the three known Payload template demo articles.
  const legacyPosts = await payload.find({
    collection: 'posts',
    depth: 0,
    limit: 10,
    overrideAccess: true,
    pagination: false,
    where: { slug: { in: legacyDemoPostSlugs } },
  })

  if (legacyPosts.docs.length > 0) {
    await payload.delete({
      collection: 'posts',
      where: { id: { in: legacyPosts.docs.map((post) => post.id) } },
      overrideAccess: true,
    })
  }

  payload.logger.info('Preparing TBM industrial media...')

  const [image1File, image2File, image3File, heroFile] = await Promise.all([
    fetchFileByURL(
      'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1600&q=85',
      'tbm-voltage-stabilizer',
    ),
    fetchFileByURL(
      'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1600&q=85',
      'tbm-ups-server-infrastructure',
    ),
    fetchFileByURL(
      'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=1600&q=85',
      'tbm-industrial-control-panel',
    ),
    fetchFileByURL(
      'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=2000&q=85',
      'tbm-industrial-energy-infrastructure',
    ),
  ])

  const [image1Doc, image2Doc, image3Doc, heroDoc] = await Promise.all([
    findOrCreateMedia(payload, image1, image1File),
    findOrCreateMedia(payload, image2, image2File),
    findOrCreateMedia(payload, image3, image3File),
    findOrCreateMedia(payload, imageHero1, heroFile),
  ])

  payload.logger.info('Preparing technical categories...')

  const categoryDocs = await Promise.all(
    categories.map(async (category) => {
      const existing = await payload.find({
        collection: 'categories',
        depth: 0,
        limit: 1,
        overrideAccess: true,
        pagination: false,
        where: { slug: { equals: category.slug } },
      })

      if (existing.docs[0]) {
        return payload.update({
          collection: 'categories',
          id: existing.docs[0].id,
          data: category,
          overrideAccess: true,
        })
      }

      return payload.create({
        collection: 'categories',
        data: category,
        overrideAccess: true,
      })
    }),
  )

  const createOrUpdateLocalizedPost = async (
    factory: ArticleFactory,
    heroImage: Media,
    categoryID: number,
  ) => {
    const defaultData = factory({ heroImage, locale: 'fa' })
    const existing = await payload.find({
      collection: 'posts',
      depth: 0,
      limit: 1,
      locale: 'fa',
      overrideAccess: true,
      pagination: false,
      where: { slug: { equals: defaultData.slug } },
    })

    const post = existing.docs[0]
      ? await payload.update({
          collection: 'posts',
          id: existing.docs[0].id,
          depth: 0,
          locale: 'fa',
          overrideAccess: true,
          data: { ...defaultData, categories: [categoryID] },
        })
      : await payload.create({
          collection: 'posts',
          depth: 0,
          locale: 'fa',
          overrideAccess: true,
          data: { ...defaultData, categories: [categoryID] },
        })

    await Promise.all(
      localizedPaths.map(async (locale) => {
        const localizedData = factory({ heroImage, locale })
        await payload.update({
          collection: 'posts',
          id: post.id,
          depth: 0,
          locale,
          overrideAccess: true,
          data: {
            title: localizedData.title,
            content: localizedData.content,
          },
        })
      }),
    )

    return post
  }

  payload.logger.info('Creating or updating localized technical articles...')

  const post1Doc = await createOrUpdateLocalizedPost(post1, image1Doc, categoryDocs[0].id)
  const post2Doc = await createOrUpdateLocalizedPost(post2, image2Doc, categoryDocs[1].id)
  const post3Doc = await createOrUpdateLocalizedPost(post3, image3Doc, categoryDocs[2].id)

  await Promise.all([
    payload.update({
      id: post1Doc.id,
      collection: 'posts',
      overrideAccess: true,
      data: { relatedPosts: [post2Doc.id, post3Doc.id] },
    }),
    payload.update({
      id: post2Doc.id,
      collection: 'posts',
      overrideAccess: true,
      data: { relatedPosts: [post1Doc.id, post3Doc.id] },
    }),
    payload.update({
      id: post3Doc.id,
      collection: 'posts',
      overrideAccess: true,
      data: { relatedPosts: [post1Doc.id, post2Doc.id] },
    }),
  ])

  payload.logger.info('Creating or updating the TBM contact form...')

  const existingForm = await payload.find({
    collection: 'forms',
    depth: 0,
    limit: 1,
    overrideAccess: true,
    pagination: false,
    where: { title: { equals: contactFormData.title } },
  })

  const contactForm: Form = existingForm.docs[0]
    ? await payload.update({
        collection: 'forms',
        id: existingForm.docs[0].id,
        data: contactFormData,
        overrideAccess: true,
      })
    : await payload.create({
        collection: 'forms',
        data: contactFormData,
        overrideAccess: true,
      })

  payload.logger.info('Creating or updating the base CMS pages...')

  const pageDocuments = [
    home({ heroImage: heroDoc, metaImage: image1Doc }),
    contactPageData({ contactForm }),
  ]

  for (const pageData of pageDocuments) {
    const existing = await payload.find({
      collection: 'pages',
      depth: 0,
      limit: 1,
      locale: 'fa',
      overrideAccess: true,
      pagination: false,
      where: { slug: { equals: pageData.slug } },
    })

    if (existing.docs[0]) {
      await payload.update({
        collection: 'pages',
        id: existing.docs[0].id,
        depth: 0,
        locale: 'fa',
        overrideAccess: true,
        data: pageData,
      })
    } else {
      await payload.create({
        collection: 'pages',
        depth: 0,
        locale: 'fa',
        overrideAccess: true,
        data: pageData,
      })
    }
  }

  payload.logger.info('Updating TBM navigation...')

  const navItems = [
    { label: 'صفحه اصلی', url: '/fa' },
    { label: 'محصولات', url: '/fa/products' },
    { label: 'خدمات تخصصی', url: '/fa/services' },
    { label: 'حوزه‌های کاربرد', url: '/fa/applications' },
    { label: 'درباره ما', url: '/fa/about' },
    { label: 'مقالات', url: '/fa/posts' },
    { label: 'پرسش‌های متداول', url: '/fa/faq' },
    { label: 'تماس با ما', url: '/fa/contact' },
  ]

  await Promise.all([
    payload.updateGlobal({
      slug: 'header',
      overrideAccess: true,
      data: {
        navItems: navItems.map(({ label, url }) => ({
          link: { type: 'custom' as const, label, url },
        })),
      },
    }),
    payload.updateGlobal({
      slug: 'footer',
      overrideAccess: true,
      data: {
        navItems: navItems.slice(1).map(({ label, url }) => ({
          link: { type: 'custom' as const, label, url },
        })),
      },
    }),
  ])

  await seedEditableWebsiteContent(payload)

  payload.logger.info('TBM Group website content seeded successfully. Existing users and form submissions were preserved.')
}

async function findOrCreateMedia(
  payload: Payload,
  data: Omit<Media, 'createdAt' | 'id' | 'updatedAt'>,
  file: File,
): Promise<Media> {
  const existing = await payload.find({
    collection: 'media',
    depth: 0,
    limit: 1,
    overrideAccess: true,
    pagination: false,
    where: { filename: { equals: file.name } },
  })

  if (existing.docs[0]) return existing.docs[0]

  return payload.create({
    collection: 'media',
    data,
    file,
    overrideAccess: true,
  })
}

async function fetchFileByURL(url: string, filename: string): Promise<File> {
  const response = await fetch(url, { method: 'GET' })

  if (!response.ok) {
    throw new Error('Failed to fetch image asset, status: ' + response.status)
  }

  const data = await response.arrayBuffer()
  const mimetype = response.headers.get('content-type')?.split(';')[0] || 'image/jpeg'
  const extension = mimetype.split('/')[1] || 'jpeg'

  return {
    name: filename + '.' + extension,
    data: Buffer.from(data),
    mimetype,
    size: data.byteLength,
  }
}

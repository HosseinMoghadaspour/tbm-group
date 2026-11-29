import type { CollectionSlug, GlobalSlug, Payload, PayloadRequest, File } from 'payload'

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

const collections: CollectionSlug[] = [
  'categories',
  'media',
  'pages',
  'posts',
  'forms',
  'form-submissions',
  'search',
]

const globals: GlobalSlug[] = ['header', 'footer']

const categories = [
  { title: 'استابلایزر و تثبیت ولتاژ', slug: 'voltage-stabilizers' },
  { title: 'برق پشتیبان و UPS', slug: 'ups-backup-power' },
  { title: 'تولید برق و ژنراتور', slug: 'power-generation' },
  { title: 'کیفیت برق و راهنمای خرید', slug: 'power-quality-guides' },
  { title: 'تجهیزات کنترل صنعتی', slug: 'industrial-control' },
]

const localizedPaths = ['en', 'ar'] as const

export const seed = async ({
  payload,
  req,
}: {
  payload: Payload
  req: PayloadRequest
}): Promise<void> => {
  payload.logger.info('Seeding TBM Group website content...')

  // Clear only CMS content. Existing real user accounts are preserved.
  await Promise.all(
    globals.map((global) =>
      payload.updateGlobal({
        slug: global,
        data: { navItems: [] },
        depth: 0,
        context: { disableRevalidate: true },
      }),
    ),
  )

  await Promise.all(
    collections.map((collection) => payload.db.deleteMany({ collection, req, where: {} })),
  )

  await Promise.all(
    collections
      .filter((collection) => Boolean(payload.collections[collection].config.versions))
      .map((collection) => payload.db.deleteVersions({ collection, req, where: {} })),
  )

  // Remove the old template demo account only; do not create a public demo user.
  await payload.delete({
    collection: 'users',
    depth: 0,
    where: { email: { equals: 'demo-author@example.com' } },
  })

  payload.logger.info('Downloading TBM industrial image assets...')

  const [image1Buffer, image2Buffer, image3Buffer, heroBuffer] = await Promise.all([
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
    payload.create({ collection: 'media', data: image1, file: image1Buffer }),
    payload.create({ collection: 'media', data: image2, file: image2Buffer }),
    payload.create({ collection: 'media', data: image3, file: image3Buffer }),
    payload.create({ collection: 'media', data: imageHero1, file: heroBuffer }),
  ])

  payload.logger.info('Creating product and technical categories...')

  const categoryDocs = await Promise.all(
    categories.map((category) =>
      payload.create({
        collection: 'categories',
        data: category,
        context: { disableRevalidate: true },
      }),
    ),
  )

  const createLocalizedPost = async (
    factory: typeof post1,
    heroImage: typeof image1Doc,
    categoryID: string | number,
  ) => {
    const defaultData = factory({ heroImage, locale: 'fa' })
    const created = await payload.create({
      collection: 'posts',
      depth: 0,
      locale: 'fa',
      context: { disableRevalidate: true },
      data: { ...defaultData, categories: [categoryID] },
    })

    await Promise.all(
      localizedPaths.map(async (locale) => {
        const localizedData = factory({ heroImage, locale })
        await payload.update({
          collection: 'posts',
          id: created.id,
          locale,
          depth: 0,
          context: { disableRevalidate: true },
          data: {
            title: localizedData.title,
            content: localizedData.content,
          },
        })
      }),
    )

    return created
  }

  payload.logger.info('Creating localized technical articles...')

  // Keep sequential creation so publication dates and archive order are stable.
  const post1Doc = await createLocalizedPost(post1, image1Doc, categoryDocs[0].id)
  const post2Doc = await createLocalizedPost(post2, image2Doc, categoryDocs[1].id)
  const post3Doc = await createLocalizedPost(post3, image3Doc, categoryDocs[2].id)

  await Promise.all([
    payload.update({
      id: post1Doc.id,
      collection: 'posts',
      context: { disableRevalidate: true },
      data: { relatedPosts: [post2Doc.id, post3Doc.id] },
    }),
    payload.update({
      id: post2Doc.id,
      collection: 'posts',
      context: { disableRevalidate: true },
      data: { relatedPosts: [post1Doc.id, post3Doc.id] },
    }),
    payload.update({
      id: post3Doc.id,
      collection: 'posts',
      context: { disableRevalidate: true },
      data: { relatedPosts: [post1Doc.id, post2Doc.id] },
    }),
  ])

  payload.logger.info('Creating contact form and CMS landing documents...')

  const contactForm = await payload.create({
    collection: 'forms',
    depth: 0,
    context: { disableRevalidate: true },
    data: contactFormData,
  })

  await Promise.all([
    payload.create({
      collection: 'pages',
      depth: 0,
      locale: 'fa',
      context: { disableRevalidate: true },
      data: home({ heroImage: heroDoc, metaImage: image1Doc }),
    }),
    payload.create({
      collection: 'pages',
      depth: 0,
      locale: 'fa',
      context: { disableRevalidate: true },
      data: contactPageData({ contactForm }),
    }),
  ])

  payload.logger.info('Writing TBM navigation links...')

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
      context: { disableRevalidate: true },
      data: {
        navItems: navItems.map(({ label, url }) => ({
          link: { type: 'custom', label, url },
        })),
      },
    }),
    payload.updateGlobal({
      slug: 'footer',
      context: { disableRevalidate: true },
      data: {
        navItems: navItems.slice(1).map(({ label, url }) => ({
          link: { type: 'custom', label, url },
        })),
      },
    }),
  ])

  payload.logger.info('TBM Group website content seeded successfully.')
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

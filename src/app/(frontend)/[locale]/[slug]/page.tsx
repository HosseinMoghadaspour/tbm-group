import type { Metadata } from 'next'

import { PayloadRedirects } from '@/components/PayloadRedirects'
import configPromise from '@payload-config'
import { getPayload, type RequiredDataFromCollectionSlug } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import { homeStatic } from '@/endpoints/seed/home-static'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { RenderHero } from '@/heros/RenderHero'
import { LeadForm } from '@/components/LeadForm'
import { routing, type Locale } from '@/i18n/routing'
import { generateMeta } from '@/utilities/generateMeta'
import PageClient from './page.client'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { getServerSideURL } from '@/utilities/getURL'
import { getPublishedBlockPagesForLocale } from '@/utilities/cmsContent'
import { localizedUrl, NOINDEX_ROBOTS } from '@/utilities/seo'

export async function generateStaticParams() {
  const params = new Map<string, { locale: Locale; slug: string }>()
  await Promise.all(
    routing.locales.map(async (locale) => {
      const pages = await getPublishedBlockPagesForLocale(locale)
      for (const page of pages) {
        if (!page.slug) continue
        params.set(locale + ':' + page.slug, { locale, slug: page.slug })
      }
    }),
  )
  return [...params.values()]
}

type Args = {
  params: Promise<{
    locale: Locale
    slug?: string
  }>
}

export default async function Page({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { locale, slug = 'home' } = await paramsPromise
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const url = '/' + locale + (decodedSlug === 'home' ? '' : '/' + decodedSlug)
  let page: RequiredDataFromCollectionSlug<'pages'> | null

  page = await queryPageBySlug({
    slug: decodedSlug,
    locale,
  })

  // Remove this code once your website is seeded
  if (!page && slug === 'home' && locale === 'fa') {
    page = homeStatic
  }

  if (!page || !page.title) {
    return <PayloadRedirects url={url} />
  }

  const { hero, layout } = page
  const siteUrl = getServerSideURL()
  const pageUrl = siteUrl + url
  const pageTitle = page.meta?.title || page.title
  const pageDescription = page.meta?.description || undefined
  const pageSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': pageUrl + '#webpage',
        url: pageUrl,
        name: pageTitle,
        description: pageDescription,
        inLanguage: locale === 'fa' ? 'fa-IR' : locale,
        isPartOf: { '@id': siteUrl + '/#website' },
        about: { '@id': siteUrl + '/#business' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: locale === 'en' ? 'Home' : locale === 'ar' ? 'الرئيسية' : 'صفحه اصلی', item: siteUrl + '/' + locale },
          { '@type': 'ListItem', position: 2, name: pageTitle, item: pageUrl },
        ],
      },
    ],
  }

  return (
    <article className="min-h-screen pt-24 pb-24">
      <PageClient />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema).replace(/</g, '\\u003c') }} />
      {/* Allows redirects for valid pages too */}
      <PayloadRedirects disableNotFound url={url} />

      {draft && <LivePreviewListener />}

      <RenderHero {...hero} />
      <RenderBlocks blocks={layout} />

      {decodedSlug === 'home' && (
        <div className="container my-16">
          <LeadForm locale={locale} sourcePath={url} />
        </div>
      )}
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale, slug = 'home' } = await paramsPromise
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const page = await queryPageBySlug({
    slug: decodedSlug,
    locale,
  })
  const pathname = '/' + locale + (decodedSlug === 'home' ? '' : '/' + decodedSlug)
  if (!page) {
    return {
      title: 'Page not found | TBM Group',
      robots: NOINDEX_ROBOTS,
      alternates: { canonical: localizedUrl(locale, decodedSlug === 'home' ? '' : '/' + decodedSlug) },
    }
  }
  const availableLocales = (
    await Promise.all(
      routing.locales.map(async (code) => {
        if (code === locale) return code
        const pages = await getPublishedBlockPagesForLocale(code)
        return pages.some((item) => item.slug === decodedSlug) ? code : null
      }),
    )
  ).filter((code): code is Locale => Boolean(code))

  return generateMeta({ doc: page, locale, pathname, availableLocales })
}

const queryPageBySlug = cache(async ({ slug, locale }: { slug: string; locale: Locale }) => {
  const { isEnabled: draft } = await draftMode()

  try {
    const payload = await getPayload({ config: configPromise })

    const result = await payload.find({
      collection: 'pages',
      draft,
      limit: 1,
      locale,
      fallbackLocale: draft ? undefined : false,
      pagination: false,
      overrideAccess: draft,
      where: {
        slug: {
          equals: slug,
        },
      },
    })

    const page = result.docs?.[0] || null
    if (!page) return null
    if (!draft && (!page.title || !page.layout || !page.hero)) return null
    return page
  } catch {
    return null
  }
})

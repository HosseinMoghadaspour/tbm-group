import type { Metadata } from 'next'

import { getServerSideURL } from './getURL'

const DEFAULT_OG_IMAGE_PATH = '/og/tbm-og.png'
const UNSUPPORTED_SOCIAL_IMAGE = /\.(?:webp|avif)(?:$|[?#])/i

const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  description:
    'گروه صنعتی TBM؛ طراح و تولیدکننده ادوات الکترونیک قدرت، استابلایزر، تجهیزات برق صنعتی و تأمین‌کننده UPS از سال ۱۳۸۶.',
  images: [
    {
      url: DEFAULT_OG_IMAGE_PATH,
      width: 1200,
      height: 630,
      alt: 'TBM Industrial Group - power electronics and industrial power solutions',
    },
  ],
  siteName: 'TBM Group',
  title: 'TBM Group | Industrial Power Electronics',
}

const absoluteAsset = (value: string): string => {
  if (!value) return value
  if (/^https?:\/\//i.test(value)) return value
  return new URL(value.startsWith('/') ? value : '/' + value, getServerSideURL()).toString()
}

/**
 * Social crawlers (notably Facebook, WhatsApp and some X/Twitter cards) still
 * reject or skip WebP/AVIF previews. Use the branded PNG fallback whenever a
 * page would otherwise advertise an unsupported image format.
 */
export const isUnsupportedSocialImage = (value: string): boolean =>
  UNSUPPORTED_SOCIAL_IMAGE.test(value)

export const resolveSocialImage = (value: string): string => {
  if (!value) return absoluteAsset(DEFAULT_OG_IMAGE_PATH)
  const absolute = absoluteAsset(value)
  return isUnsupportedSocialImage(absolute) ? absoluteAsset(DEFAULT_OG_IMAGE_PATH) : absolute
}

const normalizeImage = (item: unknown): unknown => {
  if (typeof item === 'string') {
    return resolveSocialImage(item)
  }
  if (item instanceof URL) {
    return new URL(resolveSocialImage(item.toString()))
  }
  if (item && typeof item === 'object' && 'url' in item) {
    const record = item as { url: string | URL }
    const raw = record.url instanceof URL ? record.url.toString() : String(record.url)
    const resolved = resolveSocialImage(raw)
    const replaced = resolved !== absoluteAsset(raw)
    return {
      ...item,
      url: resolved,
      ...(replaced ? { width: 1200, height: 630 } : {}),
    }
  }
  return item
}

const normalizeImages = (images: unknown): unknown => {
  if (!images) return images
  return Array.isArray(images) ? images.map(normalizeImage) : normalizeImage(images)
}

export const mergeOpenGraph = (og?: Metadata['openGraph']): Metadata['openGraph'] => {
  const merged = {
    ...defaultOpenGraph,
    ...og,
    images: og?.images ? og.images : defaultOpenGraph.images,
  }
  return {
    ...merged,
    ...(merged.url
      ? { url: absoluteAsset(merged.url instanceof URL ? merged.url.toString() : String(merged.url)) }
      : {}),
    images: normalizeImages(merged.images) as never,
  }
}

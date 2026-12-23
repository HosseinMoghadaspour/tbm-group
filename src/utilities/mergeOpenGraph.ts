import type { Metadata } from 'next'

import { getServerSideURL } from './getURL'

const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  description:
    'گروه صنعتی TBM؛ طراح و تولیدکننده ادوات الکترونیک قدرت، استابلایزر و تجهیزات برق صنعتی از سال ۱۳۸۶.',
  images: [
    {
      url: '/og/tbm-og.png',
      width: 1200,
      height: 630,
      alt: 'TBM Industrial Group — power electronics and industrial power solutions',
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

const normalizeImage = (item: unknown): unknown => {
  if (typeof item === 'string') return absoluteAsset(item)
  if (item instanceof URL) return new URL(absoluteAsset(item.toString()))
  if (item && typeof item === 'object' && 'url' in item) {
    const record = item as { url: string | URL }
    return { ...item, url: absoluteAsset(record.url instanceof URL ? record.url.toString() : record.url) }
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

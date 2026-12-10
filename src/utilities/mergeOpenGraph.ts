import type { Metadata } from 'next'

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

export const mergeOpenGraph = (og?: Metadata['openGraph']): Metadata['openGraph'] => ({
  ...defaultOpenGraph,
  ...og,
  images: og?.images ? og.images : defaultOpenGraph.images,
})

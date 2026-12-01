import type { Metadata } from 'next'

const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  description:
    'گروه صنعتی TBM؛ طراح و تولیدکننده ادوات الکترونیک قدرت، استابلایزر و تجهیزات برق صنعتی از سال ۱۳۷۹.',
  images: [
    {
      url: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=1200&q=85',
      alt: 'Industrial power and electrical infrastructure',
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

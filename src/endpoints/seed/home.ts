import type { Media } from '@/payload-types'
import type { RequiredDataFromCollectionSlug } from 'payload'

type HomeArgs = { heroImage: Media; metaImage: Media }

const richText = {
  root: {
    type: 'root',
    children: [
      {
        type: 'heading',
        children: [{ type: 'text', detail: 0, format: 0, mode: 'normal', style: '', text: 'گروه صنعتی TBM', version: 1 }],
        direction: null,
        format: '',
        indent: 0,
        tag: 'h1',
        version: 1,
      },
      {
        type: 'paragraph',
        children: [{ type: 'text', detail: 0, format: 0, mode: 'normal', style: '', text: 'طراح و تولیدکننده ادوات الکترونیک قدرت، استابلایزر و تجهیزات برق صنعتی از سال ۱۳۷۹.', version: 1 }],
        direction: null,
        format: '',
        indent: 0,
        textFormat: 0,
        version: 1,
      },
      {
        type: 'paragraph',
        children: [
          { type: 'text', detail: 0, format: 0, mode: 'normal', style: '', text: 'برای مشاهده محصولات و دریافت مشاوره فنی، ', version: 1 },
          {
            type: 'link',
            children: [{ type: 'text', detail: 0, format: 1, mode: 'normal', style: '', text: 'محصولات TBM', version: 1 }],
            direction: null,
            fields: { linkType: 'custom', newTab: false, url: '/fa/products' },
            format: '',
            indent: 0,
            version: 2,
          },
          { type: 'text', detail: 0, format: 0, mode: 'normal', style: '', text: ' را بررسی کنید یا با کارشناسان ما در ', version: 1 },
          {
            type: 'link',
            children: [{ type: 'text', detail: 0, format: 1, mode: 'normal', style: '', text: 'تماس باشید', version: 1 }],
            direction: null,
            fields: { linkType: 'custom', newTab: false, url: '/fa/contact' },
            format: '',
            indent: 0,
            version: 2,
          },
          { type: 'text', detail: 0, format: 0, mode: 'normal', style: '', text: '.', version: 1 },
        ],
        direction: null,
        format: '',
        indent: 0,
        textFormat: 0,
        version: 1,
      },
    ],
    direction: null,
    format: '',
    indent: 0,
    version: 1,
  },
}

export const home = ({ metaImage }: HomeArgs): RequiredDataFromCollectionSlug<'pages'> => ({
  slug: 'home',
  _status: 'published',
  hero: {
    type: 'lowImpact',
    richText: richText as unknown as NonNullable<RequiredDataFromCollectionSlug<'pages'>['hero']>['richText'],
  },
  layout: [],
  meta: {
    title: 'گروه صنعتی TBM | تجهیزات الکترونیک قدرت و برق صنعتی',
    description: 'گروه صنعتی TBM از سال ۱۳۷۹ طراح و تولیدکننده ادوات الکترونیک قدرت، استابلایزر و تجهیزات برق صنعتی است.',
    image: metaImage.id,
  },
  title: 'صفحه اصلی گروه صنعتی TBM',
})

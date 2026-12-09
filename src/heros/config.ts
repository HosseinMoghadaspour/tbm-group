import type { Field } from 'payload'

import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { linkGroup } from '@/fields/linkGroup'

export const hero: Field = {
  name: 'hero',
  type: 'group',
  fields: [
    {
      name: 'type',
      type: 'select',
      defaultValue: 'lowImpact',
      label: { fa: 'نوع هیرو', en: 'Hero type', ar: 'نوع الواجهة' },
      options: [
        {
          label: { fa: 'بدون هیرو', en: 'None', ar: 'بدون' },
          value: 'none',
        },
        {
          label: { fa: 'بزرگ و تأثیرگذار', en: 'High Impact', ar: 'عالي التأثير' },
          value: 'highImpact',
        },
        {
          label: { fa: 'متوسط', en: 'Medium Impact', ar: 'متوسط التأثير' },
          value: 'mediumImpact',
        },
        {
          label: { fa: 'ساده', en: 'Low Impact', ar: 'منخفض التأثير' },
          value: 'lowImpact',
        },
      ],
      required: true,
    },
    {
      name: 'richText',
      type: 'richText',
      localized: true,
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [
            ...rootFeatures,
            HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
            FixedToolbarFeature(),
            InlineToolbarFeature(),
          ]
        },
      }),
      label: false,
    },
    linkGroup({
      overrides: {
        maxRows: 2,
        label: { fa: 'دکمه‌های هیرو', en: 'Hero buttons', ar: 'أزرار الواجهة' },
      },
    }),
    {
      name: 'media',
      type: 'upload',
      admin: {
        condition: (_, { type } = {}) => ['highImpact', 'mediumImpact'].includes(type),
        description: {
          fa: 'تصویر پس‌زمینه هیرو. برای نوع بزرگ و متوسط لازم است.',
          en: 'Hero background image. Required for high and medium impact heroes.',
          ar: 'صورة خلفية الواجهة. مطلوبة للواجهات عالية ومتوسطة التأثير.',
        },
      },
      label: { fa: 'تصویر هیرو', en: 'Hero image', ar: 'صورة الواجهة' },
      relationTo: 'media',
      required: true,
    },
  ],
  label: false,
}

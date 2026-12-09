import type { Field, GroupField } from 'payload'

import deepMerge from '@/utilities/deepMerge'

export type LinkAppearances = 'default' | 'outline'

export const appearanceOptions: Record<LinkAppearances, { label: { fa: string; en: string; ar: string }; value: string }> = {
  default: {
    label: { fa: 'پیش‌فرض', en: 'Default', ar: 'افتراضي' },
    value: 'default',
  },
  outline: {
    label: { fa: 'دور خط', en: 'Outline', ar: 'إطار' },
    value: 'outline',
  },
}

type LinkType = (options?: {
  appearances?: LinkAppearances[] | false
  disableLabel?: boolean
  overrides?: Partial<GroupField>
}) => Field

export const link: LinkType = ({ appearances, disableLabel = false, overrides = {} } = {}) => {
  const linkResult: GroupField = {
    name: 'link',
    type: 'group',
    admin: {
      hideGutter: true,
    },
    fields: [
      {
        type: 'row',
        fields: [
          {
            name: 'type',
            type: 'radio',
            admin: {
              layout: 'horizontal',
              width: '50%',
            },
            defaultValue: 'reference',
            label: { fa: 'نوع لینک', en: 'Link type', ar: 'نوع الرابط' },
            options: [
              {
                label: { fa: 'لینک داخلی', en: 'Internal link', ar: 'رابط داخلي' },
                value: 'reference',
              },
              {
                label: { fa: 'آدرس دلخواه', en: 'Custom URL', ar: 'رابط مخصص' },
                value: 'custom',
              },
            ],
          },
          {
            name: 'newTab',
            type: 'checkbox',
            admin: {
              style: {
                alignSelf: 'flex-end',
              },
              width: '50%',
            },
            label: { fa: 'باز شدن در تب جدید', en: 'Open in new tab', ar: 'فتح في تبويب جديد' },
          },
        ],
      },
    ],
  }

  const linkTypes: Field[] = [
    {
      name: 'reference',
      type: 'relationship',
      admin: {
        condition: (_, siblingData) => siblingData?.type === 'reference',
      },
      label: { fa: 'صفحه یا مقاله مقصد', en: 'Document to link to', ar: 'المستند المرتبط' },
      relationTo: ['pages', 'posts'],
      required: true,
    },
    {
      name: 'url',
      type: 'text',
      admin: {
        condition: (_, siblingData) => siblingData?.type === 'custom',
      },
      label: { fa: 'آدرس دلخواه', en: 'Custom URL', ar: 'رابط مخصص' },
      required: true,
    },
  ]

  if (!disableLabel) {
    linkTypes.map((linkType) => ({
      ...linkType,
      admin: {
        ...linkType.admin,
        width: '50%',
      },
    }))

    linkResult.fields.push({
      type: 'row',
      fields: [
        ...linkTypes,
        {
          name: 'label',
          type: 'text',
          localized: true,
          admin: {
            width: '50%',
          },
          label: { fa: 'متن لینک', en: 'Label', ar: 'نص الرابط' },
          required: true,
        },
      ],
    })
  } else {
    linkResult.fields = [...linkResult.fields, ...linkTypes]
  }

  if (appearances !== false) {
    let appearanceOptionsToUse = [appearanceOptions.default, appearanceOptions.outline]

    if (appearances) {
      appearanceOptionsToUse = appearances.map((appearance) => appearanceOptions[appearance])
    }

    linkResult.fields.push({
      name: 'appearance',
      type: 'select',
      admin: {
        description: {
          fa: 'نحوه نمایش دکمه یا لینک در سایت.',
          en: 'Choose how the link is rendered.',
          ar: 'اختر كيفية عرض الرابط.',
        },
      },
      defaultValue: 'default',
      label: { fa: 'ظاهر دکمه', en: 'Appearance', ar: 'المظهر' },
      options: appearanceOptionsToUse,
    })
  }

  return deepMerge(linkResult, overrides)
}

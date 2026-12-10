import type { GlobalConfig } from 'payload'

import { link } from '@/fields/link'
import { revalidateFooter } from './hooks/revalidateFooter'
import { websiteGroup } from '@/collections/adminGroups'

export const Footer: GlobalConfig = {
  slug: 'footer',
  label: { fa: 'فوتر سایت', en: 'Website footer', ar: 'تذييل الموقع' },
  admin: {
    group: websiteGroup,
    components: {
      elements: {
        beforeDocumentControls: ['@/components/AIGenerate#AIGenerateButton'],
      },
    },
    description: {
      fa: 'توضیحات، آدرس و لینک‌های فوتر. تغییرات پس از ذخیره در سایت نمایش داده می‌شود.',
      en: 'Footer description, address and links. Changes appear on the website after saving.',
      ar: 'وصف التذييل والعنوان والروابط. تظهر التغييرات على الموقع بعد الحفظ.',
    },
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'description',
      type: 'textarea',
      localized: true,
      label: { fa: 'توضیح فوتر', en: 'Footer description', ar: 'وصف التذييل' },
      admin: {
        description: {
          fa: 'معرفی کوتاه شرکت که در فوتر نمایش داده می‌شود.',
          en: 'Short company introduction shown in the footer.',
          ar: 'تعريف قصير بالشركة يظهر في التذييل.',
        },
      },
    },
    {
      name: 'address',
      type: 'textarea',
      localized: true,
      label: { fa: 'آدرس دفتر', en: 'Office address', ar: 'عنوان المكتب' },
    },
    {
      name: 'tagline',
      type: 'text',
      localized: true,
      label: { fa: 'شعار فوتر', en: 'Footer tagline', ar: 'شعار التذييل' },
    },
    {
      name: 'navItems',
      type: 'array',
      fields: [
        link({
          appearances: false,
        }),
      ],
      label: { fa: 'لینک‌های فوتر', en: 'Footer links', ar: 'روابط التذييل' },
      labels: {
        singular: { fa: 'لینک فوتر', en: 'Footer link', ar: 'رابط التذييل' },
        plural: { fa: 'لینک‌های فوتر', en: 'Footer links', ar: 'روابط التذييل' },
      },
      maxRows: 10,
      admin: {
        initCollapsed: true,
        description: {
          fa: 'ترتیب لینک‌ها همان ترتیب نمایش در فوتر سایت است.',
          en: 'The order here is the order shown in the website footer.',
          ar: 'الترتيب هنا هو ترتيب الظهور في تذييل الموقع.',
        },
        components: {
          RowLabel: '@/Footer/RowLabel#RowLabel',
        },
      },
    },
  ],
  hooks: {
    afterChange: [revalidateFooter],
  },
}

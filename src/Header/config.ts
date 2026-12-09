import type { GlobalConfig } from 'payload'

import { link } from '@/fields/link'
import { revalidateHeader } from './hooks/revalidateHeader'
import { websiteGroup } from '@/collections/adminGroups'

export const Header: GlobalConfig = {
  slug: 'header',
  label: { fa: 'منوی سایت', en: 'Website navigation', ar: 'قائمة الموقع' },
  admin: {
    group: websiteGroup,
    description: 'لینک‌های منوی اصلی سایت. ترتیب لینک‌ها همان ترتیب نمایش در سایت است.',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'navItems',
      type: 'array',
      fields: [
        link({
          appearances: false,
        }),
      ],
      label: { fa: 'لینک‌های منوی اصلی', en: 'Main menu links', ar: 'روابط القائمة الرئيسية' },
      labels: {
        singular: { fa: 'لینک منو', en: 'Menu link', ar: 'رابط القائمة' },
        plural: { fa: 'لینک‌های منو', en: 'Menu links', ar: 'روابط القائمة' },
      },
      maxRows: 10,
      admin: {
        initCollapsed: true,
        description: {
          fa: 'ترتیب لینک‌ها همان ترتیب نمایش در منوی سایت است. برای جابه‌جایی از فلش‌های کنار هر ردیف استفاده کنید.',
          en: 'The order here is the order shown in the website menu.',
          ar: 'الترتيب هنا هو ترتيب الظهور في قائمة الموقع.',
        },
        components: {
          RowLabel: '@/Header/RowLabel#RowLabel',
        },
      },
    },
  ],
  hooks: {
    afterChange: [revalidateHeader],
  },
}

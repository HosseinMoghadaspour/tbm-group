import type { CollectionConfig } from 'payload'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { websiteGroup } from './adminGroups'
import { adminSlugField } from '@/fields/adminSlugField'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: {
    singular: { fa: 'دسته‌بندی مقاله', en: 'Article category', ar: 'فئة المقال' },
    plural: { fa: 'دسته‌بندی مقالات', en: 'Article categories', ar: 'فئات المقالات' },
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    useAsTitle: 'title',
    group: websiteGroup,
    defaultColumns: ['title', 'slug', 'updatedAt'],
    listSearchableFields: ['title', 'slug'],
    description: {
      fa: 'دسته‌بندی مقالات و راهنماها. دسته‌ها را کوتاه و روشن نگه دارید تا خواندن سایت ساده بماند.',
      en: 'Categories for articles and guides. Keep them short and clear.',
      ar: 'فئات المقالات والأدلة. اجعلها قصيرة وواضحة.',
    },
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: { fa: 'عنوان دسته', en: 'Category title', ar: 'عنوان الفئة' },
    },
    adminSlugField({
      labelFa: 'نشانی دسته (slug)',
      labelEn: 'Category URL slug',
      labelAr: 'معرف الفئة (slug)',
      descriptionFa: 'بخشی از آدرس صفحه دسته؛ فقط حروف انگلیسی، عدد و خط تیره.',
      descriptionEn: 'Part of the category URL. Use English letters, numbers and hyphens.',
      descriptionAr: 'جزء من رابط الفئة؛ استخدم الأحرف الإنجليزية والأرقام والشرطات.',
      useAsSlug: 'title',
    }),
  ],
}

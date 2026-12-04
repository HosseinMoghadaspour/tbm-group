import { revalidatePath } from 'next/cache'
import type { CollectionConfig } from 'payload'
import { authenticated } from '@/access/authenticated'

const websiteGroup = {
  fa: 'محتوای وب‌سایت',
  en: 'Website content',
  ar: 'محتوى الموقع',
}

export const Products: CollectionConfig = {
  slug: 'products',
  labels: {
    singular: { fa: 'محصول', en: 'Product', ar: 'منتج' },
    plural: { fa: 'محصولات', en: 'Products', ar: 'المنتجات' },
  },
  admin: {
    useAsTitle: 'slug',
    group: websiteGroup,
    defaultColumns: ['slug', 'sortOrder', 'updatedAt'],
    description: 'Manage product detail pages and their Persian, English and Arabic content.',
  },
  access: {
    create: authenticated,
    read: () => true,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    { name: 'slug', type: 'text', required: true, unique: true, index: true, label: 'Product URL slug' },
    { name: 'sortOrder', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
    { name: 'isActive', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    {
      name: 'advisorData',
      type: 'json',
      label: 'مشخصات فنی SKU برای مشاور هوشمند',
      access: { read: authenticated },
      admin: {
        description:
          'فقط برای کاربران پنل قابل مشاهده است. JSON شامل آرایه skus باشد؛ هر SKU باید sku, category, phase, capacityVA و engineeringVerified: true داشته باشد. تطبیق خودکار فعلاً فقط برای استابلایزر با technology, inputVoltageMin و inputVoltageMax انجام می‌شود. برای stabilizer همچنین inputVoltageMin و inputVoltageMax لازم است. قیمت و موجودی لحظه‌ای را اینجا وارد نکنید؛ آن‌ها باید از ERP/Inventory API خوانده شوند.',
      },
    },
    {
      name: 'content',
      type: 'group',
      localized: true,
      label: 'Product content',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'category', type: 'text' },
        { name: 'excerpt', type: 'textarea', required: true },
        {
          name: 'description',
          type: 'array',
          fields: [{ name: 'text', type: 'textarea', required: true }],
        },
        { name: 'image', type: 'text', label: 'Product image URL' },
        {
          name: 'features',
          type: 'array',
          fields: [{ name: 'text', type: 'text', required: true }],
        },
        {
          name: 'applications',
          type: 'array',
          fields: [{ name: 'text', type: 'text', required: true }],
        },
        {
          name: 'faqs',
          type: 'array',
          fields: [
            { name: 'question', type: 'text', required: true },
            { name: 'answer', type: 'textarea', required: true },
          ],
        },
        { name: 'metaTitle', type: 'text', label: 'SEO title' },
        { name: 'metaDescription', type: 'textarea', label: 'SEO description' },
      ],
    },
  ],
  hooks: {
    afterChange: [
      async ({ doc }) => {
        for (const locale of ['fa', 'en', 'ar']) {
          revalidatePath('/' + locale + '/products')
          revalidatePath('/' + locale + '/products/' + doc.slug)
        }
      },
    ],
    afterDelete: [
      async ({ doc }) => {
        for (const locale of ['fa', 'en', 'ar']) {
          revalidatePath('/' + locale + '/products')
          revalidatePath('/' + locale + '/products/' + doc.slug)
        }
      },
    ],
  },
}

import type { GlobalConfig } from 'payload'
import { revalidatePath } from 'next/cache'

import { websiteGroup } from '@/collections/adminGroups'
import { defaultProductCategories } from '@/data/productCategories'

const label = (fa: string, en: string, ar: string) => ({ fa, en, ar })

const capacityField = {
  name: 'capacities',
  type: 'array' as const,
  label: label('ظرفیت‌ها / مدل‌ها', 'Capacities / models', 'السعات / الموديلات'),
  labels: {
    singular: label('ظرفیت', 'Capacity', 'سعة'),
    plural: label('ظرفیت‌ها', 'Capacities', 'السعات'),
  },
  admin: { initCollapsed: true },
  fields: [
    {
      name: 'value',
      type: 'text' as const,
      required: true,
      label: label('مقدار', 'Value', 'القيمة'),
    },
  ],
}

/**
 * Editable product taxonomy shown on the products page. Defaults mirror the
 * approved category chart so the page is populated before the first save.
 */
export const ProductCategories: GlobalConfig = {
  slug: 'product-categories',
  label: label('دسته‌بندی محصولات', 'Product categories', 'فئات المنتجات'),
  admin: {
    group: websiteGroup,
    description: label(
      'درخت دسته‌بندی محصولات سایت. گروه‌ها، دسته‌ها، سری‌ها و ظرفیت‌ها را از همین‌جا تغییر دهید؛ تغییرات پس از ذخیره در صفحهٔ دسته‌بندی نمایش داده می‌شود.',
      'Website product taxonomy. Edit groups, categories, series and capacities; changes appear on the category page after saving.',
      'تصنيف منتجات الموقع. عدّلوا المجموعات والفئات والموديلات؛ تظهر التغييرات بعد الحفظ.',
    ),
  },
  access: {
    read: () => true,
    update: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'eyebrow',
      type: 'text',
      localized: true,
      defaultValue: 'TBM GROUP / PRODUCT CATEGORIES',
      label: label('متن بالای عنوان', 'Eyebrow', 'النص العلوي'),
    },
    {
      name: 'title',
      type: 'text',
      localized: true,
      defaultValue: 'دسته‌بندی محصولات',
      label: label('عنوان صفحه', 'Page title', 'عنوان الصفحة'),
    },
    {
      name: 'intro',
      type: 'textarea',
      localized: true,
      defaultValue: 'نمایش ساختار گرافیکی جامع و زیرمجموعه‌های محصولات TBM.',
      label: label('توضیح صفحه', 'Page description', 'وصف الصفحة'),
    },
    {
      name: 'groups',
      type: 'array',
      label: label('گروه‌های اصلی', 'Top-level groups', 'المجموعات الرئيسية'),
      labels: {
        singular: label('گروه', 'Group', 'مجموعة'),
        plural: label('گروه‌ها', 'Groups', 'المجموعات'),
      },
      defaultValue: () => defaultProductCategories.groups,
      admin: { initCollapsed: false },
      fields: [
        {
          name: 'title',
          type: 'text',
          localized: true,
          required: true,
          label: label('عنوان گروه', 'Group title', 'عنوان المجموعة'),
        },
        {
          name: 'description',
          type: 'textarea',
          localized: true,
          label: label('توضیح گروه', 'Group description', 'وصف المجموعة'),
        },
        {
          name: 'icon',
          type: 'select',
          defaultValue: 'none',
          options: [
            { label: 'استابلایزر', value: 'stabilizer' },
            { label: 'UPS', value: 'ups' },
            { label: 'موتور برق', value: 'generator' },
            { label: 'پروژه‌محور', value: 'project' },
            { label: 'خورشیدی', value: 'solar' },
            { label: 'پنل', value: 'panel' },
            { label: 'بدون آیکون', value: 'none' },
          ],
          label: label('آیکون', 'Icon', 'الأيقونة'),
          admin: { position: 'sidebar' },
        },
        {
          name: 'image',
          type: 'text',
          label: label('آدرس تصویر گروه (اختیاری)', 'Group image URL (optional)', 'رابط صورة المجموعة (اختياري)'),
          admin: { position: 'sidebar' },
        },
        {
          name: 'categories',
          type: 'array',
          label: label('دسته‌ها', 'Categories', 'الفئات'),
          labels: {
            singular: label('دسته', 'Category', 'فئة'),
            plural: label('دسته‌ها', 'Categories', 'الفئات'),
          },
          admin: { initCollapsed: false },
          fields: [
            {
              name: 'title',
              type: 'text',
              localized: true,
              required: true,
              label: label('عنوان دسته', 'Category title', 'عنوان الفئة'),
            },
            {
              name: 'description',
              type: 'textarea',
              localized: true,
              label: label('توضیح دسته', 'Category description', 'وصف الفئة'),
            },
            capacityField,
            {
              name: 'series',
              type: 'array',
              label: label('سری‌ها / فناوری‌ها', 'Series / technologies', 'السلاسل / التقنيات'),
              labels: {
                singular: label('سری', 'Series', 'سلسلة'),
                plural: label('سری‌ها', 'Series', 'السلاسل'),
              },
              admin: { initCollapsed: true },
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  localized: true,
                  required: true,
                  label: label('عنوان سری', 'Series title', 'عنوان السلسلة'),
                },
                capacityField,
              ],
            },
            {
              name: 'table',
              type: 'group',
              label: label('جدول مدل‌ها (اختیاری)', 'Model table (optional)', 'جدول الموديلات (اختياري)'),
              fields: [
                {
                  name: 'columns',
                  type: 'array',
                  label: label('ستون‌ها', 'Columns', 'الأعمدة'),
                  labels: {
                    singular: label('ستون', 'Column', 'عمود'),
                    plural: label('ستون‌ها', 'Columns', 'الأعمدة'),
                  },
                  fields: [
                    {
                      name: 'label',
                      type: 'text',
                      localized: true,
                      required: true,
                      label: label('عنوان ستون', 'Column label', 'عنوان العمود'),
                    },
                  ],
                },
                {
                  name: 'rows',
                  type: 'array',
                  label: label('ردیف‌ها', 'Rows', 'الصفوف'),
                  labels: {
                    singular: label('ردیف', 'Row', 'صف'),
                    plural: label('ردیف‌ها', 'Rows', 'الصفوف'),
                  },
                  fields: [
                    {
                      name: 'cells',
                      type: 'array',
                      label: label('سلول‌ها', 'Cells', 'الخلايا'),
                      labels: {
                        singular: label('سلول', 'Cell', 'خلية'),
                        plural: label('سلول‌ها', 'Cells', 'الخلايا'),
                      },
                      fields: [
                        {
                          name: 'value',
                          type: 'text',
                          required: true,
                          label: label('مقدار', 'Value', 'القيمة'),
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [
      async ({ req }: { req?: { context?: Record<string, unknown> } }) => {
        if (req?.context?.disableRevalidate) return
        for (const locale of ['fa', 'en', 'ar']) {
          revalidatePath('/' + locale + '/products')
        }
      },
    ],
  },
}

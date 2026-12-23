import { revalidatePath } from 'next/cache'
import type { CollectionConfig } from 'payload'
import { authenticated } from '@/access/authenticated'
import { websiteGroup } from './adminGroups'
import { localeUrls, submitIndexNow } from '@/lib/seo/indexnow'
import { getPublishedProductLocales } from '@/utilities/publishedLocales'

export const Products: CollectionConfig = {
  slug: 'products',
  labels: {
    singular: { fa: 'محصول', en: 'Product', ar: 'منتج' },
    plural: { fa: 'محصولات', en: 'Products', ar: 'المنتجات' },
  },
  admin: {
    useAsTitle: 'slug',
    group: websiteGroup,
    defaultColumns: ['slug', 'isActive', 'sortOrder', 'updatedAt'],
    components: {
      edit: {
        beforeDocumentControls: ['@/components/AIGenerate#AIGenerateButton'],
      },
    },
    listSearchableFields: ['slug'],
    description: {
      fa: 'صفحه‌های جزئیات محصول و محتوای فارسی، انگلیسی و عربی آن‌ها. برای ویرایش ترجمه، زبان محتوا را از بالای فرم تغییر دهید.',
      en: 'Product detail pages and their Persian, English and Arabic content.',
      ar: 'صفحات تفاصيل المنتج ومحتواها بالفارسية والإنجليزية والعربية.',
    },
  },
  access: {
    create: authenticated,
    read: () => true,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: { fa: 'نشانی محصول (slug)', en: 'Product URL slug', ar: 'معرف المنتج (slug)' },
      admin: {
        position: 'sidebar',
        description: {
          fa: 'بخشی از آدرس صفحه محصول؛ فقط حروف انگلیسی، عدد و خط تیره. مثال: voltage-stabilizer',
          en: 'Part of the product page URL. Use English letters, numbers and hyphens.',
          ar: 'جزء من رابط صفحة المنتج؛ استخدم الأحرف الإنجليزية والأرقام والشرطات.',
        },
      },
    },
    {
      name: 'isActive',
      type: 'checkbox',
      defaultValue: true,
      label: { fa: 'نمایش در سایت', en: 'Visible on the website', ar: 'ظاهر على الموقع' },
      admin: { position: 'sidebar' },
    },
    {
      name: 'sortOrder',
      type: 'number',
      defaultValue: 0,
      label: { fa: 'ترتیب نمایش', en: 'Display order', ar: 'ترتيب العرض' },
      admin: {
        position: 'sidebar',
        description: {
          fa: 'عدد کوچک‌تر بالاتر نمایش داده می‌شود.',
          en: 'Smaller numbers appear first.',
          ar: 'الأرقام الأصغر تظهر أولاً.',
        },
      },
    },
    {
      name: 'content',
      type: 'group',
      localized: true,
      label: { fa: 'محتوای محصول', en: 'Product content', ar: 'محتوى المنتج' },
      fields: [
        {
          name: 'title',
          type: 'text',
          required: true,
          label: { fa: 'نام محصول', en: 'Product name', ar: 'اسم المنتج' },
        },
        {
          name: 'category',
          type: 'text',
          label: { fa: 'دسته‌بندی محصول', en: 'Product category', ar: 'فئة المنتج' },
        },
        {
          name: 'excerpt',
          type: 'textarea',
          required: true,
          label: { fa: 'خلاصه معرفی', en: 'Short summary', ar: 'ملخص قصير' },
          admin: {
            description: {
              fa: 'یک یا دو جمله کوتاه که در فهرست محصولات و بالای صفحه نمایش داده می‌شود.',
              en: 'One or two short sentences shown in the product list and page header.',
              ar: 'جملة أو جملتان قصيرتان تظهران في قائمة المنتجات وأعلى الصفحة.',
            },
          },
        },
        {
          name: 'description',
          type: 'array',
          label: { fa: 'پاراگراف‌های توضیحات', en: 'Description paragraphs', ar: 'فقرات الوصف' },
          labels: {
            singular: { fa: 'پاراگراف', en: 'Paragraph', ar: 'فقرة' },
            plural: { fa: 'پاراگراف‌ها', en: 'Paragraphs', ar: 'الفقرات' },
          },
          admin: {
            initCollapsed: false,
            components: {
              RowLabel: '@/components/AdminRowLabel#TextRowLabel',
            },
          },
          fields: [
            {
              name: 'text',
              type: 'textarea',
              required: true,
              label: { fa: 'متن پاراگراف', en: 'Paragraph text', ar: 'نص الفقرة' },
            },
          ],
        },
        {
          name: 'image',
          type: 'text',
          label: { fa: 'آدرس تصویر محصول', en: 'Product image URL', ar: 'رابط صورة المنتج' },
          admin: {
            description: {
              fa: 'آدرس کامل و امن (https) تصویر محصول را وارد کنید.',
              en: 'Paste the full HTTPS image URL.',
              ar: 'ألصق رابط الصورة الكامل عبر HTTPS.',
            },
          },
        },
        {
          name: 'features',
          type: 'array',
          label: { fa: 'ویژگی‌های کلیدی', en: 'Key features', ar: 'الميزات الرئيسية' },
          labels: {
            singular: { fa: 'ویژگی', en: 'Feature', ar: 'ميزة' },
            plural: { fa: 'ویژگی‌ها', en: 'Features', ar: 'الميزات' },
          },
          admin: {
            initCollapsed: false,
            components: {
              RowLabel: '@/components/AdminRowLabel#TextRowLabel',
            },
          },
          fields: [
            {
              name: 'text',
              type: 'text',
              required: true,
              label: { fa: 'متن ویژگی', en: 'Feature text', ar: 'نص الميزة' },
            },
          ],
        },
        {
          name: 'applications',
          type: 'array',
          label: { fa: 'کاربردها', en: 'Applications', ar: 'التطبيقات' },
          labels: {
            singular: { fa: 'کاربرد', en: 'Application', ar: 'تطبيق' },
            plural: { fa: 'کاربردها', en: 'Applications', ar: 'التطبيقات' },
          },
          admin: {
            initCollapsed: false,
            components: {
              RowLabel: '@/components/AdminRowLabel#TextRowLabel',
            },
          },
          fields: [
            {
              name: 'text',
              type: 'text',
              required: true,
              label: { fa: 'متن کاربرد', en: 'Application text', ar: 'نص التطبيق' },
            },
          ],
        },
        {
          name: 'faqs',
          type: 'array',
          label: { fa: 'پرسش‌های متداول محصول', en: 'Product FAQ', ar: 'الأسئلة الشائعة للمنتج' },
          labels: {
            singular: { fa: 'پرسش', en: 'Question', ar: 'سؤال' },
            plural: { fa: 'پرسش‌ها', en: 'Questions', ar: 'الأسئلة' },
          },
          admin: {
            initCollapsed: true,
            components: {
              RowLabel: '@/components/AdminRowLabel#QuestionRowLabel',
            },
          },
          fields: [
            {
              name: 'question',
              type: 'text',
              required: true,
              label: { fa: 'پرسش', en: 'Question', ar: 'السؤال' },
            },
            {
              name: 'answer',
              type: 'textarea',
              required: true,
              label: { fa: 'پاسخ', en: 'Answer', ar: 'الجواب' },
            },
          ],
        },
        {
          type: 'collapsible',
          label: { fa: 'تنظیمات سئو (SEO)', en: 'SEO settings', ar: 'إعدادات SEO' },
          admin: { initCollapsed: true },
          fields: [
            {
              name: 'metaTitle',
              type: 'text',
              label: { fa: 'عنوان سئو', en: 'SEO title', ar: 'عنوان SEO' },
            },
            {
              name: 'metaDescription',
              type: 'textarea',
              label: { fa: 'توضیحات سئو', en: 'SEO description', ar: 'وصف SEO' },
            },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: {
        fa: 'داده‌های فنی مشاور هوشمند (پیشرفته)',
        en: 'Smart advisor technical data (advanced)',
        ar: 'بيانات فنية للمستشار الذكي (متقدم)',
      },
      admin: {
        initCollapsed: true,
        description: {
          fa: 'فقط برای تیم فنی. این اطلاعات در سایت نمایش داده نمی‌شود و برای تطبیق SKU در مشاور هوشمند استفاده می‌شود.',
          en: 'Technical team only. Never shown publicly; used to match SKUs in the smart advisor.',
          ar: 'للفريق الفني فقط. لا يظهر على الموقع ويُستخدم لمطابقة SKU في المستشار الذكي.',
        },
      },
      fields: [
        {
          name: 'advisorData',
          type: 'json',
          label: { fa: 'مشخصات فنی SKU برای مشاور هوشمند', en: 'Advisor SKU data', ar: 'بيانات SKU للمستشار' },
          access: { read: authenticated },
          admin: {
            description: {
              fa: 'JSON شامل آرایه skus باشد؛ هر SKU باید sku، category، phase، capacityVA و engineeringVerified: true داشته باشد. تطبیق خودکار فعلاً فقط برای استابلایزر با technology، inputVoltageMin و inputVoltageMax انجام می‌شود. قیمت و موجودی لحظه‌ای را اینجا وارد نکنید؛ آن‌ها باید از ERP/Inventory API خوانده شوند.',
              en: 'JSON with a skus array. Each SKU needs sku, category, phase, capacityVA and engineeringVerified: true. Do not store live prices or stock here; read them from the ERP/Inventory API.',
              ar: 'JSON يحتوي على مصفوفة skus. كل SKU يحتاج sku وcategory وphase وcapacityVA وengineeringVerified: true. لا تخزّن الأسعار أو المخزون اللحظي هنا.',
            },
          },
        },
      ],
    },
  ],
  hooks: {
    afterChange: [
      async ({ doc, req: { payload } }) => {
        for (const locale of ['fa', 'en', 'ar']) {
          revalidatePath('/' + locale + '/products')
          revalidatePath('/' + locale + '/products/' + doc.slug)
        }
        if (doc.slug && doc.isActive !== false) {
          const slug = doc.slug
          void getPublishedProductLocales(payload, slug)
            .then((locales) => submitIndexNow(localeUrls('/products/' + slug, locales)))
            .catch(() => {})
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

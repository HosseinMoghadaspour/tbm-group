import { revalidatePath } from 'next/cache'
import type { CollectionConfig } from 'payload'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { websiteGroup } from './adminGroups'
import { localeUrls, submitIndexNow } from '@/lib/seo/indexnow'
import { getPublishedPresentationLocales } from '@/utilities/publishedLocales'
import { jalaliDateField } from '@/fields/jalaliDateField'

const locales = ['fa', 'en', 'ar'] as const

const revalidatePresentation = (slug?: string | null) => {
  for (const locale of locales) {
    revalidatePath(`/${locale}/presentations`)
    if (slug) revalidatePath(`/${locale}/presentations/${slug}`)
  }
}

/**
 * Public, downloadable presentation records. A record is created only after an
 * administrator (or the guarded auto-publish flow) approves an AI content run.
 */
export const Presentations: CollectionConfig = {
  slug: 'presentations',
  labels: {
    singular: { fa: 'ارائه و اسلاید', en: 'Presentation', ar: 'عرض تقديمي' },
    plural: { fa: 'ارائه‌ها و اسلایدها', en: 'Presentations', ar: 'العروض التقديمية' },
  },
  admin: {
    useAsTitle: 'title',
    group: websiteGroup,
    defaultColumns: ['title', 'locale', 'publishedAt'],
    components: {
      edit: {
        beforeDocumentControls: ['@/components/AIGenerate#AIGenerateButton'],
      },
    },
    listSearchableFields: ['title', 'slug'],
    description: {
      fa: 'فایل‌های پاورپوینت عمومی که در صفحه ارائه‌ها نمایش داده می‌شوند. هر ارائه به یک فایل در بخش رسانه و در صورت نیاز به مقاله مرتبط وصل می‌شود.',
      en: 'Public PowerPoint decks shown on the presentations page, linked to a Media file and optionally to an article.',
      ar: 'ملفات PowerPoint العامة التي تظهر في صفحة العروض، وترتبط بملف في الوسائط وبمقال اختياري.',
    },
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      localized: true,
      required: true,
      label: { fa: 'عنوان ارائه', en: 'Presentation title', ar: 'عنوان العرض' },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: { fa: 'نشانی ارائه (slug)', en: 'Presentation URL slug', ar: 'معرف العرض (slug)' },
      admin: {
        position: 'sidebar',
        description: {
          fa: 'بخشی از آدرس صفحه ارائه؛ فقط حروف انگلیسی، عدد و خط تیره.',
          en: 'Part of the presentation page URL. Use English letters, numbers and hyphens.',
          ar: 'جزء من رابط صفحة العرض؛ استخدم الأحرف الإنجليزية والأرقام والشرطات.',
        },
      },
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
      label: { fa: 'توضیح کوتاه', en: 'Short description', ar: 'وصف قصير' },
      admin: {
        description: {
          fa: 'خلاصه‌ای که در صفحه ارائه و فهرست ارائه‌ها نمایش داده می‌شود.',
          en: 'Summary shown on the presentation page and list.',
          ar: 'ملخص يظهر في صفحة العرض وقائمته.',
        },
      },
    },
    {
      name: 'locale',
      type: 'select',
      required: true,
      defaultValue: 'fa',
      label: { fa: 'زبان ارائه', en: 'Deck language', ar: 'لغة العرض' },
      options: [
        { label: 'فارسی', value: 'fa' },
        { label: 'English', value: 'en' },
        { label: 'العربية', value: 'ar' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'file',
      type: 'relationship',
      relationTo: 'media',
      required: true,
      label: { fa: 'فایل ارائه در رسانه', en: 'Presentation file in Media', ar: 'ملف العرض في الوسائط' },
      admin: {
        description: {
          fa: 'فایل عمومی پاورپوینت (PPTX) را از بخش رسانه انتخاب کنید.',
          en: 'Select the public PowerPoint (PPTX) file from Media.',
          ar: 'اختر ملف PowerPoint العام (PPTX) من الوسائط.',
        },
      },
    },
    {
      name: 'coverImage',
      type: 'upload',
      relationTo: 'media',
      label: { fa: 'تصویر کاور', en: 'Cover image', ar: 'صورة الغلاف' },
      admin: { position: 'sidebar' },
    },
    {
      name: 'relatedPost',
      type: 'relationship',
      relationTo: 'posts',
      label: { fa: 'مقاله مرتبط', en: 'Related article', ar: 'المقال المرتبط' },
      admin: { position: 'sidebar' },
    },
    jalaliDateField({
      name: 'publishedAt',
      type: 'date',
      label: { fa: 'زمان انتشار', en: 'Published at', ar: 'وقت النشر' },
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
        description: {
          fa: 'اگر خالی بماند، تاریخ آخرین ذخیره ملاک نمایش خواهد بود.',
          en: 'If empty, the last saved date is used for ordering.',
          ar: 'إذا ترك فارغاً، يُستخدم تاريخ آخر حفظ للترتيب.',
        },
      },
    }),
  ],
  hooks: {
    afterChange: [
      ({ doc, req: { payload } }) => {
        revalidatePresentation(doc?.slug)
        if (doc?.slug) {
          const slug = doc.slug
          void getPublishedPresentationLocales(payload, slug)
            .then((locales) => submitIndexNow(localeUrls('/presentations/' + slug, locales)))
            .catch(() => {})
        }
        return doc
      },
    ],
    afterDelete: [
      ({ doc }) => {
        revalidatePresentation(doc?.slug)
        return doc
      },
    ],
  },
  timestamps: true,
}

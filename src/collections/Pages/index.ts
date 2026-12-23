import type { CollectionConfig } from 'payload'

import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import { Archive } from '../../blocks/ArchiveBlock/config'
import { CallToAction } from '../../blocks/CallToAction/config'
import { Content } from '../../blocks/Content/config'
import { FormBlock } from '../../blocks/Form/config'
import { MediaBlock } from '../../blocks/MediaBlock/config'
import { hero } from '@/heros/config'
import { populatePublishedAt } from '../../hooks/populatePublishedAt'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'
import { revalidateDelete, revalidatePage } from './hooks/revalidatePage'
import { websiteGroup } from '../adminGroups'
import { adminSlugField } from '@/fields/adminSlugField'

import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'
import { jalaliDateField } from '@/fields/jalaliDateField'

export const Pages: CollectionConfig<'pages'> = {
  slug: 'pages',
  labels: {
    singular: { fa: 'صفحه بلوکی', en: 'Block page', ar: 'صفحة كتل' },
    plural: { fa: 'صفحات بلوکی (پیشرفته)', en: 'Block pages (advanced)', ar: 'صفحات الكتل (متقدم)' },
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  // This config controls what's populated by default when a page is referenced
  // https://payloadcms.com/docs/queries/select#defaultpopulate-collection-config-property
  // Type safe if the collection slug generic is passed to `CollectionConfig` - `CollectionConfig<'pages'>
  defaultPopulate: {
    title: true,
    slug: true,
  },
  admin: {
    defaultColumns: ['title', 'slug', '_status', 'publishedAt'],
    group: websiteGroup,
    components: {
      edit: {
        beforeDocumentControls: ['@/components/AIGenerate#AIGenerateButton'],
      },
    },
    listSearchableFields: ['title', 'slug'],
    description: {
      fa: 'صفحه‌های عمومی ساخته‌شده با بلوک‌های محتوا. برای صفحه‌های اصلی سایت (درباره ما، محصولات، تماس و…) از «صفحات وب‌سایت» استفاده کنید.',
      en: 'Public pages built from content blocks. For main site pages (About, Products, Contact…) use “Website pages”.',
      ar: 'صفحات عامة مبنية من كتل المحتوى. للصفحات الرئيسية استخدم «صفحات الموقع».',
    },
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.slug,
          collection: 'pages',
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: data?.slug as string,
        collection: 'pages',
        req,
      }),
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      localized: true,
      required: true,
      label: { fa: 'عنوان صفحه', en: 'Page title', ar: 'عنوان الصفحة' },
    },
    {
      type: 'tabs',
      tabs: [
        {
          fields: [hero],
          label: { fa: 'هیرو (بالای صفحه)', en: 'Hero', ar: 'الواجهة' },
        },
        {
          fields: [
            {
              name: 'layout',
              type: 'blocks',
              blocks: [CallToAction, Content, MediaBlock, Archive, FormBlock],
              localized: true,
              required: true,
              labels: {
                singular: { fa: 'بلوک', en: 'Block', ar: 'كتلة' },
                plural: { fa: 'بلوک‌ها', en: 'Blocks', ar: 'الكتل' },
              },
              admin: {
                initCollapsed: true,
                description: {
                  fa: 'صفحه را از بلوک‌های آماده بسازید: متن، رسانه، فرم، آرشیو و فراخوان اقدام. ترتیب بلوک‌ها همان ترتیب نمایش است.',
                  en: 'Build the page from ready blocks: content, media, form, archive and call to action. Order is preserved on the website.',
                  ar: 'ابنِ الصفحة من كتل جاهزة: المحتوى والوسائط والنموذج والأرشيف والدعوة لاتخاذ إجراء.',
                },
              },
            },
          ],
          label: { fa: 'محتوای صفحه', en: 'Content', ar: 'المحتوى' },
        },
        {
          name: 'meta',
          label: { fa: 'سئو (SEO)', en: 'SEO', ar: 'SEO' },
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({
              hasGenerateFn: true,
              overrides: {
                label: { fa: 'عنوان متا (SEO)', en: 'Meta title', ar: 'عنوان الميتا' },
              },
            }),
            MetaImageField({
              relationTo: 'media',
              overrides: {
                label: { fa: 'تصویر متا (SEO)', en: 'Meta image', ar: 'صورة الميتا' },
              },
            }),

            MetaDescriptionField({
              overrides: {
                label: { fa: 'توضیحات متا (SEO)', en: 'Meta description', ar: 'وصف الميتا' },
              },
            }),
            PreviewField({
              // if the `generateUrl` function is configured
              hasGenerateFn: true,

              // field paths to match the target field for data
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    },
    jalaliDateField({
      name: 'publishedAt',
      type: 'date',
      label: { fa: 'زمان انتشار', en: 'Published at', ar: 'وقت النشر' },
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
        description: {
          fa: 'اگر خالی بماند، هنگام انتشار به‌صورت خودکار ثبت می‌شود.',
          en: 'Filled automatically when the page is published.',
          ar: 'يُملأ تلقائياً عند نشر الصفحة.',
        },
      },
    }),
    adminSlugField({
      labelFa: 'نشانی صفحه (slug)',
      labelEn: 'Page URL slug',
      labelAr: 'معرف الصفحة (slug)',
      descriptionFa: 'بخشی از آدرس صفحه؛ فقط حروف انگلیسی، عدد و خط تیره. مثال: about',
      descriptionEn: 'Part of the page URL. Example: about',
      descriptionAr: 'جزء من رابط الصفحة. مثال: about',
      useAsSlug: 'title',
    }),
  ],
  hooks: {
    afterChange: [revalidatePage],
    beforeChange: [populatePublishedAt],
    afterDelete: [revalidateDelete],
  },
  versions: {
    drafts: {
      autosave: {
        interval: 100, // We set this interval for optimal live preview
      },
      schedulePublish: true,
    },
    maxPerDoc: 50,
  },
}

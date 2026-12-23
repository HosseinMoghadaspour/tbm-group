import type { CollectionConfig } from 'payload'

import {
  BlocksFeature,
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import { Banner } from '../../blocks/Banner/config'
import { Code } from '../../blocks/Code/config'
import { MediaBlock } from '../../blocks/MediaBlock/config'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'
import { populateAuthors } from './hooks/populateAuthors'
import { revalidateDelete, revalidatePost } from './hooks/revalidatePost'

import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'
import { websiteGroup } from '../adminGroups'
import { adminSlugField } from '@/fields/adminSlugField'
import { jalaliDateField } from '@/fields/jalaliDateField'

export const Posts: CollectionConfig<'posts'> = {
  slug: 'posts',
  labels: {
    singular: { fa: 'مقاله', en: 'Article', ar: 'مقال' },
    plural: { fa: 'مقالات و راهنماها', en: 'Articles and guides', ar: 'المقالات والأدلة' },
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  // This config controls what's populated by default when a post is referenced
  // https://payloadcms.com/docs/queries/select#defaultpopulate-collection-config-property
  // Type safe if the collection slug generic is passed to `CollectionConfig` - `CollectionConfig<'posts'>
  defaultPopulate: {
    title: true,
    slug: true,
    categories: true,
    downloadablePresentations: true,
    meta: {
      image: true,
      description: true,
    },
  },
  admin: {
    defaultColumns: ['title', 'categories', '_status', 'publishedAt'],
    group: websiteGroup,
    components: {
      edit: {
        beforeDocumentControls: ['@/components/AIGenerate#AIGenerateButton'],
      },
    },
    description: {
      fa: 'مقالات و راهنماهای سایت. پیش‌نویس‌ها تا زمان انتشار در سایت دیده نمی‌شوند. برای ترجمه، زبان محتوا را از بالای فرم تغییر دهید.',
      en: 'Website articles and guides. Drafts stay private until published.',
      ar: 'مقالات وأدلة الموقع. تبقى المسودات خاصة حتى النشر.',
    },
    listSearchableFields: ['title', 'slug'],
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.slug,
          collection: 'posts',
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: data?.slug as string,
        collection: 'posts',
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
      label: { fa: 'عنوان مقاله', en: 'Article title', ar: 'عنوان المقال' },
    },
    {
      type: 'tabs',
      tabs: [
        {
          fields: [
            {
              name: 'heroImage',
              type: 'upload',
              relationTo: 'media',
              label: { fa: 'تصویر شاخص', en: 'Hero image', ar: 'صورة الواجهة' },
              admin: {
                description: {
                  fa: 'تصویر اصلی مقاله. از بخش رسانه انتخاب کنید.',
                  en: 'Main article image. Choose from Media.',
                  ar: 'الصورة الرئيسية للمقال. اخترها من الوسائط.',
                },
              },
            },
            {
              name: 'content',
              type: 'richText',
              localized: true,
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
                    BlocksFeature({ blocks: [Banner, Code, MediaBlock] }),
                    FixedToolbarFeature(),
                    InlineToolbarFeature(),
                    HorizontalRuleFeature(),
                  ]
                },
              }),
              label: false,
              required: true,
            },
          ],
          label: { fa: 'محتوا', en: 'Content', ar: 'المحتوى' },
        },
        {
          fields: [
            {
              name: 'downloadablePresentations',
              type: 'relationship',
              relationTo: 'media',
              hasMany: true,
              label: {
                fa: 'فایل‌های ارائه و اسلاید',
                en: 'Presentation and slide files',
                ar: 'ملفات العروض والشرائح',
              },
              admin: {
                description: {
                  fa: 'فایل‌های پاورپوینت قابل دانلود این مقاله. در صفحه عمومی مقاله نمایش داده می‌شوند.',
                  en: 'Downloadable PowerPoint files shown on the public article page.',
                  ar: 'ملفات PowerPoint القابلة للتنزيل تظهر في صفحة المقال العامة.',
                },
              },
            },
            {
              name: 'relatedPosts',
              type: 'relationship',
              admin: {
                position: 'sidebar',
                description: {
                  fa: 'مقالات پیشنهادی که در پایان این مقاله نمایش داده می‌شوند.',
                  en: 'Suggested articles shown at the end of this article.',
                  ar: 'مقالات مقترحة تظهر في نهاية هذا المقال.',
                },
              },
              filterOptions: ({ id }) => {
                return {
                  id: {
                    not_in: [id],
                  },
                }
              },
              hasMany: true,
              label: { fa: 'مقالات مرتبط', en: 'Related articles', ar: 'مقالات ذات صلة' },
              relationTo: 'posts',
            },
            {
              name: 'categories',
              type: 'relationship',
              admin: {
                position: 'sidebar',
                description: {
                  fa: 'دسته‌بندی‌ها در فهرست مقالات و فیلترها استفاده می‌شوند.',
                  en: 'Categories are used in the article list and filters.',
                  ar: 'تُستخدم الفئات في قائمة المقالات والفلاتر.',
                },
              },
              hasMany: true,
              label: { fa: 'دسته‌بندی‌ها', en: 'Categories', ar: 'الفئات' },
              relationTo: 'categories',
            },
          ],
          label: { fa: 'ارتباطات', en: 'Relations', ar: 'الارتباطات' },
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
    {
      name: 'editorial',
      type: 'group',
      localized: true,
      label: {
        fa: 'نویسنده، رزومه و بازبینی فنی',
        en: 'Author, expertise and technical review',
        ar: 'المؤلف والخبرة والمراجعة الفنية',
      },
      admin: {
        description: {
          fa: 'این اطلاعات در صفحه مقاله به‌عنوان امضای تحریریه و بازبینی فنی نمایش داده می‌شود و در داده ساختاریافته Article ثبت می‌شود.',
          en: 'Shown on the article page as the editorial byline and technical review, and included in Article structured data.',
          ar: 'تظهر في صفحة المقال كتوقيع تحريري ومراجعة فنية وتُدرج في البيانات المهيكلة للمقال.',
        },
      },
      fields: [
        {
          name: 'authorName',
          type: 'text',
          label: { fa: 'نام نویسنده / تیم فنی', en: 'Author / technical team', ar: 'اسم المؤلف / الفريق الفني' },
        },
        {
          name: 'authorRole',
          type: 'text',
          label: { fa: 'سمت یا تخصص نویسنده', en: 'Author role / expertise', ar: 'دور المؤلف / تخصصه' },
        },
        {
          name: 'authorBio',
          type: 'textarea',
          label: { fa: 'رزومه تخصصی نویسنده', en: 'Author expertise bio', ar: 'نبذة خبرة المؤلف' },
        },
        {
          name: 'reviewerName',
          type: 'text',
          label: { fa: 'نام بازبین فنی', en: 'Technical reviewer', ar: 'المراجع الفني' },
        },
        {
          name: 'reviewerRole',
          type: 'text',
          label: { fa: 'سمت بازبین فنی', en: 'Reviewer role', ar: 'دور المراجع الفني' },
        },
        {
          name: 'reviewNote',
          type: 'textarea',
          label: { fa: 'یادداشت بازبینی فنی', en: 'Technical review note', ar: 'ملاحظة المراجعة الفنية' },
        },
        jalaliDateField({
          name: 'reviewedAt',
          type: 'date',
          label: { fa: 'تاریخ بازبینی فنی', en: 'Reviewed at', ar: 'تاريخ المراجعة' },
          admin: { date: { pickerAppearance: 'dayOnly' } },
        }),
      ],
    },
    jalaliDateField({
      name: 'publishedAt',
      type: 'date',
      label: { fa: 'زمان انتشار', en: 'Published at', ar: 'وقت النشر' },
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
        position: 'sidebar',
        description: {
          fa: 'اگر خالی باشد، زمان انتشار هنگام اولین انتشار خودکار ثبت می‌شود.',
          en: 'If empty, the publish time is filled automatically on first publish.',
          ar: 'إذا ترك فارغاً، يُسجّل وقت النشر تلقائياً عند أول نشر.',
        },
      },
      hooks: {
        beforeChange: [
          ({ siblingData, value }) => {
            if (siblingData._status === 'published' && !value) {
              return new Date()
            }
            return value
          },
        ],
      },
    }),
    {
      name: 'authors',
      type: 'relationship',
      admin: {
        position: 'sidebar',
        description: {
          fa: 'نویسندگان این مقاله را از میان کاربران پنل انتخاب کنید.',
          en: 'Choose the authors of this article from admin users.',
          ar: 'اختر مؤلفي هذا المقال من مستخدمي اللوحة.',
        },
      },
      hasMany: true,
      label: { fa: 'نویسندگان', en: 'Authors', ar: 'المؤلفون' },
      relationTo: 'users',
    },
    // This field is only used to populate the user data via the `populateAuthors` hook
    // This is because the `user` collection has access control locked to protect user privacy
    // GraphQL will also not return mutated user data that differs from the underlying schema
    {
      name: 'populatedAuthors',
      type: 'array',
      access: {
        update: () => false,
      },
      admin: {
        disabled: true,
        readOnly: true,
      },
      fields: [
        {
          name: 'id',
          type: 'text',
        },
        {
          name: 'name',
          type: 'text',
        },
      ],
    },
    adminSlugField({
      labelFa: 'نشانی مقاله (slug)',
      labelEn: 'Article URL slug',
      labelAr: 'معرف المقال (slug)',
      descriptionFa: 'بخشی از آدرس مقاله؛ فقط حروف انگلیسی، عدد و خط تیره. تغییر آن آدرس مقاله را عوض می‌کند.',
      descriptionEn: 'Part of the article URL. Changing it changes the live URL.',
      descriptionAr: 'جزء من رابط المقال. تغييره يغيّر الرابط المباشر.',
      useAsSlug: 'title',
    }),
  ],
  hooks: {
    afterChange: [revalidatePost],
    afterRead: [populateAuthors],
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

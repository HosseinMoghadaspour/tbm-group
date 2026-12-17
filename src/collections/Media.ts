import type { CollectionConfig } from 'payload'

import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import path from 'path'
import { fileURLToPath } from 'url'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { websiteGroup } from './adminGroups'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export const Media: CollectionConfig = {
  slug: 'media',
  folders: true,
  labels: {
    singular: { fa: 'رسانه', en: 'Media', ar: 'وسائط' },
    plural: { fa: 'رسانه و تصاویر', en: 'Media and images', ar: 'الوسائط والصور' },
  },
  admin: {
    group: websiteGroup,
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'alt', 'mimeType', 'filesize', 'updatedAt'],
    listSearchableFields: ['filename', 'alt'],
    components: {
      edit: {
        beforeDocumentControls: ['@/components/SocialMediaPublisher#SocialMediaPublisher'],
      },
    },
    description: {
      fa: 'تصاویر، ویدیوها و فایل‌های سایت. برای دسترسی سریع‌تر از پوشه‌ها استفاده کنید و برای تصاویر، متن جایگزین بنویسید.',
      en: 'Images, videos and website files. Use folders and always add alt text for images.',
      ar: 'الصور والفيديوهات وملفات الموقع. استخدم المجلدات وأضف نصاً بديلاً للصور.',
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
      name: 'alt',
      type: 'text',
      label: { fa: 'متن جایگزین تصویر', en: 'Image alt text', ar: 'النص البديل للصورة' },
      admin: {
        description: {
          fa: 'توضیح کوتاه تصویر برای دسترس‌پذیری و موتورهای جستجو. برای تصاویر محتوایی حتماً پر کنید.',
          en: 'Short description for accessibility and search engines. Fill it for content images.',
          ar: 'وصف قصير لإمكانية الوصول ومحركات البحث. املأه لصور المحتوى.',
        },
      },
      //required: true,
    },
    {
      name: 'caption',
      type: 'richText',
      label: { fa: 'توضیح زیر تصویر', en: 'Caption', ar: 'التعليق' },
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [...rootFeatures, FixedToolbarFeature(), InlineToolbarFeature()]
        },
      }),
    },
  ],
  upload: {
    // Upload to the public/media directory in Next.js making them publicly accessible even outside of Payload
    staticDir: path.resolve(dirname, '../../public/media'),
    adminThumbnail: 'thumbnail',
    focalPoint: true,
    imageSizes: [
      {
        name: 'thumbnail',
        width: 300,
      },
      {
        name: 'square',
        width: 500,
        height: 500,
      },
      {
        name: 'small',
        width: 600,
      },
      {
        name: 'medium',
        width: 900,
      },
      {
        name: 'large',
        width: 1400,
      },
      {
        name: 'xlarge',
        width: 1920,
      },
      {
        name: 'og',
        width: 1200,
        height: 630,
        crop: 'center',
      },
    ],
  },
}

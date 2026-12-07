import type { CollectionConfig } from 'payload'
import { authenticated } from '@/access/authenticated'
import { PRIVATE_CONTENT_ASSET_DIRECTORY } from '@/lib/content-automation/publish-assets'

const websiteGroup = {
  fa: 'استودیوی هوشمند محتوا',
  en: 'AI Content Studio',
  ar: 'استوديو المحتوى الذكي',
}

export const ContentAutomationAssets: CollectionConfig = {
  slug: 'content-automation-assets',
  labels: {
    singular: { fa: 'فایل خصوصی تولید محتوا', en: 'Private content asset', ar: 'ملف محتوى خاص' },
    plural: { fa: 'فایل‌های خصوصی تولید محتوا', en: 'Private content assets', ar: 'ملفات المحتوى الخاصة' },
  },
  admin: {
    useAsTitle: 'alt',
    group: websiteGroup,
    defaultColumns: ['alt', 'filename', 'mimeType', 'assetType', 'createdAt'],
    description: 'AI-generated images and presentations remain outside the public directory until an administrator approves the content run.',
  },
  access: {
    create: authenticated,
    read: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      label: { fa: 'عنوان فایل', en: 'Asset title', ar: 'عنوان الملف' },
    },
    {
      name: 'assetType',
      type: 'select',
      required: true,
      options: [
        { label: 'تصویر شاخص', value: 'cover' },
        { label: 'ارائه پاورپوینت', value: 'presentation' },
      ],
      label: { fa: 'نوع فایل', en: 'Asset type', ar: 'نوع الملف' },
    },
  ],
  upload: {
    staticDir: PRIVATE_CONTENT_ASSET_DIRECTORY,
  },
  timestamps: true,
}

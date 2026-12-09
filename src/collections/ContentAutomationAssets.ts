import type { CollectionConfig } from 'payload'
import { authenticated } from '@/access/authenticated'
import { aiGroup } from './adminGroups'
import { PRIVATE_CONTENT_ASSET_DIRECTORY } from '@/lib/content-automation/publish-assets'

export const ContentAutomationAssets: CollectionConfig = {
  slug: 'content-automation-assets',
  labels: {
    singular: { fa: 'فایل خصوصی تولید محتوا', en: 'Private content asset', ar: 'ملف محتوى خاص' },
    plural: { fa: 'فایل‌های خصوصی تولید محتوا', en: 'Private content assets', ar: 'ملفات المحتوى الخاصة' },
  },
  admin: {
    useAsTitle: 'alt',
    group: aiGroup,
    defaultColumns: ['alt', 'filename', 'mimeType', 'assetType', 'createdAt'],
    hidden: true,
    description: {
      fa: 'فایل‌های خام تولیدشده توسط هوش مصنوعی تا زمان تأیید خارج از پوشه عمومی می‌مانند. این بخش فنی است و از منوی اصلی پنهان شده است.',
      en: 'Raw AI-generated files stay outside the public directory until approval. Technical collection, hidden from the main navigation.',
      ar: 'تبقى الملفات المنشأة بالذكاء الاصطناعي خارج المجلد العام حتى الموافقة. مجموعة فنية مخفية من القائمة.',
    },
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
        { label: { fa: 'تصویر شاخص', en: 'Cover image', ar: 'صورة الغلاف' }, value: 'cover' },
        { label: { fa: 'ارائه پاورپوینت', en: 'PowerPoint deck', ar: 'عرض PowerPoint' }, value: 'presentation' },
      ],
      label: { fa: 'نوع فایل', en: 'Asset type', ar: 'نوع الملف' },
    },
  ],
  upload: {
    staticDir: PRIVATE_CONTENT_ASSET_DIRECTORY,
  },
  timestamps: true,
}

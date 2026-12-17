import type { CollectionConfig } from 'payload'
import { authenticated } from '@/access/authenticated'
import { aiGroup } from './adminGroups'

/**
 * Metadata for unapproved AI-generated files.
 *
 * The binary content lives in a separate private Vercel Blob store. This
 * collection is deliberately not a Payload upload collection, so no public
 * URL or local filesystem path is generated for unapproved files.
 */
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
      fa: 'فایل‌های خام تولیدشده توسط هوش مصنوعی در Blob خصوصی نگهداری می‌شوند و تا زمان تأیید قابل دسترسی عمومی نیستند.',
      en: 'Raw AI-generated files are stored in private Blob storage and are not publicly accessible before approval.',
      ar: 'تُحفظ الملفات الخام المنشأة بالذكاء الاصطناعي في تخزين خاص ولا تكون متاحة للعامة قبل الموافقة.',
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
      name: 'filename',
      type: 'text',
      required: true,
      label: { fa: 'نام فایل', en: 'Filename', ar: 'اسم الملف' },
      admin: { readOnly: true },
    },
    {
      name: 'mimeType',
      type: 'text',
      required: true,
      label: { fa: 'نوع فایل', en: 'MIME type', ar: 'نوع الملف' },
      admin: { readOnly: true },
    },
    {
      name: 'filesize',
      type: 'number',
      min: 0,
      label: { fa: 'حجم فایل (بایت)', en: 'File size (bytes)', ar: 'حجم الملف (بايت)' },
      admin: { readOnly: true },
    },
    {
      name: 'blobPathname',
      type: 'text',
      label: { fa: 'مسیر خصوصی Blob', en: 'Private Blob pathname', ar: 'مسار Blob الخاص' },
      admin: { readOnly: true, hidden: true },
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
  timestamps: true,
}

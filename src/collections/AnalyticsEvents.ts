import type { CollectionConfig } from 'payload'
import { authenticated } from '@/access/authenticated'
import { settingsGroup } from './adminGroups'

/**
 * First-party, privacy-friendly marketing event log. Events contain no names,
 * phone numbers or email addresses; they only describe anonymous journeys.
 */
export const AnalyticsEvents: CollectionConfig = {
  slug: 'analytics-events',
  labels: {
    singular: { fa: 'رویداد بازاریابی', en: 'Marketing event', ar: 'حدث تسويقي' },
    plural: { fa: 'رویدادهای بازاریابی', en: 'Marketing events', ar: 'الأحداث التسويقية' },
  },
  admin: {
    group: settingsGroup,
    useAsTitle: 'event',
    defaultColumns: ['event', 'path', 'locale', 'deviceType', 'createdAt'],
    description: {
      fa: 'رویدادهای ناشناس بازاریابی (بازدید صفحه، کلیک، ارسال فرم و…). این داده‌ها برای سنجش کانال‌ها و قیف تبدیل استفاده می‌شوند و شامل اطلاعات شخصی نیستند.',
      en: 'Anonymous marketing events (page views, clicks, form submissions). Used to measure channels and the conversion funnel; no personal data.',
      ar: 'أحداث تسويقية مجهولة (مشاهدات الصفحات والنقرات وإرسال النماذج). تُستخدم لقياس القنوات ومسار التحويل؛ لا بيانات شخصية.',
    },
  },
  access: {
    create: authenticated,
    read: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    { name: 'event', type: 'text', required: true, index: true },
    { name: 'path', type: 'text', index: true },
    {
      name: 'locale',
      type: 'select',
      options: [
        { label: 'فارسی', value: 'fa' },
        { label: 'English', value: 'en' },
        { label: 'العربية', value: 'ar' },
      ],
      index: true,
    },
    { name: 'sessionId', type: 'text', index: true },
    { name: 'referrer', type: 'text' },
    {
      name: 'deviceType',
      type: 'select',
      options: [
        { label: 'Mobile', value: 'mobile' },
        { label: 'Tablet', value: 'tablet' },
        { label: 'Desktop', value: 'desktop' },
      ],
    },
    { name: 'params', type: 'json' },
    { name: 'consent', type: 'checkbox', defaultValue: false },
  ],
  timestamps: true,
}

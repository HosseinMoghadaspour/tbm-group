import type { CollectionConfig } from 'payload'

import { authenticated } from '@/access/authenticated'
import { settingsGroup } from './adminGroups'
import { jalaliDateField } from '@/fields/jalaliDateField'

/**
 * Newsletter subscribers with double opt-in. Records are created and changed
 * only through the public newsletter API routes; the collection itself stays
 * closed to anonymous requests.
 */
export const Subscribers: CollectionConfig = {
  slug: 'subscribers',
  labels: {
    singular: { fa: 'عضو خبرنامه', en: 'Subscriber', ar: 'مشترك' },
    plural: { fa: 'اعضای خبرنامه', en: 'Subscribers', ar: 'المشتركون' },
  },
  admin: {
    group: settingsGroup,
    useAsTitle: 'email',
    defaultColumns: ['email', 'status', 'locale', 'consentAt'],
    description: {
      fa: 'اعضای خبرنامه با تأیید دوعاملی. فقط ایمیل‌هایی که لینک تأیید را باز کرده‌اند «فعال» هستند.',
      en: 'Newsletter subscribers with double opt-in. Only emails that opened the confirmation link are active.',
      ar: 'مشتركو النشرة البريدية بتأكيد مزدوج. البريد النشط فقط بعد فتح رابط التأكيد.',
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
      name: 'email',
      type: 'email',
      required: true,
      unique: true,
      index: true,
      label: { fa: 'ایمیل', en: 'Email', ar: 'البريد الإلكتروني' },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      index: true,
      options: [
        { label: { fa: 'در انتظار تأیید', en: 'Pending confirmation', ar: 'بانتظار التأكيد' }, value: 'pending' },
        { label: { fa: 'فعال', en: 'Active', ar: 'نشط' }, value: 'active' },
        { label: { fa: 'لغو شده', en: 'Unsubscribed', ar: 'ملغى' }, value: 'unsubscribed' },
      ],
      label: { fa: 'وضعیت', en: 'Status', ar: 'الحالة' },
    },
    {
      name: 'locale',
      type: 'select',
      defaultValue: 'fa',
      options: [
        { label: 'فارسی', value: 'fa' },
        { label: 'English', value: 'en' },
        { label: 'العربية', value: 'ar' },
      ],
      label: { fa: 'زبان', en: 'Language', ar: 'اللغة' },
    },
    {
      name: 'source',
      type: 'text',
      defaultValue: 'website_footer',
      label: { fa: 'منبع عضویت', en: 'Signup source', ar: 'مصدر الاشتراك' },
    },
    jalaliDateField({
      name: 'consentAt',
      type: 'date',
      label: { fa: 'زمان رضایت', en: 'Consent time', ar: 'وقت الموافقة' },
      admin: { readOnly: true },
    }),
    jalaliDateField({
      name: 'confirmedAt',
      type: 'date',
      label: { fa: 'زمان تأیید', en: 'Confirmed time', ar: 'وقت التأكيد' },
      admin: { readOnly: true },
    }),
    jalaliDateField({
      name: 'unsubscribedAt',
      type: 'date',
      label: { fa: 'زمان لغو', en: 'Unsubscribed time', ar: 'وقت الإلغاء' },
      admin: { readOnly: true },
    }),
    {
      name: 'confirmTokenHash',
      type: 'text',
      index: true,
      hidden: true,
      admin: { readOnly: true },
    },
    jalaliDateField({
      name: 'tokenExpiresAt',
      type: 'date',
      hidden: true,
      admin: { readOnly: true },
    }),
    {
      type: 'collapsible',
      label: { fa: 'انتساب بازاریابی', en: 'Marketing attribution', ar: 'إسناد التسويق' },
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'attribution',
          type: 'group',
          label: { fa: 'انتساب بازاریابی', en: 'Marketing attribution', ar: 'إسناد التسويق' },
          admin: {
            description: {
              fa: 'اطلاعات ناشناس کانال ورود (UTM و ارجاع‌دهنده).',
              en: 'Anonymous acquisition data (UTM and referrer).',
              ar: 'بيانات القناة المجهولة (UTM والمُحيل).',
            },
          },
          fields: [
            { name: 'source', type: 'text' },
            { name: 'medium', type: 'text' },
            { name: 'campaign', type: 'text' },
            { name: 'landingPage', type: 'text' },
          ],
        },
      ],
    },
  ],
  timestamps: true,
}

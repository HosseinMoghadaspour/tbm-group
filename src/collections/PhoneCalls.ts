import type { CollectionConfig } from 'payload'

import { authenticated } from '@/access/authenticated'
import { salesGroup } from './adminGroups'
import { jalaliDateField } from '@/fields/jalaliDateField'

/**
 * Call records synced from Telefonchi (CDR or click-to-call). The provider stays
 * the source of truth; this collection links calls to website leads for a single
 * timeline inside the admin panel.
 */
export const PhoneCalls: CollectionConfig = {
  slug: 'phone-calls',
  labels: {
    singular: { fa: 'تماس تلفنی', en: 'Phone call', ar: 'مكالمة هاتفية' },
    plural: { fa: 'تماس‌های تلفنی', en: 'Phone calls', ar: 'المكالمات الهاتفية' },
  },
  admin: {
    group: salesGroup,
    useAsTitle: 'callId',
    defaultColumns: ['callId', 'direction', 'status', 'sourceNumber', 'destNumber', 'lead', 'startedAt'],
    description: {
      fa: 'تماس‌های تلفنچی و درخواست‌های تماس سریع که به سرنخ‌های سایت متصل شده‌اند.',
      en: 'Telefonchi calls and click-to-call requests linked to website leads.',
      ar: 'مكالمات تلفنچي وطلبات الاتصال السريع المرتبطة بعملاء الموقع.',
    },
    components: {
      beforeListTable: ['@/components/TelefonchiSyncButton#TelefonchiSyncButton'],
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
      name: 'provider',
      type: 'select',
      defaultValue: 'telefonchi',
      options: [{ label: 'Telefonchi', value: 'telefonchi' }],
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'callId',
      type: 'text',
      unique: true,
      index: true,
      label: { fa: 'شناسهٔ تماس (cuid)', en: 'Call id (cuid)', ar: 'معرف المكالمة' },
      admin: { readOnly: true },
    },
    {
      name: 'requestId',
      type: 'text',
      index: true,
      label: { fa: 'شناسهٔ درخواست تماس سریع', en: 'Click-to-call request id', ar: 'معرف طلب الاتصال' },
      admin: { readOnly: true },
    },
    {
      name: 'direction',
      type: 'select',
      options: [
        { label: { fa: 'ورودی', en: 'Incoming', ar: 'واردة' }, value: 'incoming' },
        { label: { fa: 'خروجی', en: 'Outgoing', ar: 'صادرة' }, value: 'outgoing' },
        { label: { fa: 'داخلی', en: 'Internal', ar: 'داخلية' }, value: 'local' },
      ],
      label: { fa: 'جهت تماس', en: 'Direction', ar: 'اتجاه المكالمة' },
      admin: { position: 'sidebar' },
    },
    {
      name: 'status',
      type: 'text',
      label: { fa: 'وضعیت', en: 'Status', ar: 'الحالة' },
      admin: { position: 'sidebar' },
    },
    {
      name: 'sourceNumber',
      type: 'text',
      label: { fa: 'شمارهٔ تماس‌گیرنده', en: 'Source number', ar: 'رقم المتصل' },
    },
    {
      name: 'destNumber',
      type: 'text',
      label: { fa: 'شمارهٔ مقصد', en: 'Destination number', ar: 'رقم الوجهة' },
    },
    {
      name: 'extension',
      type: 'text',
      label: { fa: 'داخلی', en: 'Extension', ar: 'التحويلة' },
    },
    {
      name: 'trunk',
      type: 'text',
      label: { fa: 'خط', en: 'Trunk', ar: 'الخط' },
    },
    {
      name: 'serviceId',
      type: 'text',
      label: { fa: 'شناسهٔ سرویس', en: 'Service id', ar: 'معرف الخدمة' },
      admin: { readOnly: true },
    },
    {
      name: 'waitSeconds',
      type: 'number',
      label: { fa: 'زمان انتظار (ثانیه)', en: 'Wait seconds', ar: 'ثواني الانتظار' },
    },
    {
      name: 'talkSeconds',
      type: 'number',
      label: { fa: 'زمان مکالمه (ثانیه)', en: 'Talk seconds', ar: 'ثواني المحادثة' },
    },
    jalaliDateField({
      name: 'startedAt',
      type: 'date',
      label: { fa: 'شروع تماس', en: 'Started at', ar: 'بداية المكالمة' },
      admin: { date: { pickerAppearance: 'dayAndTime' } },
    }),
    jalaliDateField({
      name: 'endedAt',
      type: 'date',
      label: { fa: 'پایان تماس', en: 'Ended at', ar: 'نهاية المكالمة' },
      admin: { date: { pickerAppearance: 'dayAndTime' } },
    }),
    {
      name: 'recordingFileId',
      type: 'text',
      label: { fa: 'شناسهٔ فایل ضبط', en: 'Recording file id', ar: 'معرف ملف التسجيل' },
      admin: { readOnly: true },
    },
    {
      name: 'note',
      type: 'textarea',
      label: { fa: 'یادداشت تماس', en: 'Call note', ar: 'ملاحظة المكالمة' },
      admin: { readOnly: true },
    },
    {
      name: 'lead',
      type: 'relationship',
      relationTo: 'leads',
      label: { fa: 'سرنخ مرتبط', en: 'Linked lead', ar: 'العميل المرتبط' },
      admin: { position: 'sidebar' },
    },
    {
      name: 'raw',
      type: 'json',
      label: { fa: 'دادهٔ خام', en: 'Raw payload', ar: 'البيانات الخام' },
      admin: { readOnly: true },
    },
  ],
  timestamps: true,
}

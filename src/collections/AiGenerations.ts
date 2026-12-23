import type { CollectionConfig } from 'payload'

import { authenticated } from '@/access/authenticated'
import { aiGroup } from './adminGroups'
import { AI_TARGETS } from '@/lib/ai/targets'
import { jalaliDateField } from '@/fields/jalaliDateField'

const targetOptions = Object.values(AI_TARGETS).map((target) => ({
  label: target.label,
  value: target.key,
}))

/**
 * Review queue for AI-generated section copy. A generation never reaches the
 * live site until an administrator applies or schedules it.
 */
export const AiGenerations: CollectionConfig = {
  slug: 'ai-generations',
  labels: {
    singular: { fa: 'پیش‌نویس هوش مصنوعی', en: 'AI generation', ar: 'توليد بالذكاء الاصطناعي' },
    plural: { fa: 'پیش‌نویس‌های هوش مصنوعی', en: 'AI generations', ar: 'توليدات الذكاء الاصطناعي' },
  },
  admin: {
    group: aiGroup,
    useAsTitle: 'targetLabel',
    defaultColumns: ['target', 'targetLabel', 'status', 'scheduledAt', 'appliedAt'],
    description: {
      fa: 'محتوای تولیدشده با هوش مصنوعی که منتظر بازبینی و زمان‌بندی انتشار توسط ادمین است. هیچ موردی بدون تأیید ادمین منتشر نمی‌شود.',
      en: 'AI-generated content awaiting admin review and publishing schedule. Nothing is published without admin approval.',
      ar: 'محتوى منشأ بالذكاء الاصطناعي بانتظار مراجعة المدير وجدولة النشر. لا يُنشر شيء دون موافقة المدير.',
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
      name: 'target',
      type: 'select',
      required: true,
      options: targetOptions,
      label: { fa: 'بخش', en: 'Section', ar: 'القسم' },
    },
    {
      name: 'targetId',
      type: 'text',
      label: { fa: 'شناسه سند', en: 'Document id', ar: 'معرف المستند' },
      admin: { readOnly: true },
    },
    {
      name: 'targetLabel',
      type: 'text',
      label: { fa: 'عنوان سند', en: 'Document label', ar: 'عنوان المستند' },
      admin: { readOnly: true },
    },
    {
      name: 'locale',
      type: 'select',
      required: true,
      defaultValue: 'fa',
      options: [
        { label: 'فارسی', value: 'fa' },
        { label: 'English', value: 'en' },
        { label: 'العربية', value: 'ar' },
      ],
      label: { fa: 'زبان', en: 'Language', ar: 'اللغة' },
      admin: { readOnly: true },
    },
    {
      name: 'instructions',
      type: 'textarea',
      label: { fa: 'دستور ادمین', en: 'Admin instructions', ar: 'تعليمات المدير' },
      admin: { readOnly: true },
    },
    {
      name: 'generated',
      type: 'json',
      label: { fa: 'محتوای تولیدشده', en: 'Generated content', ar: 'المحتوى المولد' },
      admin: {
        readOnly: true,
        description: {
          fa: 'فقط فیلدهای مجاز هر بخش اعمال می‌شوند؛ اسلاگ، رسانه، قیمت و ساختار تغییر نمی‌کند.',
          en: 'Only whitelisted text fields are applied; slugs, media, prices and structure are never touched.',
          ar: 'تُطبّق الحقول النصية المسموح بها فقط؛ لا تُغيّر الروابط أو الوسائط أو الأسعار أو البنية.',
        },
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      index: true,
      options: [
        { label: { fa: 'در انتظار بازبینی', en: 'Pending review', ar: 'بانتظار المراجعة' }, value: 'pending' },
        { label: { fa: 'زمان‌بندی شده', en: 'Scheduled', ar: 'مجدول' }, value: 'scheduled' },
        { label: { fa: 'اعمال شده', en: 'Applied', ar: 'تم التطبيق' }, value: 'applied' },
        { label: { fa: 'رد شده', en: 'Discarded', ar: 'مرفوض' }, value: 'discarded' },
        { label: { fa: 'ناموفق', en: 'Failed', ar: 'فشل' }, value: 'failed' },
      ],
      label: { fa: 'وضعیت', en: 'Status', ar: 'الحالة' },
    },
    jalaliDateField({
      name: 'scheduledAt',
      type: 'date',
      label: { fa: 'زمان انتشار', en: 'Publish at', ar: 'وقت النشر' },
      admin: { date: { pickerAppearance: 'dayAndTime' }, description: {
        fa: 'در این زمان محتوا به‌صورت خودکار اعمال و منتشر می‌شود.',
        en: 'At this time the content is applied and published automatically.',
        ar: 'في هذا الوقت يُطبّق المحتوى ويُنشر تلقائياً.',
      } },
    }),
    jalaliDateField({
      name: 'appliedAt',
      type: 'date',
      label: { fa: 'زمان اعمال', en: 'Applied at', ar: 'وقت التطبيق' },
      admin: { readOnly: true },
    }),
    {
      name: 'model',
      type: 'text',
      label: { fa: 'مدل', en: 'Model', ar: 'النموذج' },
      admin: { readOnly: true },
    },
    {
      name: 'error',
      type: 'textarea',
      label: { fa: 'خطا', en: 'Error', ar: 'خطأ' },
      admin: { readOnly: true },
    },
  ],
  timestamps: true,
}

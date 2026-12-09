import type { CollectionConfig } from 'payload'

import { authenticated } from '../access/authenticated'
import { salesGroup } from './adminGroups'

export const ChatConversations: CollectionConfig = {
  slug: 'chat-conversations',
  labels: {
    singular: { fa: 'گفتگوی مشاور', en: 'Advisor conversation', ar: 'محادثة المستشار' },
    plural: { fa: 'گفتگوهای مشاور', en: 'Advisor conversations', ar: 'محادثات المستشار' },
  },
  admin: {
    useAsTitle: 'sessionId',
    defaultColumns: ['sessionId', 'locale', 'humanEscalation', 'updatedAt'],
    group: salesGroup,
    description: {
      fa: 'گفتگوهای ثبت‌شده از دستیار هوشمند؛ فقط برای بررسی تیم فروش و پشتیبانی. این گفتگوها در سایت نمایش داده نمی‌شوند.',
      en: 'Conversations recorded by the smart assistant. For the sales and support team only; never shown publicly.',
      ar: 'محادثات سجّلها المستشار الذكي. لفريق المبيعات والدعم فقط؛ لا تظهر علناً.',
    },
  },
  access: {
    // The chat API writes these with the local API (overrideAccess: true),
    // so the public create endpoint stays locked down; only admins can browse them.
    create: authenticated,
    read: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    {
      name: 'sessionId',
      type: 'text',
      required: true,
      unique: true,
      label: { fa: 'شناسه گفتگو', en: 'Conversation ID', ar: 'معرف المحادثة' },
      admin: {
        description: {
          fa: 'شناسه فنی گفتگو که به‌صورت خودکار ساخته می‌شود.',
          en: 'Technical conversation identifier created automatically.',
          ar: 'معرف فني للمحادثة يُنشأ تلقائياً.',
        },
      },
    },
    {
      name: 'locale',
      type: 'select',
      options: [
        { label: 'فارسی', value: 'fa' },
        { label: 'English', value: 'en' },
        { label: 'العربية', value: 'ar' },
      ],
      defaultValue: 'fa',
      label: { fa: 'زبان گفتگو', en: 'Conversation language', ar: 'لغة المحادثة' },
    },
    {
      name: 'messages',
      type: 'array',
      label: { fa: 'پیام‌های گفتگو', en: 'Conversation messages', ar: 'رسائل المحادثة' },
      labels: {
        singular: { fa: 'پیام', en: 'Message', ar: 'رسالة' },
        plural: { fa: 'پیام‌ها', en: 'Messages', ar: 'الرسائل' },
      },
      admin: {
        initCollapsed: true,
        description: {
          fa: 'پیام‌های ردوبدل‌شده بین کاربر و دستیار. برای خواندن، هر پیام را باز کنید.',
          en: 'Messages exchanged between the visitor and the assistant. Expand a message to read it.',
          ar: 'الرسائل المتبادلة بين الزائر والمستشار. وسّع الرسالة لقراءتها.',
        },
      },
      fields: [
        {
          name: 'role',
          type: 'select',
          required: true,
          label: { fa: 'فرستنده', en: 'Sender', ar: 'المرسل' },
          options: [
            { label: { fa: 'کاربر', en: 'User', ar: 'المستخدم' }, value: 'user' },
            { label: { fa: 'دستیار', en: 'Assistant', ar: 'المستشار' }, value: 'assistant' },
          ],
        },
        {
          name: 'content',
          type: 'textarea',
          required: true,
          label: { fa: 'متن پیام', en: 'Message text', ar: 'نص الرسالة' },
        },
      ],
    },
    {
      type: 'collapsible',
      label: { fa: 'اطلاعات استخراج‌شده (پیشرفته)', en: 'Extracted data (advanced)', ar: 'البيانات المستخرجة (متقدم)' },
      admin: {
        initCollapsed: true,
        description: {
          fa: 'خروجی خودکار دستیار برای تیم فنی. این بخش در سایت نمایش داده نمی‌شود.',
          en: 'Automatic assistant output for the technical team. Never shown publicly.',
          ar: 'مخرجات المستشار التلقائية للفريق الفني. لا تظهر علناً.',
        },
      },
      fields: [
        {
          name: 'advisorProfile',
          type: 'json',
          label: { fa: 'پروفایل ساختاریافته مشاور', en: 'Structured advisor profile', ar: 'الملف المنظم للمستشار' },
          admin: {
            description: {
              fa: 'زمینه فنی و تجاری استخراج‌شده از گفتگو.',
              en: 'Technical and commercial context extracted from the conversation.',
              ar: 'السياق الفني والتجاري المستخرج من المحادثة.',
            },
          },
        },
        {
          name: 'recommendations',
          type: 'json',
          label: { fa: 'کاندیداهای SKU (پیش‌بررسی)', en: 'Pre-screen SKU candidates', ar: 'مرشحو SKU (فحص أولي)' },
          admin: {
            description: {
              fa: 'فقط پیش‌بررسی فنی؛ تأیید نهایی باید توسط مهندس TBM انجام شود.',
              en: 'Preliminary technical pre-screen only; final approval requires a TBM engineer.',
              ar: 'فحص فني أولي فقط؛ الموافقة النهائية تتطلب مهندس TBM.',
            },
          },
        },
      ],
    },
    {
      name: 'leadId',
      type: 'text',
      label: { fa: 'شناسه سرنخ ساخته‌شده', en: 'Created lead ID', ar: 'معرف العميل المحتمل' },
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'aiSummary',
      type: 'textarea',
      label: { fa: 'خلاصه هوش مصنوعی', en: 'AI summary', ar: 'ملخص الذكاء الاصطناعي' },
      admin: {
        position: 'sidebar',
        description: {
          fa: 'به‌صورت خودکار توسط سرویس پردازش پس از هر پاسخ ساخته می‌شود.',
          en: 'Generated in the background after each reply.',
          ar: 'يُنشأ تلقائياً في الخلفية بعد كل رد.',
        },
        readOnly: true,
      },
    },
    {
      name: 'humanEscalation',
      type: 'checkbox',
      defaultValue: false,
      label: { fa: 'نیاز به کارشناس انسانی', en: 'Requires human engineer', ar: 'يتطلب مهندساً بشرياً' },
      admin: { position: 'sidebar' },
    },
    {
      name: 'escalationReason',
      type: 'textarea',
      label: { fa: 'دلیل ارجاع به کارشناس', en: 'Engineer escalation reason', ar: 'سبب الإحالة للمهندس' },
      admin: { position: 'sidebar' },
    },
  ],
}

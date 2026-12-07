import type { GlobalConfig } from 'payload'

const websiteGroup = {
  fa: 'استودیوی هوشمند محتوا',
  en: 'AI Content Studio',
  ar: 'استوديو المحتوى الذكي',
}

/**
 * Shared editorial guardrails for every AI content plan.
 *
 * The AI may only repeat company/product facts that are supplied here or in a
 * plan's own reference notes. Keeping the approved facts in one place lets the
 * administrator schedule content without re-entering the same facts per plan.
 */
export const ContentAISettings: GlobalConfig = {
  slug: 'content-ai-settings',
  label: {
    fa: 'تنظیمات هوش مصنوعی محتوا',
    en: 'AI content settings',
    ar: 'إعدادات محتوى الذكاء الاصطناعي',
  },
  admin: {
    group: websiteGroup,
    description:
      'Approved facts and global guardrails used by every AI content plan. Do not store credentials or private customer data here.',
  },
  access: {
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'enabled',
      type: 'checkbox',
      defaultValue: true,
      label: {
        fa: 'فعال بودن تولید محتوای هوش مصنوعی',
        en: 'Enable AI content generation',
        ar: 'تفعيل إنشاء المحتوى بالذكاء الاصطناعي',
      },
      admin: {
        description:
          'Emergency pause switch. When disabled, scheduled runs are not queued and manual runs stop before calling the AI provider.',
      },
    },
    {
      name: 'approvedFacts',
      type: 'textarea',
      label: {
        fa: 'حقایق تأییدشده شرکت و محصولات',
        en: 'Approved company and product facts',
        ar: 'حقائق الشركة والمنتجات المعتمدة',
      },
      admin: {
        description:
          'Facts the AI is allowed to repeat, for example official product families, capacities, offices and approved claims. One fact per line.',
        rows: 12,
      },
    },
    {
      name: 'defaultReferenceNotes',
      type: 'textarea',
      label: {
        fa: 'یادداشت مرجع پیش‌فرض همه برنامه‌ها',
        en: 'Default reference notes for every plan',
        ar: 'ملاحظات مرجعية افتراضية لكل خطة',
      },
      admin: {
        description:
          'Editorial boundaries, tone guidance and standing source notes. Plan-level reference notes are appended to this text.',
        rows: 8,
      },
    },
    {
      name: 'alertWebhookUrl',
      type: 'text',
      label: {
        fa: 'وبهوک اطلاع‌رسانی خطا',
        en: 'Failure alert webhook URL',
        ar: 'رابط تنبيه الأخطاء',
      },
      admin: {
        description:
          'Optional HTTPS webhook that receives a JSON alert when a scheduled AI content run fails. Leave empty to disable alerts.',
      },
      validate: (value: unknown) => {
        if (value === undefined || value === null || value === '') return true
        if (typeof value !== 'string') return 'Enter a valid HTTPS URL.'
        try {
          const parsed = new URL(value)
          return parsed.protocol === 'https:' ? true : 'The alert webhook must use HTTPS.'
        } catch {
          return 'Enter a valid HTTPS URL.'
        }
      },
    },
  ],
}

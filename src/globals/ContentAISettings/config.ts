import type { GlobalConfig } from 'payload'
import { aiGroup } from '@/collections/adminGroups'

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
    group: aiGroup,
    description: {
      fa: 'حقایق تأییدشده و قواعد کلی که همه برنامه‌های تولید محتوا از آن استفاده می‌کنند. رمز عبور یا اطلاعات خصوصی مشتری را اینجا ذخیره نکنید.',
      en: 'Approved facts and global guardrails used by every AI content plan. Do not store credentials or private customer data.',
      ar: 'الحقائق المعتمدة والضوابط العامة لكل خطط المحتوى. لا تخزّن بيانات اعتماد أو بيانات عملاء خاصة.',
    },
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
        description: {
          fa: 'کلید توقف اضطراری. با خاموش‌شدن، برنامه‌های زمان‌بندی‌شده اجرا نمی‌شوند و اجرای دستی قبل از تماس با سرویس هوش مصنوعی متوقف می‌شود.',
          en: 'Emergency pause switch. When disabled, scheduled runs are not queued and manual runs stop before calling the AI provider.',
          ar: 'مفتاح إيقاف طارئ. عند الإيقاف لا تُجدول العمليات ويتوقف التشغيل اليدوي قبل الاتصال بمزود الذكاء الاصطناعي.',
        },
      },
    },
    {
      name: 'aiProvider',
      type: 'select',
      defaultValue: 'auto',
      options: [
        {
          label: { fa: 'خودکار (اولویت Claude در صورت فعال بودن)', en: 'Auto (Claude first when configured)', ar: 'تلقائي (Claude أولاً عند التهيئة)' },
          value: 'auto',
        },
        {
          label: { fa: 'Claude (Anthropic)', en: 'Claude (Anthropic)', ar: 'Claude (Anthropic)' },
          value: 'anthropic',
        },
        {
          label: { fa: 'ChatGPT (OpenAI)', en: 'ChatGPT (OpenAI)', ar: 'ChatGPT (OpenAI)' },
          value: 'openai',
        },
      ],
      label: {
        fa: 'سرویس هوش مصنوعی فعال',
        en: 'Active AI provider',
        ar: 'مزود الذكاء الاصطناعي النشط',
      },
      admin: {
        description: {
          fa: 'انتخاب کنید تولید محتوا، چت پشتیبانی و تحلیل تصویر با Claude (Anthropic) انجام شود یا ChatGPT (OpenAI). کلید هر دو سرویس را می‌توانید هم‌زمان در تنظیمات محیطی نگه دارید؛ اگر کلید سرویس انتخابی تنظیم نشده باشد، به سرویس دیگرِ فعال برمی‌گردد. متغیر محیطی AI_PROVIDER مقدار پیش‌فرض است.',
          en: 'Choose whether chat, content generation and image analysis use Claude (Anthropic) or ChatGPT (OpenAI). Both keys may stay configured; if the selected provider key is missing, the app falls back to the other configured provider. The AI_PROVIDER environment variable sets the default.',
          ar: 'اختروا ما إذا كانت المحادثة وتوليد المحتوى وتحليل الصور تستخدم Claude (Anthropic) أو ChatGPT (OpenAI). يمكن إبقاء المفتاحين مهيأين؛ وإذا غاب مفتاح المزود المختار يعود التطبيق إلى المزود الآخر المهيأ. المتغير AI_PROVIDER يحدد الافتراضي.',
        },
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
        description: {
          fa: 'حقایقی که هوش مصنوعی مجاز است تکرار کند؛ مثل خانواده‌های رسمی محصول، ظرفیت‌ها، دفاتر و ادعاهای تأییدشده. هر حقیقت در یک خط.',
          en: 'Facts the AI is allowed to repeat, for example official product families, capacities, offices and approved claims. One fact per line.',
          ar: 'حقائق يمكن للذكاء الاصطناعي تكرارها، مثل عائلات المنتجات وال capacities والمكاتب والادعاءات المعتمدة. حقيقة واحدة في كل سطر.',
        },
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
        description: {
          fa: 'محدودیت‌های تحریریه، لحن و منابع ثابت. یادداشت‌های هر برنامه به انتهای این متن اضافه می‌شوند.',
          en: 'Editorial boundaries, tone guidance and standing source notes. Plan-level notes are appended to this text.',
          ar: 'حدود التحرير واللغة والملاحظات الثابتة. تُضاف ملاحظات الخطة إلى نهاية هذا النص.',
        },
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
        description: {
          fa: 'آدرس HTTPS اختیاری که هنگام شکست اجرای زمان‌بندی‌شده، هشدار JSON دریافت می‌کند. برای غیرفعال‌کردن خالی بگذارید.',
          en: 'Optional HTTPS webhook that receives a JSON alert when a scheduled AI content run fails. Leave empty to disable alerts.',
          ar: 'رابط HTTPS اختياري يتلقى تنبيهاً JSON عند فشل عملية مجدولة. اتركه فارغاً لتعطيل التنبيهات.',
        },
      },
      validate: (value: unknown) => {
        if (value === undefined || value === null || value === '') return true
        if (typeof value !== 'string') return 'یک آدرس HTTPS معتبر وارد کنید.'
        try {
          const parsed = new URL(value)
          return parsed.protocol === 'https:' ? true : 'آدرس وبهوک باید HTTPS باشد.'
        } catch {
          return 'یک آدرس HTTPS معتبر وارد کنید.'
        }
      },
    },
  ],
}

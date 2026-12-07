import type { CollectionConfig, PayloadRequest } from 'payload'
import { authenticated } from '@/access/authenticated'
import { calculateNextContentRun } from '@/lib/content-automation/schedule'

const websiteGroup = {
  fa: 'استودیوی هوشمند محتوا',
  en: 'AI Content Studio',
  ar: 'استوديو المحتوى الذكي',
}

type PlanDocument = {
  id: number
  title: string
  topic: string
  enabled?: boolean | null
  editorialBrief: string
  referenceNotes?: string | null
  contentType?: 'article' | 'article_with_slides' | 'slides_only' | null
  localeMode?: 'fa' | 'fa-en-ar' | null
  generateCoverImage?: boolean | null
  publishMode?: 'review' | 'auto' | null
  autoPublish?: boolean | null
  frequency?: 'daily' | 'weekdays' | 'weekly' | 'monthly' | null
  runTime?: string | null
  timeZone?: string | null
  daysOfWeek?: string[] | null
  dayOfMonth?: number | null
  nextRunAt?: string | null
  lastRunAt?: string | null
  lastRunStatus?: string | null
  runsCount?: number | null
  generateNow?: boolean | null
  category?: number | { id: number } | null
}

async function queuePlanRun(
  req: PayloadRequest,
  plan: PlanDocument,
  trigger: 'manual' | 'scheduled',
  scheduledFor = new Date(),
) {
  const dedupeKey = trigger === 'scheduled'
    ? 'plan-' + plan.id + '-' + scheduledFor.toISOString()
    : 'manual-' + plan.id + '-' + Date.now()

  const existing = await req.payload.find({
    collection: 'content-automation-runs',
    where: { dedupeKey: { equals: dedupeKey } },
    limit: 1,
    overrideAccess: true,
    req,
  })
  if (existing.docs[0]) return existing.docs[0]

  const run = await req.payload.create({
    collection: 'content-automation-runs',
    overrideAccess: true,
    req,
    data: {
      title: plan.topic || plan.title,
      plan: plan.id,
      topic: plan.topic,
      contentType: plan.contentType || 'article_with_slides',
      status: 'queued',
      dedupeKey,
      trigger,
      scheduledFor: scheduledFor.toISOString(),
      createdBy: req.user?.id,
    },
  })

  try {
    await req.payload.jobs.queue({
      task: 'generateContentRun',
      input: { runId: String(run.id) },
      queue: 'content-automation',
    })
  } catch (error) {
    await req.payload.update({
      collection: 'content-automation-runs',
      id: run.id,
      overrideAccess: true,
      req,
      data: {
        status: 'failed',
        errorMessage: error instanceof Error ? error.message.slice(0, 4000) : 'Could not enqueue the generation task.',
      },
    })
    throw error
  }

  return run
}

export const ContentAutomationPlans: CollectionConfig = {
  slug: 'content-automation-plans',
  labels: {
    singular: { fa: 'برنامه تولید محتوا', en: 'Content automation plan', ar: 'خطة أتمتة المحتوى' },
    plural: { fa: 'برنامه‌های تولید محتوا', en: 'Content automation plans', ar: 'خطط أتمتة المحتوى' },
  },
  admin: {
    useAsTitle: 'title',
    group: websiteGroup,
    defaultColumns: ['title', 'enabled', 'frequency', 'runTime', 'nextRunAt', 'lastRunStatus'],
    description: 'Define recurring AI content production. Generated content is sent to review by default.',
  },
  access: {
    create: authenticated,
    read: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: { fa: 'نام برنامه', en: 'Plan name', ar: 'اسم الخطة' },
    },
    {
      name: 'enabled',
      type: 'checkbox',
      defaultValue: false,
      label: { fa: 'فعال‌سازی زمان‌بندی', en: 'Enable schedule', ar: 'تفعيل الجدولة' },
      admin: { position: 'sidebar' },
    },
    {
      name: 'topic',
      type: 'text',
      required: true,
      label: { fa: 'موضوع یا حوزه محتوایی', en: 'Topic or content theme', ar: 'الموضوع أو مجال المحتوى' },
      admin: { description: 'A recurring editorial theme, not a fixed article title.' },
    },
    {
      name: 'editorialBrief',
      type: 'textarea',
      required: true,
      label: { fa: 'دستورالعمل و هدف محتوا', en: 'Editorial brief and goal', ar: 'الموجز التحريري والهدف' },
      admin: {
        description: 'Explain the audience, intent, tone, desired outcome and any strict content boundaries.',
      },
    },
    {
      name: 'referenceNotes',
      type: 'textarea',
      label: { fa: 'اطلاعات مرجع تأییدشده', en: 'Approved reference notes', ar: 'ملاحظات مرجعية معتمدة' },
      admin: {
        description: 'Approved facts and source material the AI may rely on. Do not paste credentials or private customer data.',
      },
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      label: { fa: 'دسته مقاله', en: 'Article category', ar: 'فئة المقال' },
    },
    {
      name: 'contentType',
      type: 'select',
      defaultValue: 'article_with_slides',
      required: true,
      label: { fa: 'نوع خروجی', en: 'Content output', ar: 'نوع المحتوى' },
      options: [
        { label: 'مقاله', value: 'article' },
        { label: 'مقاله + اسلاید', value: 'article_with_slides' },
        { label: 'فقط ارائه اسلایدی', value: 'slides_only' },
      ],
    },
    {
      name: 'localeMode',
      type: 'select',
      defaultValue: 'fa-en-ar',
      required: true,
      label: { fa: 'زبان‌های تولید', en: 'Languages to generate', ar: 'لغات الإنتاج' },
      options: [
        { label: 'فارسی، انگلیسی و عربی', value: 'fa-en-ar' },
        { label: 'فقط فارسی', value: 'fa' },
      ],
    },
    {
      name: 'generateCoverImage',
      type: 'checkbox',
      defaultValue: true,
      label: { fa: 'تولید تصویر شاخص با هوش مصنوعی', en: 'Generate AI cover image', ar: 'إنشاء صورة غلاف بالذكاء الاصطناعي' },
    },
    {
      name: 'publishMode',
      type: 'select',
      defaultValue: 'review',
      required: true,
      label: { fa: 'حالت انتشار', en: 'Publishing mode', ar: 'وضع النشر' },
      options: [
        {
          label: { fa: 'بازبینی قبل از انتشار', en: 'Review before publishing', ar: 'المراجعة قبل النشر' },
          value: 'review',
        },
        {
          label: { fa: 'انتشار خودکار با گاردریل', en: 'Automatic publishing with guardrails', ar: 'النشر التلقائي مع ضوابط' },
          value: 'auto',
        },
      ],
      admin: {
        position: 'sidebar',
        description:
          'Automatic mode publishes only when generation, approved company facts, and the requested cover image all succeed. Otherwise the run waits for review.',
      },
    },
    {
      // Legacy flag retained for plans created before publishMode existed.
      // The generator still honors it when publishMode is not set.
      name: 'autoPublish',
      type: 'checkbox',
      defaultValue: false,
      admin: { hidden: true },
    },
    {
      type: 'collapsible',
      label: { fa: 'زمان‌بندی تولید', en: 'Production schedule', ar: 'جدول الإنتاج' },
      fields: [
        {
          name: 'frequency',
          type: 'select',
          defaultValue: 'daily',
          required: true,
          label: { fa: 'تکرار', en: 'Frequency', ar: 'التكرار' },
          options: [
            { label: 'هر روز', value: 'daily' },
            { label: 'روزهای کاری (دوشنبه تا جمعه)', value: 'weekdays' },
            { label: 'روزهای انتخابی هفته', value: 'weekly' },
            { label: 'ماهانه', value: 'monthly' },
          ],
        },
        {
          name: 'runTime',
          type: 'text',
          defaultValue: '09:00',
          required: true,
          label: { fa: 'ساعت اجرا (HH:mm)', en: 'Run time (HH:mm)', ar: 'وقت التنفيذ (HH:mm)' },
          validate: (value: unknown) =>
            typeof value === 'string' && /^([01]\d|2[0-3]):([0-5]\d)$/.test(value)
              ? true
              : 'Use 24-hour HH:mm time, for example 09:30.',
        },
        {
          name: 'timeZone',
          type: 'text',
          defaultValue: 'Asia/Tehran',
          required: true,
          label: { fa: 'منطقه زمانی', en: 'IANA time zone', ar: 'المنطقة الزمنية' },
          admin: { description: 'Examples: Asia/Tehran, Asia/Baku, Europe/London.' },
          validate: (value: unknown) => {
            if (typeof value !== 'string' || !value.trim()) return 'A time zone is required.'
            try {
              new Intl.DateTimeFormat('en-US', { timeZone: value }).format(new Date())
              return true
            } catch {
              return 'Use a valid IANA time zone, such as Asia/Tehran.'
            }
          },
        },
        {
          name: 'daysOfWeek',
          type: 'select',
          hasMany: true,
          label: { fa: 'روزهای هفته برای برنامه هفتگی', en: 'Days for weekly schedule', ar: 'أيام الجدول الأسبوعي' },
          options: [
            { label: 'یکشنبه', value: '0' },
            { label: 'دوشنبه', value: '1' },
            { label: 'سه‌شنبه', value: '2' },
            { label: 'چهارشنبه', value: '3' },
            { label: 'پنجشنبه', value: '4' },
            { label: 'جمعه', value: '5' },
            { label: 'شنبه', value: '6' },
          ],
          admin: { condition: (_, siblingData) => siblingData?.frequency === 'weekly' },
        },
        {
          name: 'dayOfMonth',
          type: 'number',
          min: 1,
          max: 31,
          defaultValue: 1,
          label: { fa: 'روز ماه', en: 'Day of month', ar: 'يوم الشهر' },
          admin: { condition: (_, siblingData) => siblingData?.frequency === 'monthly' },
        },
      ],
    },
    {
      type: 'collapsible',
      label: { fa: 'وضعیت اجرا', en: 'Execution status', ar: 'حالة التنفيذ' },
      fields: [
        {
          name: 'nextRunAt',
          type: 'date',
          label: { fa: 'اجرای بعدی', en: 'Next run', ar: 'التنفيذ التالي' },
          admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
        },
        {
          name: 'lastRunAt',
          type: 'date',
          label: { fa: 'آخرین اجرا', en: 'Last run', ar: 'آخر تنفيذ' },
          admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
        },
        {
          name: 'lastRunStatus',
          type: 'text',
          label: { fa: 'وضعیت آخرین اجرا', en: 'Last run status', ar: 'حالة آخر تنفيذ' },
          admin: { readOnly: true },
        },
        {
          name: 'runsCount',
          type: 'number',
          defaultValue: 0,
          label: { fa: 'تعداد اجراها', en: 'Runs count', ar: 'عدد مرات التنفيذ' },
          admin: { readOnly: true },
        },
        {
          name: 'generateNow',
          type: 'checkbox',
          defaultValue: false,
          label: { fa: 'تولید فوری', en: 'Generate now', ar: 'إنشاء الآن' },
          admin: { description: 'Check this box and save to queue one run immediately.' },
        },
      ],
    },
  ],
  hooks: {
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        const current = doc as unknown as PlanDocument
        const previous = previousDoc as unknown as PlanDocument | undefined
        const scheduleFields = ['enabled', 'frequency', 'runTime', 'timeZone', 'daysOfWeek', 'dayOfMonth'] as const
        const scheduleChanged =
          operation === 'create' ||
          scheduleFields.some((field) => JSON.stringify(current[field]) !== JSON.stringify(previous?.[field]))

        if (scheduleChanged) {
          const nextRunAt = current.enabled
            ? calculateNextContentRun(current, new Date()).toISOString()
            : null
          await req.payload.update({
            collection: 'content-automation-plans',
            id: current.id,
            data: { nextRunAt },
            overrideAccess: true,
            req,
          })
        }

        if (current.generateNow && !previous?.generateNow) {
          try {
            const run = await queuePlanRun(req, current, 'manual')
            await req.payload.update({
              collection: 'content-automation-plans',
              id: current.id,
              data: {
                generateNow: false,
                lastRunAt: new Date().toISOString(),
                lastRunStatus: 'queued / manual',
                runsCount: Number(current.runsCount || 0) + 1,
              },
              overrideAccess: true,
              req,
            })
            req.payload.logger.info({ planId: current.id, runId: run.id, msg: 'Manual content automation run queued.' })
          } catch (error) {
            await req.payload.update({
              collection: 'content-automation-plans',
              id: current.id,
              data: { generateNow: false, lastRunStatus: 'queue failed' },
              overrideAccess: true,
              req,
            })
            throw error
          }
        }
      },
    ],
  },
  timestamps: true,
}

import type { CollectionConfig, PayloadRequest } from 'payload'
import { authenticated } from '@/access/authenticated'
import { aiGroup } from './adminGroups'
import { calculateNextContentRun } from '@/lib/content-automation/schedule'
import { jalaliDateField } from '@/fields/jalaliDateField'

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
    group: aiGroup,
    defaultColumns: ['title', 'enabled', 'frequency', 'runTime', 'nextRunAt', 'lastRunStatus'],
    listSearchableFields: ['title', 'topic'],
    description: {
      fa: 'برنامه‌های تکرارشونده تولید محتوا با هوش مصنوعی. به‌صورت پیش‌فرض هر خروجی برای بازبینی مدیر ارسال می‌شود و خودکار منتشر نمی‌شود.',
      en: 'Recurring AI content production plans. By default every output is sent for admin review instead of being published automatically.',
      ar: 'خطط إنتاج محتوى متكررة بالذكاء الاصطناعي. تُرسل كل مخرجات للمراجعة افتراضياً ولا تُنشر تلقائياً.',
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
      admin: {
        position: 'sidebar',
        description: {
          fa: 'اگر خاموش باشد، برنامه در زمان‌بندی اجرا نمی‌شود؛ اجرای دستی همچنان ممکن است.',
          en: 'When off, the schedule does not run; manual runs are still possible.',
          ar: 'عند الإيقاف لا تعمل الجدولة؛ يبقى التشغيل اليدوي ممكناً.',
        },
      },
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
        description: {
          fa: 'حالت خودکار فقط وقتی منتشر می‌کند که تولید، حقایق تأییدشده و تصویر شاخص همه موفق باشند؛ در غیر این صورت برای بازبینی می‌ماند.',
          en: 'Automatic mode publishes only when generation, approved facts and the cover image all succeed. Otherwise the run waits for review.',
          ar: 'ينشر الوضع التلقائي فقط عند نجاح الإنتاج والحقائق المعتمدة وصورة الغلاف؛ وإلا يبقى للمراجعة.',
        },
      },
    },
    {
      name: 'autoPublish',
      type: 'checkbox',
      defaultValue: false,
      admin: { hidden: true },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: { fa: 'محتوای برنامه', en: 'Content plan', ar: 'خطة المحتوى' },
          fields: [
            {
              name: 'topic',
              type: 'text',
              required: true,
              label: { fa: 'موضوع یا حوزه محتوایی', en: 'Topic or content theme', ar: 'الموضوع أو مجال المحتوى' },
              admin: {
                description: {
                  fa: 'یک موضوع تحریریه تکرارشونده، نه عنوان ثابت مقاله. مثال: راهنمای انتخاب استابلایزر صنعتی',
                  en: 'A recurring editorial theme, not a fixed article title.',
                  ar: 'موضوع تحريري متكرر وليس عنوان مقال ثابت.',
                },
              },
            },
            {
              name: 'editorialBrief',
              type: 'textarea',
              required: true,
              label: { fa: 'دستورالعمل و هدف محتوا', en: 'Editorial brief and goal', ar: 'الموجز التحريري والهدف' },
              admin: {
                description: {
                  fa: 'مخاطب، هدف، لحن، نتیجه مورد انتظار و محدودیت‌های محتوایی را روشن بنویسید.',
                  en: 'Explain the audience, intent, tone, desired outcome and any strict content boundaries.',
                  ar: 'وضّح الجمهور والهدف واللغة والناتج المطلوب وحدود المحتوى.',
                },
              },
            },
            {
              name: 'referenceNotes',
              type: 'textarea',
              label: { fa: 'اطلاعات مرجع تأییدشده', en: 'Approved reference notes', ar: 'ملاحظات مرجعية معتمدة' },
              admin: {
                description: {
                  fa: 'حقایق و منابع تأییدشده‌ای که هوش مصنوعی مجاز است به آن‌ها تکیه کند. رمز عبور یا اطلاعات خصوصی مشتری وارد نکنید.',
                  en: 'Approved facts and sources the AI may rely on. Do not paste credentials or private customer data.',
                  ar: 'حقائق ومصادر معتمدة يمكن للذكاء الاصطناعي الاعتماد عليها. لا تُلصق بيانات اعتماد أو بيانات عملاء خاصة.',
                },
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
                { label: { fa: 'مقاله', en: 'Article', ar: 'مقال' }, value: 'article' },
                { label: { fa: 'مقاله + اسلاید', en: 'Article + slides', ar: 'مقال + شرائح' }, value: 'article_with_slides' },
                { label: { fa: 'فقط ارائه اسلایدی', en: 'Slides only', ar: 'شرائح فقط' }, value: 'slides_only' },
              ],
            },
            {
              name: 'localeMode',
              type: 'select',
              defaultValue: 'fa-en-ar',
              required: true,
              label: { fa: 'زبان‌های تولید', en: 'Languages to generate', ar: 'لغات الإنتاج' },
              options: [
                { label: { fa: 'فارسی، انگلیسی و عربی', en: 'Persian, English and Arabic', ar: 'الفارسية والإنجليزية والعربية' }, value: 'fa-en-ar' },
                { label: { fa: 'فقط فارسی', en: 'Persian only', ar: 'الفارسية فقط' }, value: 'fa' },
              ],
            },
            {
              name: 'generateCoverImage',
              type: 'checkbox',
              defaultValue: true,
              label: { fa: 'تولید تصویر شاخص با هوش مصنوعی', en: 'Generate AI cover image', ar: 'إنشاء صورة غلاف بالذكاء الاصطناعي' },
              admin: {
                description: {
                  fa: 'اگر خاموش باشد، تصویر شاخص باید دستی از بخش رسانه اضافه شود.',
                  en: 'When off, the cover image must be added manually from Media.',
                  ar: 'عند الإيقاف يجب إضافة صورة الغلاف يدوياً من الوسائط.',
                },
              },
            },
          ],
        },
        {
          label: { fa: 'زمان‌بندی', en: 'Schedule', ar: 'الجدولة' },
          fields: [
            {
              name: 'frequency',
              type: 'select',
              defaultValue: 'daily',
              required: true,
              label: { fa: 'تکرار', en: 'Frequency', ar: 'التكرار' },
              options: [
                { label: { fa: 'هر روز', en: 'Every day', ar: 'كل يوم' }, value: 'daily' },
                { label: { fa: 'روزهای کاری (دوشنبه تا جمعه)', en: 'Weekdays (Mon–Fri)', ar: 'أيام العمل (الاثنين–الجمعة)' }, value: 'weekdays' },
                { label: { fa: 'روزهای انتخابی هفته', en: 'Selected weekdays', ar: 'أيام محددة من الأسبوع' }, value: 'weekly' },
                { label: { fa: 'ماهانه', en: 'Monthly', ar: 'شهرياً' }, value: 'monthly' },
              ],
            },
            {
              name: 'runTime',
              type: 'text',
              defaultValue: '09:00',
              required: true,
              label: { fa: 'ساعت اجرا (HH:mm)', en: 'Run time (HH:mm)', ar: 'وقت التنفيذ (HH:mm)' },
              admin: {
                description: {
                  fa: 'ساعت را به‌صورت ۲۴ ساعتی و با فرمت HH:mm وارد کنید؛ مثال: 09:30',
                  en: 'Use 24-hour HH:mm time, for example 09:30.',
                  ar: 'استخدم تنسيق 24 ساعة HH:mm، مثال 09:30.',
                },
              },
              validate: (value: unknown) =>
                typeof value === 'string' && /^([01]\d|2[0-3]):([0-5]\d)$/.test(value)
                  ? true
                  : 'ساعت را در قالب ۲۴ ساعتی HH:mm وارد کنید؛ مثال: 09:30',
            },
            {
              name: 'timeZone',
              type: 'text',
              defaultValue: 'Asia/Tehran',
              required: true,
              label: { fa: 'منطقه زمانی', en: 'IANA time zone', ar: 'المنطقة الزمنية' },
              admin: {
                description: {
                  fa: 'نمونه‌ها: Asia/Tehran، Asia/Baku، Europe/London',
                  en: 'Examples: Asia/Tehran, Asia/Baku, Europe/London.',
                  ar: 'أمثلة: Asia/Tehran، Asia/Baku، Europe/London.',
                },
              },
              validate: (value: unknown) => {
                if (typeof value !== 'string' || !value.trim()) return 'منطقه زمانی الزامی است.'
                try {
                  new Intl.DateTimeFormat('en-US', { timeZone: value }).format(new Date())
                  return true
                } catch {
                  return 'یک منطقه زمانی معتبر وارد کنید؛ مثال: Asia/Tehran'
                }
              },
            },
            {
              name: 'daysOfWeek',
              type: 'select',
              hasMany: true,
              label: { fa: 'روزهای هفته برای برنامه هفتگی', en: 'Days for weekly schedule', ar: 'أيام الجدول الأسبوعي' },
              options: [
                { label: { fa: 'یکشنبه', en: 'Sunday', ar: 'الأحد' }, value: '0' },
                { label: { fa: 'دوشنبه', en: 'Monday', ar: 'الاثنين' }, value: '1' },
                { label: { fa: 'سه‌شنبه', en: 'Tuesday', ar: 'الثلاثاء' }, value: '2' },
                { label: { fa: 'چهارشنبه', en: 'Wednesday', ar: 'الأربعاء' }, value: '3' },
                { label: { fa: 'پنجشنبه', en: 'Thursday', ar: 'الخميس' }, value: '4' },
                { label: { fa: 'جمعه', en: 'Friday', ar: 'الجمعة' }, value: '5' },
                { label: { fa: 'شنبه', en: 'Saturday', ar: 'السبت' }, value: '6' },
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
          label: { fa: 'وضعیت و اجرا', en: 'Status and runs', ar: 'الحالة والتنفيذ' },
          fields: [
            jalaliDateField({
              name: 'nextRunAt',
              type: 'date',
              label: { fa: 'اجرای بعدی', en: 'Next run', ar: 'التنفيذ التالي' },
              admin: {
                readOnly: true,
                date: { pickerAppearance: 'dayAndTime' },
                description: {
                  fa: 'به‌صورت خودکار از روی زمان‌بندی محاسبه می‌شود.',
                  en: 'Calculated automatically from the schedule.',
                  ar: 'يُحسب تلقائياً من الجدولة.',
                },
              },
            }),
            jalaliDateField({
              name: 'lastRunAt',
              type: 'date',
              label: { fa: 'آخرین اجرا', en: 'Last run', ar: 'آخر تنفيذ' },
              admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
            }),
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
              admin: {
                description: {
                  fa: 'تیک را بزنید و ذخیره کنید تا یک اجرا همین حالا در صف قرار بگیرد. پس از ذخیره، تیک به‌صورت خودکار برداشته می‌شود.',
                  en: 'Check and save to queue one run immediately. The checkbox clears automatically after saving.',
                  ar: 'حدّد واحفظ لجدولة تنفيذ فوري. يُلغى التحديد تلقائياً بعد الحفظ.',
                },
              },
            },
          ],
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

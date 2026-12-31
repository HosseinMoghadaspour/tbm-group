import type { CollectionConfig } from 'payload'

import { authenticated } from '../access/authenticated'
import { authenticatedOrPublished } from '../access/authenticatedOrPublished'
import { websiteGroup } from './adminGroups'
import { revalidateVideo, revalidateVideoDelete } from './Videos/hooks/revalidateVideo'
import { jalaliDateField } from '@/fields/jalaliDateField'

export const Videos: CollectionConfig = {
  slug: 'videos',
  labels: {
    singular: { fa: 'ویدیو', en: 'Video', ar: 'فيديو' },
    plural: { fa: 'ویدیوها', en: 'Videos', ar: 'الفيديوهات' },
  },
  admin: {
    group: websiteGroup,
    useAsTitle: 'title',
    defaultColumns: ['title', 'status', 'duration', 'storyStatus', 'publishedAt'],
    components: {
      edit: {
        beforeDocumentControls: ['@/components/AIGenerate#AIGenerateButton'],
      },
    },
    description: {
      fa: 'ویدیوهای سایت و استوری اینستاگرام. هر ویدیو باید فایل معتبر، مدت‌زمان و تصویر کاور داشته باشد.',
      en: 'Website videos and Instagram stories. Each video needs a valid file, duration and poster image.',
      ar: 'فيديوهات الموقع وقصص إنستغرام. كل فيديو يحتاج ملفاً صالحاً ومدة وصورة غلاف.',
    },
    listSearchableFields: ['title', 'slug'],
    preview: (doc) => (doc?.slug ? `/${doc.locale || 'fa'}/videos/${doc.slug}` : null),
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
      label: { fa: 'عنوان ویدیو', en: 'Video title', ar: 'عنوان الفيديو' },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: { fa: 'نشانی (slug)', en: 'Slug', ar: 'المعرف' },
      admin: {
        position: 'sidebar',
        description: {
          fa: 'فقط حروف لاتین، عدد و خط تیره. مثال: hybrid-stabilizer-intro',
          en: 'Latin letters, numbers and hyphens only. Example: hybrid-stabilizer-intro',
          ar: 'حروف لاتينية وأرقام وشرطات فقط.',
        },
      },
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
      label: { fa: 'توضیح کوتاه', en: 'Short description', ar: 'وصف قصير' },
      maxLength: 500,
    },
    {
      name: 'video',
      type: 'relationship',
      relationTo: 'media',
      required: true,
      label: { fa: 'فایل ویدیو', en: 'Video file', ar: 'ملف الفيديو' },
      filterOptions: {
        or: [{ mimeType: { like: 'video' } }, { mimeType: { like: 'image' } }],
      },
      admin: {
        description: {
          fa: 'فایل MP4 (H.264/AAC) بارگذاری کنید. برای استوری اینستاگرام، ویدیوی عمودی ۹:۱۶ و حداکثر ۶۰ ثانیه بهترین نتیجه را دارد.',
          en: 'Upload an MP4 (H.264/AAC). For Instagram stories, vertical 9:16 and up to 60 seconds work best.',
          ar: 'ارفعوا ملف MP4 (H.264/AAC). لقصة إنستغرام، عمودي 9:16 وحتى 60 ثانية هو الأفضل.',
        },
      },
    },
    {
      name: 'poster',
      type: 'relationship',
      relationTo: 'media',
      label: { fa: 'تصویر کاور', en: 'Poster image', ar: 'صورة الغلاف' },
      filterOptions: { mimeType: { like: 'image' } },
    },
    {
      name: 'duration',
      type: 'number',
      required: true,
      min: 1,
      max: 600,
      label: { fa: 'مدت‌زمان (ثانیه)', en: 'Duration (seconds)', ar: 'المدة (ثانية)' },
    },
    {
      name: 'aspectRatio',
      type: 'select',
      required: true,
      defaultValue: '9:16',
      options: [
        { label: '9:16 (استوری)', value: '9:16' },
        { label: '16:9 (افقی)', value: '16:9' },
        { label: '1:1', value: '1:1' },
        { label: '4:5', value: '4:5' },
      ],
      label: { fa: 'نسبت تصویر', en: 'Aspect ratio', ar: 'نسبة العرض' },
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
      label: { fa: 'زبان ویدیو', en: 'Video language', ar: 'لغة الفيديو' },
      admin: { position: 'sidebar' },
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      label: { fa: 'ویدیوی شاخص', en: 'Featured video', ar: 'فيديو مميز' },
      admin: { position: 'sidebar' },
    },
    jalaliDateField({
      name: 'publishedAt',
      type: 'date',
      label: { fa: 'تاریخ انتشار', en: 'Publish date', ar: 'تاريخ النشر' },
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
    }),
    {
      type: 'collapsible',
      label: { fa: 'تولید با هوش مصنوعی', en: 'AI generation', ar: 'توليد بالذكاء الاصطناعي' },
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'aiGenerated',
          type: 'checkbox',
          defaultValue: false,
          label: { fa: 'این ویدیو با AI تولید شده است', en: 'This video was generated with AI', ar: 'تم توليد هذا الفيديو بالذكاء الاصطناعي' },
        },
        {
          name: 'aiTool',
          type: 'text',
          label: { fa: 'ابزار یا مدل تولید', en: 'Generation tool or model', ar: 'أداة أو نموذج التوليد' },
          admin: {
            condition: (data) => Boolean(data?.aiGenerated),
            description: {
              fa: 'نام ابزار/مدل را دقیق وارد کنید؛ این مقدار فقط برای مستندسازی داخلی است.',
              en: 'Exact tool/model name for internal documentation only.',
              ar: 'اسم الأداة/النموذج للتوثيق الداخلي فقط.',
            },
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: { fa: 'انتشار در پست اینستاگرام و کانال‌ها', en: 'Instagram post and channel publishing', ar: 'النشر كمنشور وعلى القنوات' },
      admin: { initCollapsed: false },
      fields: [
        {
          name: 'instagramCaption',
          type: 'textarea',
          maxLength: 2200,
          label: { fa: 'متن پست و کانال (Caption)', en: 'Instagram / channel caption', ar: 'نص المنشور والقناة' },
          admin: {
            description: {
              fa: 'برای پست اینستاگرام و همهٔ کانال‌ها (روبیکا، بله، ایتا، تلگرام، استوری تلگرام و واتساپ) استفاده می‌شود.',
              en: 'Used for the Instagram post and all channels (Rubika, Bale, Eitaa, Telegram, Telegram story and WhatsApp).',
              ar: 'يُستخدم لمنشور إنستغرام ولجميع القنوات (روبيكا، بله، إيتا وتلغرام وواتساب).',
            },
          },
        },
        {
          name: 'postEnabled',
          type: 'checkbox',
          defaultValue: true,
          label: { fa: 'تیک: پست اینستاگرام', en: 'Tick: Instagram post', ar: 'تحديد: منشور إنستغرام' },
          admin: {
            description: {
              fa: 'اگر تیک نخورد، این ویدیو در پست اینستاگرام ارسال نمی‌شود.',
              en: 'When unchecked, this video is not sent as an Instagram post.',
              ar: 'عند إلغاء التحديد لا يُرسل هذا الفيديو كمنشور إنستغرام.',
            },
          },
        },
        {
          name: 'destinationEitaa',
          type: 'checkbox',
          defaultValue: true,
          label: { fa: 'تیک: کانال‌های ایتا', en: 'Tick: Eitaa channels', ar: 'تحديد: قنوات إيتا' },
          admin: {
            description: {
              fa: 'ارسال این ویدیو به کانال‌های ایتا (چند شناسه را با ویرگول جدا کنید).',
              en: 'Send this video to the configured Eitaa channels (separate multiple ids with commas).',
              ar: 'إرسال هذا الفيديو إلى قنوات إيتا المهيأة.',
            },
          },
        },
        {
          name: 'destinationTelegram',
          type: 'checkbox',
          defaultValue: true,
          label: { fa: 'تیک: ربات تلگرام', en: 'Tick: Telegram bot', ar: 'تحديد: بوت تلغرام' },
          admin: {
            description: {
              fa: 'ارسال این ویدیو از طریق ربات تلگرام به کانال/چت مقصد.',
              en: 'Send this video through the Telegram bot to the configured channel/chat.',
              ar: 'إرسال هذا الفيديو عبر بوت تلغرام إلى القناة المهيأة.',
            },
          },
        },
        {
          name: 'destinationTelegramStory',
          type: 'checkbox',
          defaultValue: true,
          label: { fa: 'تیک: استوری تلگرام', en: 'Tick: Telegram story', ar: 'تحديد: قصة تلغرام' },
          admin: {
            description: {
              fa: 'ارسال این ویدیو به‌عنوان استوری تلگرام با متد postStory (نیازمند TELEGRAM_BUSINESS_CONNECTION_ID و دسترسی can_manage_stories).',
              en: 'Send this video as a Telegram story with postStory (requires TELEGRAM_BUSINESS_CONNECTION_ID and can_manage_stories).',
              ar: 'إرسال هذا الفيديو كقصة تلغرام عبر postStory.',
            },
          },
        },
        {
          name: 'destinationBale',
          type: 'checkbox',
          defaultValue: true,
          label: { fa: 'تیک: استوری بله', en: 'Tick: Bale story', ar: 'تحديد: قصة بله' },
          admin: {
            description: {
              fa: 'ارسال این ویدیو از طریق ربات بله به کانال مقصد.',
              en: 'Send this video through the Bale bot to the configured channel.',
              ar: 'إرسال هذا الفيديو عبر بوت بله إلى القناة المهيأة.',
            },
          },
        },
        {
          name: 'destinationWhatsapp',
          type: 'checkbox',
          defaultValue: true,
          label: { fa: 'تیک: استوری واتساپ', en: 'Tick: WhatsApp story', ar: 'تحديد: قصة واتساب' },
          admin: {
            description: {
              fa: 'ارسال این ویدیو با WhatsApp Cloud API به شماره‌های تنظیم‌شده.',
              en: 'Send this video through the WhatsApp Cloud API to the configured numbers.',
              ar: 'إرسال هذا الفيديو عبر WhatsApp Cloud API إلى الأرقام المهيأة.',
            },
          },
        },
        {
          name: 'destinationRubika',
          type: 'checkbox',
          defaultValue: true,
          label: { fa: 'تیک: کانال روبیکا', en: 'Tick: Rubika channel', ar: 'تحديد: قناة روبيكا' },
          admin: {
            description: {
              fa: 'ارسال این ویدیو به کانال روبیکا.',
              en: 'Send this video to the configured Rubika channel.',
              ar: 'إرسال هذا الفيديو إلى قناة روبيكا المهيأة.',
            },
          },
        },
        {
          name: 'postStatus',
          type: 'select',
          defaultValue: 'idle',
          options: [
            { label: { fa: 'منتشر نشده', en: 'Not published', ar: 'لم يُنشر' }, value: 'idle' },
            { label: { fa: 'در حال انتشار', en: 'Publishing', ar: 'جارٍ النشر' }, value: 'publishing' },
            { label: { fa: 'منتشر شد', en: 'Published', ar: 'تم النشر' }, value: 'sent' },
            { label: { fa: 'ناموفق', en: 'Failed', ar: 'فشل' }, value: 'failed' },
          ],
          label: { fa: 'وضعیت پست', en: 'Post status', ar: 'حالة المنشور' },
          admin: { readOnly: true },
        },
        {
          name: 'postMediaId',
          type: 'text',
          label: { fa: 'شناسه پست اینستاگرام', en: 'Instagram post media ID', ar: 'معرف منشور إنستغرام' },
          admin: { readOnly: true },
        },
        jalaliDateField({
          name: 'postPublishedAt',
          type: 'date',
          label: { fa: 'زمان انتشار پست', en: 'Post published at', ar: 'وقت نشر المنشور' },
          admin: { readOnly: true },
        }),
        jalaliDateField({
          name: 'postLastAttemptAt',
          type: 'date',
          label: { fa: 'آخرین تلاش پست', en: 'Post last attempt', ar: 'آخر محاولة للمنشور' },
          admin: { readOnly: true },
        }),
        {
          name: 'postError',
          type: 'textarea',
          label: { fa: 'خطای آخرین پست', en: 'Last post error', ar: 'آخر خطأ للمنشور' },
          admin: { readOnly: true },
        },
        {
          name: 'channelDeliveries',
          type: 'json',
          label: { fa: 'وضعیت ارسال به کانال‌ها', en: 'Channel delivery status', ar: 'حالة الإرسال إلى القنوات' },
          admin: {
            readOnly: true,
            description: {
              fa: 'آخرین نتیجهٔ ارسال به روبیکا، بله، ایتا، تلگرام، استوری تلگرام و واتساپ برای هر ویدیو ذخیره می‌شود.',
              en: 'Stores the latest delivery result per channel for this video.',
              ar: 'يحفظ آخر نتيجة إرسال لكل قناة لهذا الفيديو.',
            },
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: { fa: 'انتشار در استوری اینستاگرام', en: 'Instagram story publishing', ar: 'النشر في قصة إنستغرام' },
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'storyEnabled',
          type: 'checkbox',
          defaultValue: true,
          label: { fa: 'تیک: استوری اینستاگرام', en: 'Tick: Instagram story', ar: 'تحديد: قصة إنستغرام' },
          admin: {
            description: {
              fa: 'اگر تیک نخورد، این ویدیو در استوری اینستاگرام ارسال نمی‌شود.',
              en: 'When unchecked, this video is not sent as an Instagram story.',
              ar: 'عند إلغاء التحديد لا يُرسل هذا الفيديو كقصة إنستغرام.',
            },
          },
        },
        {
          name: 'instagramVideoUrl',
          type: 'text',
          label: { fa: 'آدرس عمومی ویدیو (اختیاری)', en: 'Public video URL (optional)', ar: 'رابط عام للفيديو (اختياري)' },
          admin: {
            condition: (data) => Boolean(data?.storyEnabled),
            description: {
              fa: 'اگر فایل روی CDN دیگری است، آدرس HTTPS عمومی را وارد کنید. در غیر این صورت آدرس فایل رسانه استفاده می‌شود.',
              en: 'Use a public HTTPS URL when the file lives on another CDN; otherwise the media file URL is used.',
              ar: 'استخدموا رابط HTTPS عاماً إذا كان الملف على CDN آخر؛ وإلا يُستخدم رابط ملف الوسائط.',
            },
          },
        },
        {
          name: 'storyStatus',
          type: 'select',
          defaultValue: 'idle',
          options: [
            { label: { fa: 'منتشر نشده', en: 'Not published', ar: 'لم يُنشر' }, value: 'idle' },
            { label: { fa: 'در حال انتشار', en: 'Publishing', ar: 'جارٍ النشر' }, value: 'publishing' },
            { label: { fa: 'منتشر شد', en: 'Published', ar: 'تم النشر' }, value: 'sent' },
            { label: { fa: 'ناموفق', en: 'Failed', ar: 'فشل' }, value: 'failed' },
          ],
          label: { fa: 'وضعیت استوری', en: 'Story status', ar: 'حالة القصة' },
          admin: { readOnly: true },
        },
        {
          name: 'storyMediaId',
          type: 'text',
          label: { fa: 'شناسه رسانه اینستاگرام', en: 'Instagram media ID', ar: 'معرف وسائط إنستغرام' },
          admin: { readOnly: true },
        },
        jalaliDateField({
          name: 'storyPublishedAt',
          type: 'date',
          label: { fa: 'زمان انتشار استوری', en: 'Story published at', ar: 'وقت نشر القصة' },
          admin: { readOnly: true },
        }),
        jalaliDateField({
          name: 'storyLastAttemptAt',
          type: 'date',
          label: { fa: 'آخرین تلاش', en: 'Last attempt', ar: 'آخر محاولة' },
          admin: { readOnly: true },
        }),
        {
          name: 'storyError',
          type: 'textarea',
          label: { fa: 'خطای آخرین تلاش', en: 'Last error', ar: 'آخر خطأ' },
          admin: { readOnly: true },
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateVideo],
    afterDelete: [revalidateVideoDelete],
  },
  versions: {
    drafts: true,
    maxPerDoc: 20,
  },
  timestamps: true,
}

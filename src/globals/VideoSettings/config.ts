import type { GlobalConfig } from 'payload'

import { aiGroup } from '@/collections/adminGroups'
import {
  DEFAULT_ELEVENLABS_MODEL_ID,
  DEFAULT_ELEVENLABS_VOICE_ID,
  DEFAULT_HEYGEN_BACKGROUND_COLOR,
  DEFAULT_VIDEO_BASE_INSTRUCTIONS,
  DEFAULT_VIDEO_CTA,
} from '@/lib/studio/videoDefaults'

/**
 * Standing Video Studio settings. The admin writes the base video brief once
 * and later only enters the topic for each video. Provider API keys are stored
 * encrypted through the admin video-settings route, never exposed to the client.
 */
export const VideoSettings: GlobalConfig = {
  slug: 'video-settings',
  label: {
    fa: 'تنظیمات ساخت ویدیو',
    en: 'Video Studio settings',
    ar: 'إعدادات استوديو الفيديو',
  },
  admin: {
    group: aiGroup,
    description: {
      fa: 'قواعد پایهٔ ساخت ویدیو، کلمات پایانی و تنظیمات HeyGen و ElevenLabs. این مقادیر در همهٔ ویدیوهای استودیو محتوا استفاده می‌شوند؛ دیگر لازم نیست هر بار همهٔ جزئیات را بنویسید.',
      en: 'Standing video instructions, default CTA and HeyGen/ElevenLabs provider settings used by every Content Studio video.',
      ar: 'قواعد الفيديو الثابتة والدعوة الافتراضية وإعدادات HeyGen وElevenLabs المستخدمة في كل فيديو.',
    },
  },
  access: {
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'baseInstructions',
      type: 'textarea',
      defaultValue: DEFAULT_VIDEO_BASE_INSTRUCTIONS,
      label: {
        fa: 'دستورهای پایهٔ همیشگی ویدیو',
        en: 'Standing video base instructions',
        ar: 'تعليمات الفيديو الأساسية الثابتة',
      },
      admin: {
        rows: 12,
        description: {
          fa: 'این متن در هر درخواست ساخت ویدیو به هوش مصنوعی داده می‌شود. لحن، طول، تعداد صحنه‌ها، قواعد ایمنی و کارهای همیشگی را یک بار اینجا بنویسید؛ در استودیو فقط موضوع ویدیو را می‌نویسید.',
          en: 'Appended to every video plan request. Write tone, length, scene count, safety rules and recurring instructions once here; in the studio you only enter the topic.',
          ar: 'يُضاف إلى كل طلب خطة فيديو. اكتب النبرة والطول وعدد المشاهد وقواعد السلامة مرة واحدة هنا.',
        },
      },
    },
    {
      name: 'defaultCta',
      type: 'textarea',
      defaultValue: DEFAULT_VIDEO_CTA,
      label: {
        fa: 'دعوت پایانی پیش‌فرض (CTA)',
        en: 'Default call to action (CTA)',
        ar: 'الدعوة الافتراضية للإجراء',
      },
      admin: {
        rows: 3,
        description: {
          fa: 'اگر هوش مصنوعی دعوت پایانی مناسب دیگری نسازد، این متن در صحنهٔ آخر و کپشن استفاده می‌شود.',
          en: 'Used in the final scene and caption whenever the AI does not produce a more specific closing CTA.',
          ar: 'يُستخدم في المشهد الأخير والتعليق عندما لا ينتج الذكاء الاصطناعي دعوة أكثر تحديداً.',
        },
      },
    },
    {
      name: 'heygenAvatarId',
      type: 'text',
      label: {
        fa: 'شناسهٔ آواتار HeyGen',
        en: 'HeyGen avatar ID',
        ar: 'معرّف أفاتار HeyGen',
      },
      admin: {
        description: {
          fa: 'از صفحهٔ «تنظیمات ویدیو» می‌توانید لیست آواتارهای حساب HeyGen را بگیرید و یکی را انتخاب کنید. بدون کلید و شناسهٔ آواتار، ویدیو با موتور اسلایدی قبلی ساخته می‌شود.',
          en: 'Pick an avatar from your HeyGen account in the Video settings page. Without both an API key and an avatar ID the studio keeps using the existing slideshow renderer.',
          ar: 'اختر أفاتاراً من حساب HeyGen في صفحة إعدادات الفيديو. بدون المفتاح والمعرّف يستخدم الاستوديو العارض القديم.',
        },
      },
    },
    {
      name: 'heygenBackgroundColor',
      type: 'text',
      defaultValue: DEFAULT_HEYGEN_BACKGROUND_COLOR,
      label: {
        fa: 'رنگ پس‌زمینهٔ ویدیوی HeyGen',
        en: 'HeyGen video background color',
        ar: 'لون خلفية فيديو HeyGen',
      },
      admin: {
        description: {
          fa: 'کد رنگ شانزده‌رقمی مثل #061729.',
          en: 'Hex color such as #061729.',
          ar: 'لون سداسي عشري مثل #061729.',
        },
      },
    },
    {
      name: 'heygenApiKey',
      type: 'text',
      label: {
        fa: 'کلید API HeyGen',
        en: 'HeyGen API key',
        ar: 'مفتاح API لـ HeyGen',
      },
      access: {
        read: () => false,
        update: () => false,
      },
      admin: {
        hidden: true,
        description: {
          fa: 'به‌صورت رمزنگاری‌شده ذخیره می‌شود و فقط در سرور برای ساخت ویدیوی آواتار استفاده می‌شود.',
          en: 'Stored encrypted and used server-side only for avatar video generation.',
          ar: 'يُحفظ مشفراً ويُستخدم على الخادم فقط لتوليد فيديو الأفاتار.',
        },
      },
    },
    {
      name: 'elevenlabsVoiceId',
      type: 'text',
      defaultValue: DEFAULT_ELEVENLABS_VOICE_ID,
      label: {
        fa: 'شناسهٔ صدای ElevenLabs',
        en: 'ElevenLabs voice ID',
        ar: 'معرّف صوت ElevenLabs',
      },
      admin: {
        description: {
          fa: 'در صفحهٔ «تنظیمات ویدیو» می‌توانید صداهای حساب ElevenLabs را ببینید و انتخاب کنید. این صدا برای گویندگی ویدیوها استفاده می‌شود.',
          en: 'Pick a voice from your ElevenLabs account in Video settings. It narrates generated videos.',
          ar: 'اختر صوتاً من حساب ElevenLabs في إعدادات الفيديو. يروي هذا الصوت الفيديوهات.',
        },
      },
    },
    {
      name: 'elevenlabsModelId',
      type: 'text',
      defaultValue: DEFAULT_ELEVENLABS_MODEL_ID,
      label: {
        fa: 'مدل صدای ElevenLabs',
        en: 'ElevenLabs TTS model',
        ar: 'نموذج صوت ElevenLabs',
      },
      admin: {
        description: {
          fa: 'پیش‌فرض eleven_multilingual_v2 مناسب فارسی است؛ گزینه‌های دیگر مثل eleven_flash_v2_5 یا eleven_v3 را هم می‌توانید وارد کنید.',
          en: 'Default is eleven_multilingual_v2 (good for Persian); other IDs such as eleven_flash_v2_5 or eleven_v3 can be entered.',
          ar: 'الافتراضي eleven_multilingual_v2 المناسب للفارسية؛ يمكن إدخال نماذج أخرى.',
        },
      },
    },
    {
      name: 'elevenlabsApiKey',
      type: 'text',
      label: {
        fa: 'کلید API ElevenLabs',
        en: 'ElevenLabs API key',
        ar: 'مفتاح API لـ ElevenLabs',
      },
      access: {
        read: () => false,
        update: () => false,
      },
      admin: {
        hidden: true,
        description: {
          fa: 'به‌صورت رمزنگاری‌شده ذخیره می‌شود و فقط در سرور برای تبدیل متن به صدا استفاده می‌شود.',
          en: 'Stored encrypted and used server-side only for text-to-speech.',
          ar: 'يُحفظ مشفراً ويُستخدم على الخادم فقط لتحويل النص إلى صوت.',
        },
      },
    },
  ],
}

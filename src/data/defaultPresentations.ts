import type { Locale } from '@/i18n/routing'
import type { Media } from '@/payload-types'
import { createStaticMedia } from './defaultPosts'

export type DefaultPresentationDoc = {
  id: number
  title: string
  slug: string
  description: string
  locale: Locale
  coverImage: Media
  file: Media
  relatedPost: { slug: string; title: string }
  publishedAt: string
  createdAt: string
  updatedAt: string
}

type PresentationSeed = {
  id: number
  slug: string
  cover: string
  relatedPostSlug: string
  publishedAt: string
  locales: Record<
    Locale,
    {
      title: string
      description: string
      coverAlt: string
      relatedPostTitle: string
      fileTitle: string
    }
  >
}

const presentationSeeds: PresentationSeed[] = [
  {
    id: -301,
    slug: 'voltage-stabilizer-selection',
    cover: '/images/tbm/stabilizer-hybrid.webp',
    relatedPostSlug: 'how-to-choose-voltage-stabilizer',
    publishedAt: '2026-12-18T10:00:00.000Z',
    locales: {
      fa: {
        title: 'کارگاه انتخاب استابلایزر مناسب',
        description:
          'اسلایدهای آموزشی مرور گام‌به‌گام انتخاب استابلایزر: محاسبه بار، بررسی محدوده ولتاژ ورودی، مقایسه فناوری‌ها و نکات نصب و نگهداری.',
        coverAlt: 'اسلاید آموزشی انتخاب استابلایزر',
        relatedPostTitle: 'راهنمای کامل انتخاب استابلایزر مناسب',
        fileTitle: 'فایل پاورپوینت انتخاب استابلایزر (فارسی)',
      },
      en: {
        title: 'Selecting the Right Voltage Stabilizer',
        description:
          'Training slides covering stabilizer selection step by step: load calculation, input voltage range, technology comparison and installation tips.',
        coverAlt: 'Voltage stabilizer selection training slide cover',
        relatedPostTitle: 'How to Choose the Right Voltage Stabilizer',
        fileTitle: 'Voltage stabilizer selection PowerPoint (English)',
      },
      ar: {
        title: 'ورشة اختيار مثبت الجهد المناسب',
        description:
          'شرائح تدريبية تستعرض خطوات اختيار مثبت الجهد: حساب الحمل، نطاق جهد الإدخال، مقارنة التقنيات ونصائح التركيب والصيانة.',
        coverAlt: 'غلاف شريحة تدريبية لاختيار مثبت الجهد',
        relatedPostTitle: 'الدليل الكامل لاختيار مثبت الجهد المناسب',
        fileTitle: 'ملف PowerPoint لاختيار مثبت الجهد (العربية)',
      },
    },
  },
  {
    id: -302,
    slug: 'ups-selection-guide',
    cover: '/images/tbm/ups-online.webp',
    relatedPostSlug: 'online-ups-selection-guide',
    publishedAt: '2026-12-10T10:00:00.000Z',
    locales: {
      fa: {
        title: 'راهنمای انتخاب یو پی اس آنلاین',
        description:
          'مجموعه اسلایدهای آموزشی درباره ساختار UPS آنلاین، محاسبه توان و مدت پشتیبانی، انتخاب باتری و ملاحظات نصب و نگهداری.',
        coverAlt: 'اسلاید آموزشی انتخاب یو پی اس آنلاین',
        relatedPostTitle: 'راهنمای انتخاب یو پی اس آنلاین برای تجهیزات حساس',
        fileTitle: 'فایل پاورپوینت انتخاب یو پی اس (فارسی)',
      },
      en: {
        title: 'Online UPS Selection Guide',
        description:
          'Training slides on online UPS topology, load and runtime calculation, battery sizing, installation and maintenance considerations.',
        coverAlt: 'Online UPS selection training slide cover',
        relatedPostTitle: 'Online UPS Selection Guide for Sensitive Equipment',
        fileTitle: 'UPS selection PowerPoint (English)',
      },
      ar: {
        title: 'دليل اختيار نظام UPS Online',
        description:
          'شرائح تدريبية حول بنية UPS Online وحساب القدرة ومدة الدعم واختيار البطاريات وملاحظات التركيب والصيانة.',
        coverAlt: 'غلاف شريحة تدريبية لاختيار UPS',
        relatedPostTitle: 'دليل اختيار نظام UPS Online للمعدات الحساسة',
        fileTitle: 'ملف PowerPoint لاختيار UPS (العربية)',
      },
    },
  },
  {
    id: -303,
    slug: 'industrial-panel-basics',
    cover: '/images/tbm/panel-room.webp',
    relatedPostSlug: 'industrial-panel-types',
    publishedAt: '2026-11-08T10:00:00.000Z',
    locales: {
      fa: {
        title: 'آشنایی با تابلوهای برق صنعتی',
        description:
          'معرفی انواع تابلو کنترل PLC، ATS، بانک خازنی و تابلوهای توزیع همراه با نکات مهم در طراحی، ساخت و سفارش تابلو برق.',
        coverAlt: 'اسلاید آموزشی تابلوهای برق صنعتی',
        relatedPostTitle: 'انواع تابلو برق صنعتی و کاربردهای آن‌ها',
        fileTitle: 'فایل پاورپوینت تابلوهای برق صنعتی (فارسی)',
      },
      en: {
        title: 'Industrial Electrical Panel Basics',
        description:
          'An introduction to PLC control panels, ATS panels, capacitor banks and distribution boards, with practical design and ordering tips.',
        coverAlt: 'Industrial electrical panels training slide cover',
        relatedPostTitle: 'Types of Industrial Electrical Panels and Their Uses',
        fileTitle: 'Industrial panels PowerPoint (English)',
      },
      ar: {
        title: 'أساسيات اللوحات الكهربائية الصناعية',
        description:
          'تعريف بلوحات التحكم PLC ولوحات ATS وبنوك المكثفات ولوحات التوزيع مع نصائح عملية في التصميم والتصنيع والطلب.',
        coverAlt: 'غلاف شريحة تدريبية للوحات الكهربائية الصناعية',
        relatedPostTitle: 'أنواع اللوحات الكهربائية الصناعية واستخداماتها',
        fileTitle: 'ملف PowerPoint للوحات الكهربائية الصناعية (العربية)',
      },
    },
  },
]

export function getDefaultPresentations(locale: Locale): DefaultPresentationDoc[] {
  return presentationSeeds.map((seed) => {
    const copy = seed.locales[locale]
    const coverImage = createStaticMedia(seed.id - 400, seed.cover, copy.coverAlt)
    const file = createStaticMedia(
      seed.id - 500,
      `/presentations/${seed.slug}-${locale}.pptx`,
      copy.fileTitle,
    )
    file.mimeType = 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    file.filename = `${seed.slug}-${locale}.pptx`
    file.filesize = 0
    return {
      id: seed.id,
      title: copy.title,
      slug: seed.slug,
      description: copy.description,
      locale,
      coverImage,
      file,
      relatedPost: { slug: seed.relatedPostSlug, title: copy.relatedPostTitle },
      publishedAt: seed.publishedAt,
      createdAt: seed.publishedAt,
      updatedAt: seed.publishedAt,
    }
  })
}

export function getDefaultPresentationBySlug(slug: string, locale: Locale): DefaultPresentationDoc | null {
  return getDefaultPresentations(locale).find((item) => item.slug === slug) ?? null
}

export const defaultPresentationSlugs = presentationSeeds.map((seed) => seed.slug)

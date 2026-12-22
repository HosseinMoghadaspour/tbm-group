import type { Locale } from '@/i18n/routing'
import type { Media } from '@/payload-types'
import { createStaticMedia } from './defaultPosts'

export type DefaultVideoDoc = {
  id: number
  slug: string
  title: string
  description: string
  video: Media
  poster: Media
  duration: number
  aspectRatio: '16:9'
  locale: Locale
  featured: boolean
  publishedAt: string
  createdAt: string
  updatedAt: string
  aiGenerated: false
  _status: 'published'
}

type VideoSeed = {
  id: number
  slug: string
  file: string
  poster: string
  duration: number
  publishedAt: string
  featured: boolean
  locales: Record<Locale, { title: string; description: string; posterAlt: string }>
}

const videoSeeds: VideoSeed[] = [
  {
    id: -201,
    slug: 'tbm-industrial-group-overview',
    file: '/videos/tbm-industrial-power.webm',
    poster: '/images/tbm/panel-room.webp',
    duration: 7,
    publishedAt: '2026-12-19T09:00:00.000Z',
    featured: true,
    locales: {
      fa: {
        title: 'گروه صنعتی TBM؛ راهکارهای برق پایدار',
        description:
          'نگاهی کوتاه به تخصص گروه صنعتی TBM در طراحی، تولید و تأمین تجهیزات الکترونیک قدرت؛ از استابلایزر و UPS تا تابلوهای صنعتی و ژنراتور.',
        posterAlt: 'اتاق کنترل و تابلوهای برق صنعتی TBM',
      },
      en: {
        title: 'TBM Industrial Group — reliable power solutions',
        description:
          'A short look at TBM Industrial Group’s expertise in power electronics equipment, from stabilizers and UPS systems to industrial panels and generators.',
        posterAlt: 'TBM industrial control room and electrical panels',
      },
      ar: {
        title: 'مجموعة TBM الصناعية — حلول طاقة موثوقة',
        description:
          'نظرة موجزة على خبرة مجموعة TBM الصناعية في إلكترونيات القدرة؛ من مثبتات الجهد وأنظمة UPS إلى اللوحات الصناعية والمولدات.',
        posterAlt: 'غرفة التحكم واللوحات الكهربائية الصناعية لـ TBM',
      },
    },
  },
  {
    id: -202,
    slug: 'power-quality-measurement',
    file: '/videos/tbm-engineer-measurement.webm',
    poster: '/images/tbm/avr-module.webp',
    duration: 7,
    publishedAt: '2026-12-12T09:00:00.000Z',
    featured: false,
    locales: {
      fa: {
        title: 'کنترل کیفیت و اندازه‌گیری پارامترهای برق',
        description:
          'اندازه‌گیری دقیق ولتاژ و جریان پیش از انتخاب تجهیزات و راه‌اندازی، کلید عملکرد پایدار سیستم‌های برق صنعتی است.',
        posterAlt: 'ماژول و قطعات الکترونیک قدرت TBM',
      },
      en: {
        title: 'Quality control and power parameter measurement',
        description:
          'Accurate voltage and current measurements before equipment selection and commissioning are key to reliable industrial power systems.',
        posterAlt: 'TBM power electronics module and components',
      },
      ar: {
        title: 'مراقبة الجودة وقياس معايير الطاقة',
        description:
          'القياس الدقيق للجهد والتيار قبل اختيار المعدات والتشغيل هو مفتاح الأداء المستقر لأنظمة الطاقة الصناعية.',
        posterAlt: 'وحدة ومكونات إلكترونيات القدرة من TBM',
      },
    },
  },
  {
    id: -203,
    slug: 'backup-power-for-industry',
    file: '/videos/tbm-factory-power.webm',
    poster: '/images/tbm/factory.webp',
    duration: 7,
    publishedAt: '2026-12-05T09:00:00.000Z',
    featured: false,
    locales: {
      fa: {
        title: 'برق پشتیبان برای صنایع و مراکز داده',
        description:
          'ترکیب درست ژنراتور، UPS و تابلوهای انتقال خودکار، تداوم برق خطوط تولید و زیرساخت‌های حساس را تضمین می‌کند.',
        posterAlt: 'کارخانه و خطوط تولید صنعتی',
      },
      en: {
        title: 'Backup power for industry and data centers',
        description:
          'The right combination of generators, UPS systems and automatic transfer panels keeps production lines and critical infrastructure running.',
        posterAlt: 'Industrial factory and production lines',
      },
      ar: {
        title: 'الطاقة الاحتياطية للصناعة ومراكز البيانات',
        description:
          'المزيج الصحيح من المولدات وأنظمة UPS ولوحات التحويل التلقائي يضمن استمرارية خطوط الإنتاج والبنية التحتية الحساسة.',
        posterAlt: 'مصنع صناعي وخطوط إنتاج',
      },
    },
  },
]

export function getDefaultVideos(locale: Locale): DefaultVideoDoc[] {
  return videoSeeds.map((seed) => {
    const copy = seed.locales[locale]
    const video = createStaticMedia(seed.id - 100, seed.file, copy.title)
    // The static video helper above sets webp mime type; set the correct video metadata.
    video.mimeType = 'video/webm'
    video.filename = seed.file.split('/').pop() || 'video.mp4'
    const poster = createStaticMedia(seed.id - 200, seed.poster, copy.posterAlt)
    return {
      id: seed.id,
      slug: seed.slug,
      title: copy.title,
      description: copy.description,
      video,
      poster,
      duration: seed.duration,
      aspectRatio: '16:9',
      locale,
      featured: seed.featured,
      publishedAt: seed.publishedAt,
      createdAt: seed.publishedAt,
      updatedAt: seed.publishedAt,
      aiGenerated: false,
      _status: 'published',
    }
  })
}

export function getDefaultVideoBySlug(slug: string, locale: Locale): DefaultVideoDoc | null {
  return getDefaultVideos(locale).find((video) => video.slug === slug) ?? null
}

export const defaultVideoSlugs = videoSeeds.map((seed) => seed.slug)

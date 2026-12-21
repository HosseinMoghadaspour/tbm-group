import { contactContent, type ContactCopy } from '@/data/contact-content'
import type { Locale } from '@/i18n/routing'

/**
 * Central support directory for the whole public site.
 *
 * Every phone number, tel: link, support role and support hour shown on the
 * website comes from this module (and the shared contact content), so the
 * header, footer, page CTAs and the global support band can never drift apart.
 */

export type SupportPhoneKey =
  | 'tehran'
  | 'dezful'
  | 'salesPrimary'
  | 'salesSecondary'
  | 'afterSales'
  | 'emergency'

export type SupportPhoneNumbers = Pick<ContactCopy['phoneNumbers'], SupportPhoneKey>

export type SupportIconKey = 'building' | 'factory' | 'sales' | 'salesAlt' | 'wrench' | 'siren'

export type SupportChannel = {
  id: SupportPhoneKey
  icon: SupportIconKey
  /** Number exactly as shown on the website. */
  display: string
  /** Canonical click-to-call link (tel:+98...). */
  tel: string
  title: string
  description: string
}

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹'
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩'

/** Converts Persian/Arabic digits to Latin digits and strips separators. */
export function normalizePhoneDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (digit) => String(PERSIAN_DIGITS.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String(ARABIC_DIGITS.indexOf(digit)))
    .replace(/[^\d+]/g, '')
}

/**
 * Builds an international Iranian tel: link from any local/international
 * format (021..., +98..., 0098..., 98..., Persian digits).
 */
export function telHref(value: string): string {
  let digits = normalizePhoneDigits(value).replace(/\+/g, '')
  if (digits.startsWith('0098')) digits = digits.slice(4)
  else if (digits.startsWith('98') && digits.length > 10) digits = digits.slice(2)
  else if (digits.startsWith('0')) digits = digits.slice(1)
  return 'tel:+98' + digits
}

/** Display helper: prints a phone number with Latin digits, LTR friendly. */
export function phoneDigits(value: string): string {
  return value.replace(/[۰-۹]/g, (digit) => String(PERSIAN_DIGITS.indexOf(digit))).replace(/[٠-٩]/g, (digit) => String(ARABIC_DIGITS.indexOf(digit)))
}

type ChannelMeta = {
  key: SupportPhoneKey
  icon: SupportIconKey
  fa: { title: string; description: string }
  en: { title: string; description: string }
  ar: { title: string; description: string }
}

export const supportChannelOrder: SupportPhoneKey[] = [
  'tehran',
  'dezful',
  'salesPrimary',
  'salesSecondary',
  'afterSales',
  'emergency',
]

const channelMeta: Record<SupportPhoneKey, ChannelMeta> = {
  tehran: {
    key: 'tehran',
    icon: 'building',
    fa: {
      title: 'دفتر تهران — فروش و مشاوره',
      description: 'مشاوره خرید، استعلام قیمت و هماهنگی سفارش',
    },
    en: {
      title: 'Tehran office — sales & advice',
      description: 'Purchase advice, quotations and order coordination',
    },
    ar: {
      title: 'مكتب طهران — المبيعات والاستشارة',
      description: 'استشارة الشراء وعروض الأسعار وتنسيق الطلبات',
    },
  },
  dezful: {
    key: 'dezful',
    icon: 'factory',
    fa: {
      title: 'دفتر مرکزی و کارخانه — دزفول',
      description: 'مدیریت، تولید و هماهنگی پروژه‌ها',
    },
    en: {
      title: 'Head office & factory — Dezful',
      description: 'Management, production and project coordination',
    },
    ar: {
      title: 'المكتب الرئيسي والمصنع — دزفول',
      description: 'الإدارة والإنتاج وتنسيق المشاريع',
    },
  },
  salesPrimary: {
    key: 'salesPrimary',
    icon: 'sales',
    fa: {
      title: 'فروش و مشاوره خرید (همراه)',
      description: 'پاسخ‌گویی مستقیم کارشناسان فروش · واتساپ',
    },
    en: {
      title: 'Sales & product advice (mobile)',
      description: 'Direct line to sales specialists · WhatsApp',
    },
    ar: {
      title: 'المبيعات واستشارة الشراء (جوال)',
      description: 'تواصل مباشر مع مختصي المبيعات · واتساب',
    },
  },
  salesSecondary: {
    key: 'salesSecondary',
    icon: 'salesAlt',
    fa: {
      title: 'واحد فروش (همراه دوم)',
      description: 'پیگیری استعلام قیمت و ثبت سفارش',
    },
    en: {
      title: 'Sales line (second mobile)',
      description: 'Quotation follow-up and order registration',
    },
    ar: {
      title: 'خط المبيعات (جوال ثانٍ)',
      description: 'متابعة عروض الأسعار وتسجيل الطلبات',
    },
  },
  afterSales: {
    key: 'afterSales',
    icon: 'wrench',
    fa: {
      title: 'خدمات پس از فروش و تعمیرات',
      description: 'گارانتی، تأمین قطعات و پشتیبانی فنی',
    },
    en: {
      title: 'After-sales service & repairs',
      description: 'Warranty, spare parts and technical support',
    },
    ar: {
      title: 'خدمات ما بعد البيع والإصلاح',
      description: 'الضمان وتوفير القطع والدعم الفني',
    },
  },
  emergency: {
    key: 'emergency',
    icon: 'siren',
    fa: {
      title: 'پشتیبانی اضطراری',
      description: 'برای قطعی برق و شرایط فوری',
    },
    en: {
      title: 'Emergency support',
      description: 'For power outages and urgent situations',
    },
    ar: {
      title: 'الدعم الطارئ',
      description: 'لانقطاع الكهرباء والحالات العاجلة',
    },
  },
}

export const supportHours: Record<Locale, string> = {
  fa: 'شنبه تا پنجشنبه، ۸ تا ۱۷',
  en: 'Saturday–Thursday, 08:00–17:00',
  ar: 'السبت–الخميس، 8:00–17:00',
}

export function getSupportPhones(locale: Locale, content?: Partial<ContactCopy> | null): SupportPhoneNumbers {
  const fallback = contactContent[locale] ?? contactContent.fa
  const phones = content?.phoneNumbers ?? fallback.phoneNumbers
  return {
    tehran: phones.tehran || fallback.phoneNumbers.tehran,
    dezful: phones.dezful || fallback.phoneNumbers.dezful,
    salesPrimary: phones.salesPrimary || fallback.phoneNumbers.salesPrimary,
    salesSecondary: phones.salesSecondary || fallback.phoneNumbers.salesSecondary,
    afterSales: phones.afterSales || fallback.phoneNumbers.afterSales,
    emergency: phones.emergency || fallback.phoneNumbers.emergency,
  }
}

export function getSupportChannels(
  locale: Locale,
  content?: Partial<ContactCopy> | null,
): SupportChannel[] {
  const phones = getSupportPhones(locale, content)
  return supportChannelOrder.map((key) => {
    const meta = channelMeta[key]
    const display = phones[key]
    return {
      id: key,
      icon: meta.icon,
      display,
      tel: telHref(display),
      title: meta[locale].title,
      description: meta[locale].description,
    }
  })
}

export function getSupportEmails(locale: Locale, content?: Partial<ContactCopy> | null) {
  const fallback = contactContent[locale] ?? contactContent.fa
  return content?.emailAddresses ?? fallback.emailAddresses
}

export const supportAddress: Record<Locale, string> = {
  fa: contactContent.fa.address,
  en: contactContent.en.address,
  ar: contactContent.ar.address,
}

/** All support numbers in E.164 format, for schema.org / tel links. */
export function supportTelephoneE164(content?: Partial<ContactCopy> | null): string[] {
  const phones = getSupportPhones('fa', content)
  return supportChannelOrder.map((key) => telHref(phones[key]).replace('tel:', ''))
}

/** Public WhatsApp link: configured environment URL or the sales mobile. */
export function whatsappHref(content?: Partial<ContactCopy> | null): string {
  const configured = process.env.NEXT_PUBLIC_WHATSAPP_URL?.trim()
  if (configured && /^https?:\/\//i.test(configured)) return configured
  return 'https://wa.me/' + normalizePhoneDigits(getSupportPhones('fa', content).salesPrimary).replace(/^0/, '98')
}

import type { Locale } from '@/i18n/routing'

export type ProductSpecRow = { label: string; value: string }

/**
 * Product specification families taken from the approved TBM catalogue data.
 * Values are capacity ranges / verified technology families, not live prices
 * or stock claims; live availability must still be confirmed by sales.
 */
export const productSpecs: Record<string, Record<Locale, ProductSpecRow[]>> = {
  'hybrid-stabilizer': {
    fa: [
      { label: 'فناوری', value: 'هایبرید (الکترونیک دیجیتال + سرووموتور)' },
      { label: 'ظرفیت تک‌فاز', value: '۲۰۰۰VA تا ۳۰۰۰۰VA' },
      { label: 'ظرفیت سه‌فاز', value: '۲۰KVA تا ۱۰۰۰KVA' },
      { label: 'کاربرد', value: 'بارهای حساس خانگی، اداری و صنعتی' },
    ],
    en: [
      { label: 'Technology', value: 'Hybrid (digital electronics + servo motor)' },
      { label: 'Single-phase capacity', value: '2,000VA to 30,000VA' },
      { label: 'Three-phase capacity', value: '20KVA to 1000KVA' },
      { label: 'Application', value: 'Sensitive residential, office and industrial loads' },
    ],
    ar: [
      { label: 'التقنية', value: 'هجين (إلكترونيات رقمية + سيرفو)' },
      { label: 'سعة أحادي الطور', value: '2000VA حتى 30000VA' },
      { label: 'سعة ثلاثي الطور', value: '20KVA حتى 1000KVA' },
      { label: 'الاستخدام', value: 'الأحمال الحساسة السكنية والمكتبية والصناعية' },
    ],
  },
  'servo-stabilizer': {
    fa: [
      { label: 'فناوری', value: 'سرووموتور' },
      { label: 'ظرفیت تک‌فاز', value: '۲۰۰۰VA تا ۳۰۰۰۰VA' },
      { label: 'ظرفیت سه‌فاز', value: '۲۰KVA تا ۱۰۰۰KVA' },
      { label: 'مزیت', value: 'تنظیم دقیق ولتاژ برای بارهای حساس' },
    ],
    en: [
      { label: 'Technology', value: 'Servo motor' },
      { label: 'Single-phase capacity', value: '2,000VA to 30,000VA' },
      { label: 'Three-phase capacity', value: '20KVA to 1000KVA' },
      { label: 'Benefit', value: 'Precise voltage regulation for sensitive loads' },
    ],
    ar: [
      { label: 'التقنية', value: 'محرك سيرفو' },
      { label: 'سعة أحادي الطور', value: '2000VA حتى 30000VA' },
      { label: 'سعة ثلاثي الطور', value: '20KVA حتى 1000KVA' },
      { label: 'الميزة', value: 'تنظيم دقيق للجهد للأحمال الحساسة' },
    ],
  },
  'relay-stabilizer': {
    fa: [
      { label: 'فناوری', value: 'رله‌ای پله‌ای' },
      { label: 'ظرفیت تک‌فاز', value: '۲۰۰۰VA تا ۳۰۰۰۰VA' },
      { label: 'مناسب برای', value: 'مصارف خانگی، اداری و تجاری سازگار با تنظیم پله‌ای' },
    ],
    en: [
      { label: 'Technology', value: 'Relay step regulation' },
      { label: 'Single-phase capacity', value: '2,000VA to 30,000VA' },
      { label: 'Suitable for', value: 'Home, office and commercial loads compatible with step regulation' },
    ],
    ar: [
      { label: 'التقنية', value: 'تنظيم بالريليه على مراحل' },
      { label: 'سعة أحادي الطور', value: '2000VA حتى 30000VA' },
      { label: 'مناسب لـ', value: 'الأحمال المنزلية والمكتبية والتجارية المتوافقة مع التنظيم المرحلي' },
    ],
  },
  'static-stabilizer': {
    fa: [
      { label: 'فناوری', value: 'استاتیک (بدون قطعات متحرک)' },
      { label: 'ظرفیت تک‌فاز', value: '۲۰۰۰VA تا 30000VA' },
      { label: 'ظرفیت سه‌فاز', value: '۲۰KVA تا ۱۰۰۰KVA' },
      { label: 'کاربرد', value: 'بارهای صنعتی و تغییرات سریع ولتاژ' },
    ],
    en: [
      { label: 'Technology', value: 'Static (no moving parts)' },
      { label: 'Single-phase capacity', value: '2,000VA to 30,000VA' },
      { label: 'Three-phase capacity', value: '20KVA to 1000KVA' },
      { label: 'Application', value: 'Industrial loads and fast voltage changes' },
    ],
    ar: [
      { label: 'التقنية', value: 'ستاتيك (بدون أجزاء متحركة)' },
      { label: 'سعة أحادي الطور', value: '2000VA حتى 30000VA' },
      { label: 'سعة ثلاثي الطور', value: '20KVA حتى 1000KVA' },
      { label: 'الاستخدام', value: 'الأحمال الصناعية والتغيرات السريعة في الجهد' },
    ],
  },
  ups: {
    fa: [
      { label: 'نوع آنلاین تک‌فاز', value: '۱۲۰۰VA تا ۱۰۰۰۰VA' },
      { label: 'نوع آنلاین سه‌فاز', value: '۱۰KVA تا ۳۰۰KVA' },
      { label: 'نوع لاین‌اینتراکتیو', value: '۱۲۰۰VA تا ۱۰۰۰۰VA' },
      { label: 'کاربرد', value: 'سرور، مراکز داده، تجهیزات پزشکی و بارهای حیاتی' },
    ],
    en: [
      { label: 'Online single-phase', value: '1,200VA to 10,000VA' },
      { label: 'Online three-phase', value: '10KVA to 300KVA' },
      { label: 'Line-interactive', value: '1,200VA to 10,000VA' },
      { label: 'Application', value: 'Servers, data centres, medical equipment and critical loads' },
    ],
    ar: [
      { label: 'Online أحادي الطور', value: '1200VA حتى 10000VA' },
      { label: 'Online ثلاثي الطور', value: '10KVA حتى 300KVA' },
      { label: 'Line-interactive', value: '1200VA حتى 10000VA' },
      { label: 'الاستخدام', value: 'الخوادم ومراكز البيانات والمعدات الطبية والأحمال الحرجة' },
    ],
  },
  'special-ups': {
    fa: [
      { label: 'نوع', value: 'یو پی اس هوشمند و سفارشی' },
      { label: 'طراحی', value: 'بر اساس بار، مدت پشتیبانی و شرایط محل' },
      { label: 'نیاز به بررسی', value: 'محاسبه بانک باتری و توان توسط کارشناسان TBM' },
    ],
    en: [
      { label: 'Type', value: 'Smart and custom UPS' },
      { label: 'Design', value: 'Based on load, backup duration and site conditions' },
      { label: 'Requires review', value: 'Battery bank and capacity sizing by TBM specialists' },
    ],
    ar: [
      { label: 'النوع', value: 'نظام UPS ذكي ومخصص' },
      { label: 'التصميم', value: 'حسب الحمل ومدة الدعم وظروف الموقع' },
      { label: 'يتطلب مراجعة', value: 'حساب بنك البطاريات والقدرة بواسطة متخصصي TBM' },
    ],
  },
  'generator-avr': {
    fa: [
      { label: 'ژنراتورهای بنزینی', value: 'HONDA و SENCI با ظرفیت ۱KVA تا ۱۲KVA' },
      { label: 'پروژه‌های دیزل', value: 'Cummins/Volvo + Stamford در ظرفیت‌های ۲۰KVA تا ۱۰۰۰KVA' },
      { label: 'قطعات', value: 'رگولاتور AVR و قطعات یدکی تخصصی' },
      { label: 'تأیید سازگاری', value: 'مدل ژنراتور، آلترناتور و پلاک دستگاه پیش از سفارش' },
    ],
    en: [
      { label: 'Portable generators', value: 'HONDA and SENCI, 1KVA to 12KVA' },
      { label: 'Diesel projects', value: 'Cummins/Volvo + Stamford, 20KVA to 1000KVA' },
      { label: 'Parts', value: 'AVR regulators and specialist spare parts' },
      { label: 'Compatibility check', value: 'Generator model, alternator and rating plate before ordering' },
    ],
    ar: [
      { label: 'المولدات المحمولة', value: 'HONDA و SENCI بسعات 1KVA حتى 12KVA' },
      { label: 'مشاريع الديزل', value: 'Cummins/Volvo + Stamford بسعات 20KVA حتى 1000KVA' },
      { label: 'القطع', value: 'منظمات AVR وقطع غيار متخصصة' },
      { label: 'التحقق من التوافق', value: 'طراز المولد والمولد الفرعي ولوحة البيانات قبل الطلب' },
    ],
  },
  'industrial-panels': {
    fa: [
      { label: 'انواع تابلو', value: 'PLC، ATS، بانک خازنی، کنترل و سنکرون ژنراتور' },
      { label: 'مدارک فنی لازم', value: 'دیاگرام تک‌خطی، لیست بار و سطح اتصال کوتاه' },
      { label: 'کاربرد', value: 'خطوط تولید، تأسیسات و توزیع نیروی صنعتی' },
    ],
    en: [
      { label: 'Panel types', value: 'PLC, ATS, capacitor bank, control and generator synchronization' },
      { label: 'Required documents', value: 'Single-line diagram, load list and short-circuit level' },
      { label: 'Application', value: 'Production lines, facilities and industrial distribution' },
    ],
    ar: [
      { label: 'أنواع اللوحات', value: 'PLC و ATS وبنك المكثفات والتحكم ومزامنة المولدات' },
      { label: 'المستندات المطلوبة', value: 'المخطط أحادي الخط وقائمة الأحمال ومستوى القصر' },
      { label: 'الاستخدام', value: 'خطوط الإنتاج والمنشآت والتوزيع الصناعي' },
    ],
  },
}

export const getProductSpecs = (slug: string, locale: Locale): ProductSpecRow[] =>
  productSpecs[slug]?.[locale] ?? productSpecs[slug]?.fa ?? []

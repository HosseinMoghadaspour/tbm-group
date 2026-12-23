import type { FaqGroup } from '@/data/faq-content'
import type { Locale } from '@/i18n/routing'

/**
 * Additional questions collected from common customer conversations and the
 * sales/support team. Keep answers general and avoid unverified specifications.
 */
export const extraCustomerFaqGroups: Record<Locale, FaqGroup[]> = {
  fa: [
    {
      title: 'پرسش‌های پرتکرار مشتریان',
      items: [
        {
          question: 'برای منزل، استابلایزر بهتر است یا محافظ برق؟',
          answer:
            'محافظ برق هنگام عبور ولتاژ از محدوده مجاز، برق را قطع می‌کند و ولتاژ را تنظیم نمی‌کند؛ استابلایزر ولتاژ ورودی را در محدوده مجاز تثبیت می‌کند. اگر مشکل اصلی نوسان و افت ولتاژ است، انتخاب بین رله‌ای، سرووموتور، استاتیک یا هایبرید باید با بررسی توان مصرفی و حساسیت تجهیزات انجام شود.',
        },
        {
          question: 'آیا نصب استابلایزر نیاز به سیم‌کشی مجدد دارد؟',
          answer:
            'روش نصب به ظرفیت دستگاه، نوع بار و شرایط تابلو برق محل بستگی دارد. برای بارهای سنگین یا نصب سه‌فاز، پیش از خرید شرایط محل و تابلو برق را با کارشناسان TBM بررسی کنید و نصب را به تکنسین مجاز بسپارید.',
        },
      ],
    },
  ],
  en: [
    {
      title: 'Common customer questions',
      items: [
        {
          question: 'For a home, should I choose a stabilizer or a power protector?',
          answer:
            'A power protector disconnects the supply when voltage leaves its allowed range; it does not regulate voltage. A stabilizer keeps incoming voltage within a safe range. For fluctuation or low-voltage problems, choose between relay, servo, static or hybrid models after reviewing load and equipment sensitivity.',
        },
        {
          question: 'Does installing a stabilizer require rewiring?',
          answer:
            'The installation method depends on capacity, load type and the existing electrical panel. For heavy loads or three-phase installations, review site and panel conditions with TBM specialists before purchase and have the work completed by a qualified technician.',
        },
      ],
    },
  ],
  ar: [
    {
      title: 'أسئلة العملاء الشائعة',
      items: [
        {
          question: 'للمنزل، هل أختار مثبت الجهد أم واقي الكهرباء؟',
          answer:
            'واقي الكهرباء يفصل التغذية عند تجاوز الجهد الحدود المسموحة ولا ينظم الجهد. أما مثبت الجهد فيحافظ على الجهد الداخل ضمن نطاق آمن. عند وجود تقلب أو انخفاض في الجهد، يُختار النوع المناسب بعد مراجعة الأحمال وحساسية المعدات.',
        },
        {
          question: 'هل يتطلب تركيب مثبت الجهد إعادة تمديد الأسلاك؟',
          answer:
            'تعتمد طريقة التركيب على السعة ونوع الحمل ولوحة الكهرباء الحالية. للأحمال الثقيلة أو التركيب ثلاثي الطور، راجعوا ظروف الموقع ولوحة الكهرباء مع متخصصي TBM قبل الشراء وأوكلوا التركيب إلى فني مؤهل.',
        },
      ],
    },
  ],
}

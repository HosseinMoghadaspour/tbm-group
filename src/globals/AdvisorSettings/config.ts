import type { GlobalConfig } from 'payload'
import { salesGroup } from '@/collections/adminGroups'

export const AdvisorSettings: GlobalConfig = {
  slug: 'advisor-settings',
  label: {
    fa: 'تنظیمات مشاور هوشمند',
    en: 'Smart Advisor settings',
    ar: 'إعدادات المستشار الذكي',
  },
  admin: {
    group: salesGroup,
    description: {
      fa: 'وزن‌ها و آستانه‌های موتور پیشنهاد. تغییر این اعداد فقط رفتار امتیازدهی را عوض می‌کند و هیچ‌گاه فیلترهای فنی یا ایمنی را دور نمی‌زند. جمع وزن‌ها به‌صورت خودکار نرمال می‌شود.',
      en: 'Recommendation engine weights and thresholds. These values only affect scoring; they never bypass technical or safety filters. Weights are normalised automatically.',
      ar: 'أوزان وحدود محرك التوصية. تؤثر هذه القيم على التقييم فقط ولا تتجاوز الفلاتر الفنية أو الأمنية. تُطبَّع الأوزان تلقائياً.',
    },
  },
  access: {
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'automaticRecommendationEnabled',
      type: 'checkbox',
      defaultValue: true,
      label: {
        fa: 'فعال بودن پیشنهاد خودکار',
        en: 'Enable automatic recommendation',
        ar: 'تفعيل التوصية التلقائية',
      },
      admin: {
        description: {
          fa: 'اگر خاموش باشد، مشاور فقط اطلاعات را جمع‌آوری می‌کند و محصولی را به‌صورت خودکار پیشنهاد نمی‌دهد.',
          en: 'When off, the advisor collects requirements but does not issue an automatic product recommendation.',
          ar: 'عند الإيقاف يجمع المستشار المتطلبات دون توصية تلقائية بالمنتج.',
        },
      },
    },
    {
      name: 'technicalFitThreshold',
      type: 'number',
      defaultValue: 85,
      min: 50,
      max: 100,
      required: true,
      label: {
        fa: 'حداقل Technical Fit برای پیشنهاد خودکار (%)',
        en: 'Minimum Technical Fit for automatic recommendation (%)',
        ar: 'الحد الأدنى لـ Technical Fit للتوصية التلقائية (%)',
      },
      admin: {
        description: {
          fa: 'پیشنهاد زیر این آستانه فقط «اولیه» است و باید توسط مهندس TBM تأیید شود. مقدار پیش‌فرض طبق سند طراحی ۸۵٪ است.',
          en: 'Candidates below this threshold stay preliminary and require TBM engineer approval. The design specification default is 85%.',
          ar: 'تبقى المرشحات دون هذا الحد أولية وتتطلب موافقة مهندس TBM. القيمة الافتراضية في التصميم 85%.',
        },
      },
    },
    {
      type: 'collapsible',
      label: {
        fa: 'وزن‌های Technical Fit',
        en: 'Technical Fit weights',
        ar: 'أوزان Technical Fit',
      },
      admin: {
        initCollapsed: false,
        description: {
          fa: 'جمع چهار وزن باید ۱۰۰ باشد؛ در غیر این صورت نسبت‌ها به‌صورت خودکار نرمال می‌شوند. این وزن‌ها فقط فاکتورهای فنیِ قابل رتبه‌بندی را می‌سنجند؛ فیلترهای سخت (فاز، تکنولوژی، بازه ولتاژ، محدودیت) همچنان قطعی هستند.',
          en: 'The four weights should total 100. Hard gates (phase, technology, voltage window and restrictions) remain absolute.',
          ar: 'يجب أن يكون مجموع الأوزان الأربعة 100. تبقى الفلاتر الصارمة مطلقة.',
        },
      },
      fields: [
        {
          name: 'technicalFitWeights',
          type: 'group',
          label: false,
          fields: [
            {
              name: 'capacity',
              type: 'number',
              defaultValue: 50,
              min: 0,
              max: 100,
              required: true,
              label: { fa: 'حاشیه ظرفیت', en: 'Capacity headroom', ar: 'هامش السعة' },
            },
            {
              name: 'voltage',
              type: 'number',
              defaultValue: 25,
              min: 0,
              max: 100,
              required: true,
              label: { fa: 'حاشیه بازه ولتاژ', en: 'Voltage-range margin', ar: 'هامش نطاق الجهد' },
            },
            {
              name: 'dataCompleteness',
              type: 'number',
              defaultValue: 15,
              min: 0,
              max: 100,
              required: true,
              label: { fa: 'کامل بودن مشخصات تأییدشده', en: 'Verified data completeness', ar: 'اكتمال البيانات المعتمدة' },
            },
            {
              name: 'technology',
              type: 'number',
              defaultValue: 10,
              min: 0,
              max: 100,
              required: true,
              label: { fa: 'تطابق تکنولوژی', en: 'Technology match', ar: 'مطابقة التقنية' },
            },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: {
        fa: 'وزن‌های امتیاز کل',
        en: 'Overall score weights',
        ar: 'أوزان الدرجة الإجمالية',
      },
      admin: {
        initCollapsed: true,
        description: {
          fa: 'فرمول سند طراحی: Technical Fit ۶۰٪، موجودی/تحویل ۱۵٪، خدمات/گارانتی ۱۰٪، تناسب بودجه ۱۰٪ و اولویت تجاری حداکثر ۵٪. اگر داده‌های موجودی، قیمت یا خدمات متصل نباشند، امتیاز کل فقط با پوشش حداقل ۸۰٪ نمایش داده می‌شود؛ در غیر این صورت «نامشخص» می‌ماند.',
          en: 'Design formula: Technical Fit 60%, inventory/delivery 15%, service/warranty 10%, budget fit 10% and commercial priority up to 5%. The overall score is shown only at 80% verified coverage.',
          ar: 'صيغة التصميم: Technical Fit 60%، المخزون/التسليم 15%، الخدمة/الضمان 10%، ملاءمة الميزانية 10%، والأولوية التجارية حتى 5%.',
        },
      },
      fields: [
        {
          name: 'overallWeights',
          type: 'group',
          label: false,
          fields: [
            {
              name: 'technical',
              type: 'number',
              defaultValue: 60,
              min: 0,
              max: 100,
              required: true,
              label: { fa: 'Technical Fit', en: 'Technical Fit', ar: 'Technical Fit' },
            },
            {
              name: 'inventory',
              type: 'number',
              defaultValue: 15,
              min: 0,
              max: 100,
              required: true,
              label: { fa: 'موجودی و تحویل', en: 'Inventory and delivery', ar: 'المخزون والتسليم' },
            },
            {
              name: 'service',
              type: 'number',
              defaultValue: 10,
              min: 0,
              max: 100,
              required: true,
              label: { fa: 'خدمات و گارانتی', en: 'Service and warranty', ar: 'الخدمة والضمان' },
            },
            {
              name: 'budget',
              type: 'number',
              defaultValue: 10,
              min: 0,
              max: 100,
              required: true,
              label: { fa: 'تناسب بودجه', en: 'Budget fit', ar: 'ملاءمة الميزانية' },
            },
            {
              name: 'commercial',
              type: 'number',
              defaultValue: 5,
              min: 0,
              max: 100,
              required: true,
              label: { fa: 'اولویت تجاری', en: 'Commercial priority', ar: 'الأولوية التجارية' },
            },
          ],
        },
      ],
    },
    {
      name: 'showProvisionalTiers',
      type: 'checkbox',
      defaultValue: true,
      label: {
        fa: 'نمایش گزینه اقتصادی و حرفه‌ای',
        en: 'Show economic and professional tiers',
        ar: 'عرض الخيار الاقتصادي والاحترافي',
      },
      admin: {
        description: {
          fa: 'وقتی قیمت لحظه‌ای متصل نیست، گزینه «اقتصادی» بر اساس کمترین ظرفیت واجد شرایط انتخاب می‌شود و در رابط کاربری با برچسب «قیمت تأییدنشده» نمایش داده می‌شود.',
          en: 'When live price is unavailable, the economic tier is based on the lowest qualified capacity and is labelled price-unverified in the UI.',
          ar: 'عند عدم توفر السعر المباشر، يُختار الخيار الاقتصادي وفق أقل سعة مؤهلة ويُوسم بأن السعر غير مؤكد.',
        },
      },
    },
  ],
}

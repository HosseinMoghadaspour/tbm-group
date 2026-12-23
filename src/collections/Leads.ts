import type { CollectionConfig } from 'payload'

import { authenticated } from '../access/authenticated'
import { salesGroup } from './adminGroups'
import { jalaliDateField } from '@/fields/jalaliDateField'

const leadStatusOptions = [
  { label: { fa: 'جدید', en: 'New', ar: 'جديد' }, value: 'new' },
  { label: { fa: 'تماس گرفته‌شده', en: 'Contacted', ar: 'تم التواصل' }, value: 'contacted' },
  { label: { fa: 'نیاز تأیید شده', en: 'Qualified', ar: 'مؤهل' }, value: 'qualified' },
  { label: { fa: 'پیش‌فاکتور آماده', en: 'Quotation prepared', ar: 'عرض سعر جاهز' }, value: 'quoted' },
  { label: { fa: 'در حال مذاکره', en: 'Negotiation', ar: 'تفاوض' }, value: 'negotiation' },
  { label: { fa: 'موفق (فروش انجام شد)', en: 'Won', ar: 'ناجح' }, value: 'won' },
  { label: { fa: 'از دست‌رفته', en: 'Lost', ar: 'خاسر' }, value: 'lost' },
  { label: { fa: 'پیگیری در آینده', en: 'Nurture / follow up later', ar: 'متابعة لاحقة' }, value: 'nurture' },
  { label: { fa: 'نامرتبط', en: 'Disqualified', ar: 'غير مؤهل' }, value: 'disqualified' },
  { label: { fa: 'بسته‌شده (قدیمی)', en: 'Closed (legacy)', ar: 'مغلق (قديم)' }, value: 'closed' },
]

const lossReasonOptions = [
  { label: { fa: 'قیمت / بودجه', en: 'Price / budget', ar: 'السعر / الميزانية' }, value: 'price' },
  { label: { fa: 'عدم تناسب فنی', en: 'Technical fit', ar: 'الملاءمة الفنية' }, value: 'technical_fit' },
  { label: { fa: 'موجودی / زمان تحویل', en: 'Availability / delivery', ar: 'التوفر / التسليم' }, value: 'availability' },
  { label: { fa: 'انتخاب رقیب', en: 'Competitor selected', ar: 'اختيار منافس' }, value: 'competitor' },
  { label: { fa: 'تعویق خرید', en: 'Purchase postponed', ar: 'تأجيل الشراء' }, value: 'timing' },
  { label: { fa: 'عدم پاسخ مشتری', en: 'No response', ar: 'لا رد' }, value: 'no_response' },
  { label: { fa: 'لغو توسط مشتری', en: 'Cancelled by customer', ar: 'ألغاه العميل' }, value: 'cancelled' },
  { label: { fa: 'سایر / نامشخص', en: 'Other / not specified', ar: 'أخرى / غير محدد' }, value: 'other' },
]

export const Leads: CollectionConfig = {
  slug: 'leads',
  labels: {
    singular: { fa: 'سرنخ فروش', en: 'Sales lead', ar: 'عميل محتمل' },
    plural: { fa: 'سرنخ‌های فروش', en: 'Sales leads', ar: 'العملاء المحتملون' },
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'phone', 'leadScore', 'status', 'assignedTo', 'nextFollowUpAt'],
    group: salesGroup,
    description: {
      fa: 'درخواست‌های مشتریان و قیف پیگیری فروش. وضعیت، امتیاز و پیگیری بعدی را به‌روز نگه دارید.',
      en: 'Customer enquiries and the sales follow-up pipeline. Keep status, score and next follow-up up to date.',
      ar: 'طلبات العملاء ومسار متابعة المبيعات. حدّث الحالة والدرجة والمتابعة التالية.',
    },
    listSearchableFields: ['name', 'phone', 'company', 'city'],
  },
  access: {
    // Public lead capture goes through hardened API routes with rate limiting,
    // validation and consent. The raw Payload REST create endpoint stays closed.
    create: authenticated,
    read: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: { fa: 'مشخصات مشتری', en: 'Customer details', ar: 'بيانات العميل' },
          fields: [
            {
              type: 'ui',
              name: 'leadIntegrationsBar',
              admin: {
                components: {
                  Field: '@/components/LeadIntegrations#LeadIntegrations',
                },
                disableListColumn: true,
              },
            },
            {
              type: 'ui',
              name: 'didarSyncPanel',
              admin: {
                components: {
                  Field: '@/components/DidarSyncPanel#DidarSyncPanel',
                },
                disableListColumn: true,
              },
            },
            {
              name: 'name',
              type: 'text',
              required: true,
              label: { fa: 'نام مشتری', en: 'Customer name', ar: 'اسم العميل' },
            },
            {
              name: 'phone',
              type: 'text',
              required: true,
              label: { fa: 'شماره تماس', en: 'Phone number', ar: 'رقم الهاتف' },
            },
            {
              name: 'email',
              type: 'email',
              label: { fa: 'ایمیل', en: 'Email', ar: 'البريد الإلكتروني' },
            },
            {
              name: 'company',
              type: 'text',
              label: { fa: 'نام شرکت', en: 'Company', ar: 'الشركة' },
            },
            {
              name: 'city',
              type: 'text',
              label: { fa: 'شهر', en: 'City', ar: 'المدينة' },
            },
            {
              name: 'customerType',
              type: 'text',
              label: { fa: 'نوع مشتری', en: 'Customer type', ar: 'نوع العميل' },
            },
            {
              name: 'message',
              type: 'textarea',
              label: { fa: 'متن پیام مشتری', en: 'Customer message', ar: 'رسالة العميل' },
            },
            {
              name: 'locale',
              type: 'select',
              options: [
                { label: 'فارسی', value: 'fa' },
                { label: 'English', value: 'en' },
                { label: 'العربية', value: 'ar' },
              ],
              defaultValue: 'fa',
              label: { fa: 'زبان درخواست', en: 'Request language', ar: 'لغة الطلب' },
              admin: {
                description: {
                  fa: 'زبانی که مشتری فرم را با آن پر کرده است.',
                  en: 'The language the customer used for the form.',
                  ar: 'اللغة التي استخدمها العميل في النموذج.',
                },
              },
            },
            {
              name: 'sourcePath',
              type: 'text',
              label: { fa: 'صفحه مبدأ درخواست', en: 'Source page', ar: 'صفحة المصدر' },
              admin: {
                description: {
                  fa: 'صفحه‌ای از سایت که مشتری فرم را از آن ارسال کرده است.',
                  en: 'The page the visitor submitted this form from.',
                  ar: 'الصفحة التي أرسل منها العميل النموذج.',
                },
              },
            },
            {
              type: 'collapsible',
              label: {
                fa: 'اتریبیوشن بازاریابی (خودکار)',
                en: 'Marketing attribution (automatic)',
                ar: 'إسناد التسويق (تلقائي)',
              },
              admin: {
                initCollapsed: false,
                description: {
                  fa: 'منبع، کمپین و صفحهٔ ورود مشتری که هنگام ارسال فرم به‌صورت خودکار ثبت می‌شود.',
                  en: 'Source, campaign and landing page captured automatically with the form.',
                  ar: 'المصدر والحملة وصفحة الهبوط المسجلة تلقائياً مع النموذج.',
                },
              },
              fields: [
                {
                  name: 'attributionSource',
                  type: 'text',
                  label: { fa: 'منبع', en: 'Source', ar: 'المصدر' },
                  admin: { readOnly: true },
                },
                {
                  name: 'attributionMedium',
                  type: 'text',
                  label: { fa: 'واسطه / نوع ترافیک', en: 'Medium', ar: 'الوسيط' },
                  admin: { readOnly: true },
                },
                {
                  name: 'attributionCampaign',
                  type: 'text',
                  label: { fa: 'کمپین', en: 'Campaign', ar: 'الحملة' },
                  admin: { readOnly: true },
                },
                {
                  name: 'landingPage',
                  type: 'text',
                  label: { fa: 'صفحه ورود', en: 'Landing page', ar: 'صفحة الهبوط' },
                  admin: { readOnly: true },
                },
                {
                  name: 'attribution',
                  type: 'json',
                  label: { fa: 'جزئیات اتریبیوشن', en: 'Attribution details', ar: 'تفاصيل الإسناد' },
                  admin: { readOnly: true },
                },
              ],
            },
          ],
        },
        {
          label: { fa: 'درخواست و فروش', en: 'Request and sales', ar: 'الطلب والمبيعات' },
          fields: [
            {
              name: 'requestType',
              type: 'text',
              label: { fa: 'نوع درخواست', en: 'Request type', ar: 'نوع الطلب' },
            },
            {
              name: 'productCategory',
              type: 'text',
              label: { fa: 'دسته محصول موردنظر', en: 'Product category', ar: 'فئة المنتج' },
            },
            {
              name: 'budget',
              type: 'text',
              label: { fa: 'بودجه اعلام‌شده', en: 'Budget', ar: 'الميزانية' },
            },
            {
              name: 'purchaseTimeframe',
              type: 'text',
              label: { fa: 'بازه زمانی خرید', en: 'Purchase timeframe', ar: 'الإطار الزمني للشراء' },
            },
            {
              name: 'urgency',
              type: 'text',
              label: { fa: 'فوریت درخواست', en: 'Urgency', ar: 'مدى الإلحاح' },
            },
            {
              name: 'wonSku',
              type: 'text',
              label: { fa: 'کد کالای خریداری‌شده (SKU)', en: 'Purchased SKU', ar: 'رمز المنتج المشترى' },
              admin: {
                description: {
                  fa: 'فقط پس از قطعی‌شدن فروش، کد کالای تأییدشده را وارد کنید.',
                  en: 'Enter the exact approved SKU only after the sale is confirmed.',
                  ar: 'أدخل رمز المنتج المعتمد فقط بعد تأكيد البيع.',
                },
              },
            },
            {
              name: 'lossReason',
              type: 'select',
              label: { fa: 'دلیل از دست رفتن', en: 'Loss reason', ar: 'سبب الخسارة' },
              options: lossReasonOptions,
              admin: {
                description: {
                  fa: 'وقتی سرنخ «از دست‌رفته» می‌شود دلیل را ثبت کنید؛ در گزارش‌های فروش استفاده می‌شود.',
                  en: 'Record a reason when a lead is marked Lost. Used in sales reporting.',
                  ar: 'سجّل السبب عند وسم العميل بالخسارة. يُستخدم في تقارير المبيعات.',
                },
              },
            },
            {
              name: 'salesNotes',
              type: 'textarea',
              label: { fa: 'یادداشت داخلی فروش', en: 'Internal sales notes', ar: 'ملاحظات المبيعات الداخلية' },
              admin: {
                description: {
                  fa: 'یادداشت پیگیری برای تیم فروش. رمز عبور یا اطلاعات حساس ذخیره نکنید.',
                  en: 'Internal follow-up notes. Do not store passwords or sensitive personal data.',
                  ar: 'ملاحظات متابعة داخلية. لا تخزّن كلمات المرور أو بيانات شخصية حساسة.',
                },
              },
            },
            {
              type: 'collapsible',
              label: {
                fa: 'پیشنهاد مشاور هوشمند (خودکار)',
                en: 'Smart Advisor recommendation (automatic)',
                ar: 'توصية المستشار الذكي (تلقائي)',
              },
              admin: {
                initCollapsed: false,
                description: {
                  fa: 'این مقادیر هنگام ثبت درخواست توسط موتور مشاور به‌صورت خودکار پر می‌شوند و برای پیگیری فروش قابل ویرایش نیستند.',
                  en: 'Filled automatically by the advisor engine when the request is created; read-only for sales follow-up.',
                  ar: 'تُملأ تلقائياً عند إنشاء الطلب؛ للقراءة فقط في متابعة المبيعات.',
                },
              },
              fields: [
                {
                  name: 'recommendedSku',
                  type: 'text',
                  label: { fa: 'SKU پیشنهادی', en: 'Recommended SKU', ar: 'SKU الموصى به' },
                  admin: { readOnly: true },
                },
                {
                  name: 'recommendedProduct',
                  type: 'text',
                  label: { fa: 'محصول پیشنهادی', en: 'Recommended product', ar: 'المنتج الموصى به' },
                  admin: { readOnly: true },
                },
                {
                  name: 'recommendationTier',
                  type: 'select',
                  label: { fa: 'سطح پیشنهاد', en: 'Recommendation tier', ar: 'مستوى التوصية' },
                  options: [
                    { label: { fa: 'پیشنهاد اصلی', en: 'Main recommendation', ar: 'التوصية الرئيسية' }, value: 'recommended' },
                    { label: { fa: 'گزینه اقتصادی', en: 'Economic option', ar: 'الخيار الاقتصادي' }, value: 'economic' },
                    { label: { fa: 'گزینه حرفه‌ای', en: 'Professional option', ar: 'الخيار الاحترافي' }, value: 'professional' },
                    { label: { fa: 'اولیه / نیازمند بررسی', en: 'Preliminary / needs review', ar: 'أولي / يحتاج مراجعة' }, value: 'preliminary' },
                  ],
                  admin: { readOnly: true },
                },
                {
                  name: 'recommendationScore',
                  type: 'number',
                  min: 0,
                  max: 100,
                  label: { fa: 'امتیاز پیشنهاد (%)', en: 'Recommendation score (%)', ar: 'درجة التوصية (%)' },
                  admin: { readOnly: true },
                },
                {
                  name: 'recommendationConfidence',
                  type: 'number',
                  min: 0,
                  max: 100,
                  label: { fa: 'اطمینان پیشنهاد (%)', en: 'Recommendation confidence (%)', ar: 'ثقة التوصية (%)' },
                  admin: { readOnly: true },
                },
                {
                  name: 'recommendationSummary',
                  type: 'textarea',
                  label: { fa: 'خلاصه دلیل پیشنهاد', en: 'Recommendation summary', ar: 'ملخص سبب التوصية' },
                  admin: { readOnly: true },
                },
                {
                  name: 'alternativeProducts',
                  type: 'textarea',
                  label: { fa: 'گزینه‌های جایگزین', en: 'Alternative products', ar: 'منتجات بديلة' },
                  admin: { readOnly: true },
                },
              ],
            },
          ],
        },
        {
          label: { fa: 'اطلاعات فنی مشاور', en: 'Advisor technical data', ar: 'بيانات المستشار الفنية' },
          fields: [
            {
              type: 'collapsible',
              label: { fa: 'مشخصات فنی و پیشنهادها', en: 'Technical profile and recommendations', ar: 'الملف الفني والتوصيات' },
              admin: {
                initCollapsed: false,
                description: {
                  fa: 'خروجی مشاور هوشمند برای بررسی تیم فنی. معمولاً برای پیگیری فروش لازم نیست.',
                  en: 'Smart advisor output for the technical team. Usually not needed for sales follow-up.',
                  ar: 'مخرجات المستشار الذكي للفريق الفني. عادةً غير مطلوبة لمتابعة المبيعات.',
                },
              },
              fields: [
                {
                  name: 'technicalProfile',
                  type: 'json',
                  label: { fa: 'مشخصات مهندسی', en: 'Engineering profile', ar: 'الملف الهندسي' },
                  admin: {
                    description: {
                      fa: 'نیازمندی‌های ساختاریافته‌ای که از گفتگوی مشاور استخراج شده است.',
                      en: 'Structured requirements extracted from the advisor conversation.',
                      ar: 'متطلبات منظمة مستخرجة من محادثة المستشار.',
                    },
                  },
                },
                {
                  name: 'recommendations',
                  type: 'json',
                  label: { fa: 'پیشنهادهای فنی', en: 'Technical recommendations', ar: 'التوصيات الفنية' },
                  admin: {
                    description: {
                      fa: 'فقط تطبیق‌های تأییدشده SKU؛ موجودی و قیمت تا اتصال ERP تأیید نشده است.',
                      en: 'Only verified SKU matches; inventory and price remain unconfirmed until ERP integration.',
                      ar: 'مطابقات SKU المعتمدة فقط؛ المخزون والسعر غير مؤكدين حتى ربط ERP.',
                    },
                  },
                },
                {
                  name: 'conversationSessionId',
                  type: 'text',
                  label: { fa: 'شناسه گفتگوی مشاور', en: 'Advisor conversation session', ar: 'معرف محادثة المستشار' },
                },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'leadScore',
      type: 'text',
      defaultValue: 'INFORMATION',
      label: { fa: 'دسته‌بندی هوش مصنوعی', en: 'AI lead classification', ar: 'تصنيف الذكاء الاصطناعي' },
      admin: { position: 'sidebar', description: 'HOT / WARM / TECHNICAL / INFORMATION' },
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      label: { fa: 'مرحله فروش', en: 'Sales stage', ar: 'مرحلة البيع' },
      options: leadStatusOptions,
      admin: {
        position: 'sidebar',
        description: {
          fa: 'مرحله فعلی سرنخ در قیف فروش. مقادیر «بسته‌شده» فقط برای سوابق قدیمی است.',
          en: 'Current pipeline stage. “Closed” is retained for legacy records only.',
          ar: 'المرحلة الحالية في مسار المبيعات. «مغلق» للسجلات القديمة فقط.',
        },
      },
    },
    {
      name: 'assignedTo',
      type: 'relationship',
      relationTo: 'users',
      label: { fa: 'مسئول پیگیری', en: 'Assigned sales owner', ar: 'مسؤول المتابعة' },
      admin: {
        position: 'sidebar',
        description: {
          fa: 'کاربری از تیم فروش که پیگیری این سرنخ با اوست.',
          en: 'The sales team member responsible for this lead.',
          ar: 'عضو فريق المبيعات المسؤول عن هذا العميل.',
        },
      },
    },
    jalaliDateField({
      name: 'nextFollowUpAt',
      type: 'date',
      label: { fa: 'پیگیری بعدی', en: 'Next follow-up', ar: 'المتابعة التالية' },
      admin: {
        position: 'sidebar',
        description: {
          fa: 'تاریخ و ساعتی که تیم فروش باید دوباره با مشتری تماس بگیرد.',
          en: 'When the sales team should contact this lead again.',
          ar: 'متى يجب أن يتواصل فريق المبيعات مع العميل مجدداً.',
        },
        date: { pickerAppearance: 'dayAndTime' },
      },
    }),
    jalaliDateField({
      name: 'closedAt',
      type: 'date',
      label: { fa: 'زمان ثبت نتیجه', en: 'Outcome recorded at', ar: 'وقت تسجيل النتيجة' },
      admin: {
        position: 'sidebar',
        description: {
          fa: 'هنگام انتخاب وضعیت موفق، از دست‌رفته یا نامرتبط ثبت می‌شود.',
          en: 'Set when the lead is marked Won, Lost or Disqualified.',
          ar: 'يُسجّل عند وسم العميل بالنصر أو الخسارة أو عدم التأهيل.',
        },
        date: { pickerAppearance: 'dayAndTime' },
      },
    }),
    jalaliDateField({
      name: 'contactConsentAt',
      type: 'date',
      label: { fa: 'زمان رضایت تماس', en: 'Contact consent captured at', ar: 'وقت الحصول على الموافقة' },
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: {
          fa: 'زمانی که مشتری اجازه تماس را در فرم ثبت کرده است.',
          en: 'When the customer consented to be contacted.',
          ar: 'متى وافق العميل على التواصل.',
        },
      },
    }),
    {
      type: 'collapsible',
      label: {
        fa: 'یکپارچه‌سازی تلفنچی',
        en: 'Telefonchi integration',
        ar: 'تكامل تلفنچي',
      },
      admin: {
        initCollapsed: true,
        description: {
          fa: 'شناسه‌ها و وضعیت همگام‌سازی خودکار تماس‌ها با تلفنچی.',
          en: 'Automatic call sync identifiers and status for Telefonchi.',
          ar: 'معرفات وحالة المزامنة التلقائية للمكالمات مع تلفنچي.',
        },
      },
      fields: [
        {
          name: 'telefonchiLastRequestId',
          type: 'text',
          label: { fa: 'آخرین درخواست تماس سریع', en: 'Last click-to-call request', ar: 'آخر طلب اتصال' },
          admin: { readOnly: true },
        },
        {
          name: 'telefonchiLastCallId',
          type: 'text',
          label: { fa: 'آخرین تماس تلفنچی', en: 'Last Telefonchi call', ar: 'آخر مكالمة تلفنچي' },
          admin: { readOnly: true },
        },
        jalaliDateField({
          name: 'telefonchiLastCallAt',
          type: 'date',
          label: { fa: 'زمان آخرین تماس', en: 'Last call at', ar: 'وقت آخر مكالمة' },
          admin: { readOnly: true },
        }),
        {
          name: 'telefonchiLastCallStatus',
          type: 'text',
          label: { fa: 'وضعیت آخرین تماس', en: 'Last call status', ar: 'حالة آخر مكالمة' },
          admin: { readOnly: true },
        },
      ],
    },
    {
      type: 'collapsible',
      label: {
        fa: 'یکپارچه‌سازی دیدار (مسیر پشتیبان)',
        en: 'Didar integration (manual fallback)',
        ar: 'تكامل دیدار (مسار احتياطي)',
      },
      admin: {
        initCollapsed: true,
        description: {
          fa: 'اگر تلفنچی نتوانست سرنخ را در دیدار ثبت کند، از پنل بالای همین صفحه دکمهٔ «ثبت در دیدار» را بزنید. قبل از ایجاد، دیدار بر اساس کد TBM، شماره و ایمیل جستجو می‌شود و رکورد تکراری ساخته نمی‌شود.',
          en: 'If Telefonchi could not register the lead in Didar, use the “Register in Didar” button at the top of this page. Didar is searched by TBM code, phone and email before writing, so no duplicate record is created.',
          ar: 'إذا لم يتمكن تلفنچي من تسجيل العميل في دیدار، استخدم زر «التسجيل في دیدار» أعلى الصفحة. يتم البحث في دیدار بالرمز TBM والهاتف والبريد قبل الكتابة، لذلك لا يُنشأ سجل مكرر.',
        },
      },
      fields: [
        {
          name: 'didarContactId',
          type: 'text',
          label: { fa: 'شناسه مخاطب در دیدار', en: 'Didar contact id', ar: 'معرف جهة الاتصال في دیدار' },
          admin: { readOnly: true },
        },
        {
          name: 'didarDealId',
          type: 'text',
          label: { fa: 'شناسه معامله در دیدار', en: 'Didar deal id', ar: 'معرف الصفقة في دیدار' },
          admin: { readOnly: true },
        },
        {
          name: 'didarCustomerCode',
          type: 'text',
          label: { fa: 'کد مشتری TBM', en: 'TBM customer code', ar: 'رمز العميل TBM' },
          admin: {
            readOnly: true,
            description: {
              fa: 'شناسهٔ یکتای همین سرنخ در دیدار (TBM-<id>) که برای جلوگیری از تکرار استفاده می‌شود.',
              en: 'Stable Didar key for this lead (TBM-<id>) used to prevent duplicates.',
              ar: 'مفتاح ثابت لهذا العميل في دیدار (TBM-<id>) لمنع التكرار.',
            },
          },
        },
        {
          name: 'didarSyncStatus',
          type: 'select',
          defaultValue: 'not_synced',
          label: { fa: 'وضعیت ثبت در دیدار', en: 'Didar sync status', ar: 'حالة المزامنة مع دیدار' },
          options: [
            { label: { fa: 'ثبت نشده', en: 'Not synced', ar: 'لم تتم المزامنة' }, value: 'not_synced' },
            { label: { fa: 'ثبت شد', en: 'Synced', ar: 'تمت المزامنة' }, value: 'synced' },
            { label: { fa: 'ثبت شد با هشدار', en: 'Synced with warnings', ar: 'تمت مع تحذيرات' }, value: 'partial' },
            { label: { fa: 'خطا', en: 'Failed', ar: 'فشل' }, value: 'failed' },
          ],
          admin: { readOnly: true },
        },
        jalaliDateField({
          name: 'didarSyncedAt',
          type: 'date',
          label: { fa: 'زمان آخرین ثبت', en: 'Last Didar sync', ar: 'آخر مزامنة مع دیدار' },
          admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
        }),
        {
          name: 'didarLastAction',
          type: 'text',
          label: { fa: 'آخرین عملیات', en: 'Last action', ar: 'آخر إجراء' },
          admin: { readOnly: true },
        },
        {
          name: 'didarLastError',
          type: 'textarea',
          label: { fa: 'آخرین هشدار / خطا', en: 'Last warning / error', ar: 'آخر تحذير / خطأ' },
          admin: { readOnly: true },
        },
      ],
    },
  ],
  hooks: {
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation === 'create') {
          const { enqueueLeadCreated } = await import('@/queues/queue')
          try {
            await enqueueLeadCreated({
              id: String(doc.id),
              name: doc.name,
              phone: doc.phone,
              locale: doc.locale,
              leadScore: doc.leadScore,
              requestType: doc.requestType,
              productCategory: doc.productCategory,
              urgency: doc.urgency,
            })
          } catch (err) {
            req.payload.logger.error({ err, msg: 'Failed to enqueue lead-created job' })
          }
        }
      },
    ],
  },
}

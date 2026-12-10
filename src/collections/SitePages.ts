import { revalidatePath } from 'next/cache'
import type { CollectionConfig, Field } from 'payload'
import { authenticated } from '@/access/authenticated'
import { websiteGroup } from './adminGroups'

const label = (fa: string, en: string, ar: string) => ({ fa, en, ar })

const pageTypes = [
  { label: label('صفحه بازاریابی', 'Marketing page', 'صفحة تسويق'), value: 'marketing' },
  { label: label('صفحه پرسش‌های متداول', 'FAQ page', 'صفحة الأسئلة الشائعة'), value: 'faq' },
  { label: label('صفحه تماس', 'Contact page', 'صفحة الاتصال'), value: 'contact' },
]

const onlyFor = (pageType: string) => (data: unknown) =>
  (data as { pageType?: string } | null)?.pageType === pageType

const localizedContent: Field = {
  name: 'content',
  type: 'group',
  localized: true,
  label: label('محتوای صفحه', 'Page content', 'محتوى الصفحة'),
  admin: {
    description: {
      fa: 'فقط بخش‌های مرتبط با نوع صفحه نمایش داده می‌شوند تا فرم ساده بماند. برای ترجمه، زبان محتوا را از بالای فرم تغییر دهید.',
      en: 'Only sections that match the selected page template are shown. Use the content locale selector to translate.',
      ar: 'تظهر فقط الأقسام المرتبطة بقالب الصفحة المحدد. استخدم محدد لغة المحتوى للترجمة.',
    },
  },
  fields: [
    { name: 'eyebrow', type: 'text', label: label('متن بالای عنوان', 'Eyebrow', 'النص العلوي') },
    {
      name: 'title',
      type: 'text',
      required: true,
      label: label('عنوان صفحه', 'Page title', 'عنوان الصفحة'),
    },
    { name: 'intro', type: 'textarea', label: label('مقدمه', 'Introduction', 'المقدمة') },
    {
      name: 'image',
      type: 'text',
      label: label('آدرس تصویر شاخص', 'Hero image URL', 'رابط صورة الواجهة'),
      admin: {
        description: {
          fa: 'آدرس کامل و امن (https) تصویر را وارد کنید.',
          en: 'Paste a public HTTPS image URL.',
          ar: 'ألصق رابط صورة عاماً عبر HTTPS.',
        },
      },
    },
    { name: 'primaryCta', type: 'text', label: label('متن دکمه اصلی', 'Primary button label', 'نص الزر الرئيسي') },
    {
      name: 'secondaryCta',
      type: 'text',
      label: label('متن دکمه دوم', 'Secondary button label', 'نص الزر الثانوي'),
    },

    {
      type: 'collapsible',
      label: label('محتوای صفحات بازاریابی', 'Marketing page content', 'محتوى صفحة التسويق'),
      admin: {
        initCollapsed: false,
        condition: onlyFor('marketing'),
        description: {
          fa: 'معرفی، نکات کلیدی، کارت‌ها و بخش پایانی صفحات بازاریابی.',
          en: 'Introduction, highlights, cards and the closing section of marketing pages.',
          ar: 'المقدمة والنقاط الرئيسية والبطاقات والقسم الختامي لصفحات التسويق.',
        },
      },
      fields: [
        { name: 'introTitle', type: 'text', label: label('عنوان بخش معرفی', 'Introduction section title', 'عنوان قسم المقدمة') },
        {
          name: 'introBody',
          type: 'array',
          label: label('پاراگراف‌های معرفی', 'Introduction paragraphs', 'فقرات المقدمة'),
          labels: {
            singular: label('پاراگراف', 'Paragraph', 'فقرة'),
            plural: label('پاراگراف‌ها', 'Paragraphs', 'الفقرات'),
          },
          admin: {
            initCollapsed: true,
            components: { RowLabel: '@/components/AdminRowLabel#TextRowLabel' },
          },
          fields: [{ name: 'text', type: 'textarea', required: true, label: label('متن پاراگراف', 'Paragraph text', 'نص الفقرة') }],
        },
        {
          name: 'highlights',
          type: 'array',
          label: label('نکات کلیدی', 'Highlights', 'النقاط الرئيسية'),
          labels: {
            singular: label('نکته کلیدی', 'Highlight', 'نقطة رئيسية'),
            plural: label('نکات کلیدی', 'Highlights', 'النقاط الرئيسية'),
          },
          admin: {
            initCollapsed: true,
            components: { RowLabel: '@/components/AdminRowLabel#TitleRowLabel' },
          },
          fields: [
            { name: 'title', type: 'text', required: true, label: label('عنوان', 'Title', 'العنوان') },
            { name: 'description', type: 'textarea', required: true, label: label('توضیح', 'Description', 'الوصف') },
          ],
        },
        { name: 'cardsTitle', type: 'text', label: label('عنوان بخش کارت‌ها', 'Cards section title', 'عنوان قسم البطاقات') },
        { name: 'cardsIntro', type: 'textarea', label: label('توضیح بخش کارت‌ها', 'Cards section description', 'وصف قسم البطاقات') },
        {
          name: 'cards',
          type: 'array',
          label: label('کارت‌های محتوا', 'Content cards', 'بطاقات المحتوى'),
          labels: {
            singular: label('کارت', 'Card', 'بطاقة'),
            plural: label('کارت‌ها', 'Cards', 'البطاقات'),
          },
          admin: {
            initCollapsed: true,
            components: { RowLabel: '@/components/AdminRowLabel#TitleRowLabel' },
          },
          fields: [
            { name: 'title', type: 'text', required: true, label: label('عنوان کارت', 'Card title', 'عنوان البطاقة') },
            { name: 'description', type: 'textarea', required: true, label: label('توضیح کارت', 'Card description', 'وصف البطاقة') },
            { name: 'image', type: 'text', label: label('آدرس تصویر', 'Image URL', 'رابط الصورة') },
            { name: 'href', type: 'text', label: label('آدرس لینک', 'Link URL', 'رابط التوجيه') },
            { name: 'tag', type: 'text', label: label('برچسب', 'Tag', 'الوسم') },
          ],
        },
        { name: 'closingTitle', type: 'text', label: label('عنوان بخش پایانی', 'Closing section title', 'عنوان القسم الختامي') },
        { name: 'closingText', type: 'textarea', label: label('متن بخش پایانی', 'Closing section text', 'نص القسم الختامي') },
        { name: 'ctaTitle', type: 'text', label: label('عنوان فراخوان اقدام', 'CTA title', 'عنوان الدعوة لاتخاذ إجراء') },
        { name: 'ctaText', type: 'textarea', label: label('توضیح فراخوان اقدام', 'CTA description', 'وصف الدعوة لاتخاذ إجراء') },
        { name: 'ctaLabel', type: 'text', label: label('متن دکمه فراخوان', 'CTA button label', 'نص زر الدعوة') },
      ],
    },

    {
      type: 'collapsible',
      label: label('محتوای صفحه پرسش‌های متداول', 'FAQ page content', 'محتوى صفحة الأسئلة الشائعة'),
      admin: {
        initCollapsed: false,
        condition: onlyFor('faq'),
        description: {
          fa: 'پرسش‌ها و گروه‌بندی آن‌ها برای صفحه سوالات متداول.',
          en: 'Questions and their groups for the FAQ page.',
          ar: 'الأسئلة ومجموعاتها لصفحة الأسئلة الشائعة.',
        },
      },
      fields: [
        { name: 'faqEyebrow', type: 'text', label: label('متن بالای عنوان پرسش‌ها', 'FAQ eyebrow', 'النص العلوي للأسئلة') },
        { name: 'faqTitle', type: 'text', label: label('عنوان بخش پرسش‌ها', 'FAQ section title', 'عنوان قسم الأسئلة') },
        {
          name: 'faqs',
          type: 'array',
          label: label('پرسش‌های متداول', 'Frequently asked questions', 'الأسئلة الشائعة'),
          labels: {
            singular: label('پرسش', 'Question', 'سؤال'),
            plural: label('پرسش‌ها', 'Questions', 'الأسئلة'),
          },
          admin: {
            initCollapsed: true,
            components: { RowLabel: '@/components/AdminRowLabel#QuestionRowLabel' },
          },
          fields: [
            { name: 'question', type: 'text', required: true, label: label('پرسش', 'Question', 'السؤال') },
            { name: 'answer', type: 'textarea', required: true, label: label('پاسخ', 'Answer', 'الجواب') },
          ],
        },
        {
          name: 'faqGroups',
          type: 'array',
          label: label('گروه‌های پرسش', 'FAQ groups', 'مجموعات الأسئلة'),
          labels: {
            singular: label('گروه پرسش', 'FAQ group', 'مجموعة أسئلة'),
            plural: label('گروه‌های پرسش', 'FAQ groups', 'مجموعات الأسئلة'),
          },
          admin: {
            initCollapsed: true,
            components: { RowLabel: '@/components/AdminRowLabel#TitleRowLabel' },
          },
          fields: [
            { name: 'title', type: 'text', required: true, label: label('عنوان گروه', 'Group title', 'عنوان المجموعة') },
            {
              name: 'items',
              type: 'array',
              label: label('پرسش‌های گروه', 'Questions in this group', 'أسئلة المجموعة'),
              labels: {
                singular: label('پرسش', 'Question', 'سؤال'),
                plural: label('پرسش‌ها', 'Questions', 'الأسئلة'),
              },
              admin: {
                initCollapsed: true,
                components: { RowLabel: '@/components/AdminRowLabel#QuestionRowLabel' },
              },
              fields: [
                { name: 'question', type: 'text', required: true, label: label('پرسش', 'Question', 'السؤال') },
                { name: 'answer', type: 'textarea', required: true, label: label('پاسخ', 'Answer', 'الجواب') },
              ],
            },
          ],
        },
      ],
    },

    {
      type: 'collapsible',
      label: label('محتوای صفحه تماس', 'Contact page content', 'محتوى صفحة الاتصال'),
      admin: {
        initCollapsed: false,
        condition: onlyFor('contact'),
        description: {
          fa: 'راه‌های ارتباطی، آدرس، نقشه و فرم درخواست صفحه تماس.',
          en: 'Contact channels, address, map and request form for the contact page.',
          ar: 'قنوات التواصل والعنوان والخريطة ونموذج الطلب لصفحة الاتصال.',
        },
      },
      fields: [
        { name: 'homeLabel', type: 'text', label: label('عنوان مسیر صفحه اصلی', 'Breadcrumb: home', 'مسار: الرئيسية') },
        {
          name: 'benefits',
          type: 'array',
          label: label('مزایای تماس', 'Contact benefits', 'مزايا التواصل'),
          labels: {
            singular: label('مزیت', 'Benefit', 'ميزة'),
            plural: label('مزایا', 'Benefits', 'المزايا'),
          },
          admin: {
            initCollapsed: true,
            components: { RowLabel: '@/components/AdminRowLabel#TitleRowLabel' },
          },
          fields: [
            { name: 'title', type: 'text', required: true, label: label('عنوان', 'Title', 'العنوان') },
            { name: 'description', type: 'textarea', required: true, label: label('توضیح', 'Description', 'الوصف') },
          ],
        },
        { name: 'waysEyebrow', type: 'text', label: label('متن بالای راه‌های ارتباطی', 'Contact channels eyebrow', 'النص العلوي لقنوات التواصل') },
        { name: 'waysTitle', type: 'text', label: label('عنوان راه‌های ارتباطی', 'Contact channels title', 'عنوان قنوات التواصل') },
        { name: 'email', type: 'text', label: label('برچسب ایمیل', 'Email label', 'تسمية البريد') },
        { name: 'phone', type: 'text', label: label('برچسب تلفن', 'Phone label', 'تسمية الهاتف') },
        { name: 'fax', type: 'text', label: label('برچسب فکس', 'Fax label', 'تسمية الفاكس') },
        { name: 'sellers', type: 'text', label: label('برچسب فروش', 'Sales contact label', 'تسمية المبيعات') },
        { name: 'afterSales', type: 'text', label: label('برچسب خدمات پس از فروش', 'After-sales label', 'تسمية ما بعد البيع') },
        { name: 'emergency', type: 'text', label: label('برچسب تماس اضطراری', 'Emergency contact label', 'تسمية الاتصال الطارئ') },
        { name: 'headOffice', type: 'text', label: label('برچسب دفتر مرکزی', 'Head office label', 'تسمية المكتب الرئيسي') },
        { name: 'address', type: 'textarea', label: label('آدرس دفتر', 'Office address', 'عنوان المكتب') },
        {
          name: 'contactDetails',
          type: 'group',
          label: label('شماره‌ها و ایمیل‌های تماس', 'Phone numbers and email addresses', 'أرقام الهاتف وعناوين البريد'),
          fields: [
            { name: 'emailMain', type: 'text', label: label('ایمیل اصلی', 'Main email', 'البريد الرئيسي') },
            { name: 'emailSales', type: 'text', label: label('ایمیل فروش', 'Sales email', 'بريد المبيعات') },
            { name: 'emailManager', type: 'text', label: label('ایمیل مدیر فروش', 'Sales manager email', 'بريد مدير المبيعات') },
            { name: 'phoneTehran', type: 'text', label: label('تلفن تهران', 'Tehran phone', 'هاتف طهران') },
            { name: 'phoneDezful', type: 'text', label: label('تلفن دزفول', 'Dezful phone', 'هاتف دزفول') },
            { name: 'phoneFax', type: 'text', label: label('شماره فکس', 'Fax number', 'رقم الفاكس') },
            { name: 'phoneSalesPrimary', type: 'text', label: label('تلفن فروش اصلی', 'Primary sales phone', 'هاتف المبيعات الرئيسي') },
            { name: 'phoneSalesSecondary', type: 'text', label: label('تلفن فروش دوم', 'Secondary sales phone', 'هاتف المبيعات الثانوي') },
            { name: 'phoneAfterSales', type: 'text', label: label('تلفن خدمات پس از فروش', 'After-sales phone', 'هاتف ما بعد البيع') },
            { name: 'phoneEmergency', type: 'text', label: label('تلفن اضطراری', 'Emergency phone', 'هاتف الطوارئ') },
          ],
        },
        { name: 'mapTitle', type: 'text', label: label('عنوان نقشه', 'Map title', 'عنوان الخريطة') },
        { name: 'mapCta', type: 'text', label: label('متن دکمه نقشه', 'Map button label', 'نص زر الخريطة') },
        { name: 'requestEyebrow', type: 'text', label: label('متن بالای فرم درخواست', 'Request form eyebrow', 'النص العلوي لنموذج الطلب') },
        { name: 'requestTitle', type: 'text', label: label('عنوان فرم درخواست', 'Request form title', 'عنوان نموذج الطلب') },
        { name: 'requestText', type: 'textarea', label: label('توضیح فرم درخواست', 'Request form description', 'وصف نموذج الطلب') },
        { name: 'formSideTitle', type: 'text', label: label('عنوان کنار فرم', 'Form sidebar title', 'عنوان جانب النموذج') },
        {
          name: 'formSideItems',
          type: 'array',
          label: label('موارد کنار فرم', 'Form sidebar items', 'عناصر جانب النموذج'),
          labels: {
            singular: label('مورد', 'Item', 'عنصر'),
            plural: label('موارد', 'Items', 'العناصر'),
          },
          admin: {
            initCollapsed: true,
            components: { RowLabel: '@/components/AdminRowLabel#TitleRowLabel' },
          },
          fields: [
            { name: 'title', type: 'text', required: true, label: label('عنوان', 'Title', 'العنوان') },
            { name: 'description', type: 'textarea', required: true, label: label('توضیح', 'Description', 'الوصف') },
          ],
        },
        {
          name: 'facts',
          type: 'array',
          label: label('آمار شرکت', 'Company facts', 'حقائق الشركة'),
          labels: {
            singular: label('آمار', 'Fact', 'حقيقة'),
            plural: label('آمارها', 'Facts', 'الحقائق'),
          },
          admin: {
            initCollapsed: true,
            components: { RowLabel: '@/components/AdminRowLabel#TitleRowLabel' },
          },
          fields: [
            { name: 'value', type: 'text', required: true, label: label('مقدار', 'Value', 'القيمة') },
            { name: 'label', type: 'text', required: true, label: label('برچسب', 'Label', 'التسمية') },
          ],
        },
        {
          name: 'contactFaq',
          type: 'array',
          label: label('پرسش‌های صفحه تماس', 'Contact page FAQ', 'أسئلة صفحة الاتصال'),
          labels: {
            singular: label('پرسش', 'Question', 'سؤال'),
            plural: label('پرسش‌ها', 'Questions', 'الأسئلة'),
          },
          admin: {
            initCollapsed: true,
            components: { RowLabel: '@/components/AdminRowLabel#QuestionRowLabel' },
          },
          fields: [
            { name: 'q', type: 'text', required: true, label: label('پرسش', 'Question', 'السؤال') },
            { name: 'a', type: 'textarea', required: true, label: label('پاسخ', 'Answer', 'الجواب') },
          ],
        },
      ],
    },

    {
      type: 'collapsible',
      label: label('تنظیمات سئو (SEO)', 'SEO settings', 'إعدادات SEO'),
      admin: { initCollapsed: true },
      fields: [
        { name: 'metaTitle', type: 'text', label: label('عنوان سئو', 'SEO title', 'عنوان SEO') },
        { name: 'metaDescription', type: 'textarea', label: label('توضیحات سئو', 'SEO description', 'وصف SEO') },
        {
          name: 'metaKeywords',
          type: 'array',
          label: label('کلیدواژه‌های سئو', 'SEO keywords', 'كلمات SEO'),
          labels: {
            singular: label('کلیدواژه', 'Keyword', 'كلمة مفتاحية'),
            plural: label('کلیدواژه‌ها', 'Keywords', 'كلمات مفتاحية'),
          },
          admin: {
            initCollapsed: true,
            components: { RowLabel: '@/components/AdminRowLabel#TextRowLabel' },
          },
          fields: [{ name: 'keyword', type: 'text', required: true, label: label('کلیدواژه', 'Keyword', 'كلمة مفتاحية') }],
        },
      ],
    },
  ],
}

export const SitePages: CollectionConfig = {
  slug: 'site-pages',
  labels: {
    singular: { fa: 'صفحه وب‌سایت', en: 'Website page', ar: 'صفحة الموقع' },
    plural: { fa: 'صفحات وب‌سایت', en: 'Website pages', ar: 'صفحات الموقع' },
  },
  admin: {
    useAsTitle: 'slug',
    group: websiteGroup,
    defaultColumns: ['slug', 'pageType', 'updatedAt'],
    components: {
      edit: {
        beforeDocumentControls: ['@/components/AIGenerate#AIGenerateButton'],
      },
    },
    listSearchableFields: ['slug'],
    description: {
      fa: 'محتوای صفحه‌های درباره ما، محصولات، خدمات، کاربردها، پرسش‌های متداول و تماس. برای ترجمه، زبان محتوا را از بالای فرم تغییر دهید.',
      en: 'Content for About, Products, Services, Applications, FAQ and Contact pages. Switch the content locale before translating.',
      ar: 'محتوى صفحات من نحن والمنتجات والخدمات والتطبيقات والأسئلة الشائعة والاتصال. غيّر لغة المحتوى قبل الترجمة.',
    },
  },
  access: {
    create: authenticated,
    read: () => true,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: label('نشانی صفحه (slug)', 'Route slug', 'معرف الصفحة (slug)'),
      admin: {
        description: {
          fa: 'نشانی صفحه در سایت؛ به آن دست نزنید مگر اینکه مطمئن هستید. مثال: about',
          en: 'The page route. Change it only when you are sure. Example: about',
          ar: 'مسار الصفحة. لا تغيّره إلا عند التأكد. مثال: about',
        },
      },
    },
    {
      name: 'pageType',
      type: 'select',
      required: true,
      defaultValue: 'marketing',
      options: pageTypes,
      label: label('قالب صفحه', 'Page template', 'قالب الصفحة'),
      admin: {
        description: {
          fa: 'نوع صفحه فیلدهای مرتبط را تعیین می‌کند؛ فقط بخش‌های همان نوع نمایش داده می‌شوند.',
          en: 'The template controls which content sections are shown.',
          ar: 'يحدد القالب أقسام المحتوى التي تظهر.',
        },
      },
    },
    localizedContent,
  ],
  hooks: {
    afterChange: [
      async ({ doc }) => {
        const route = doc.slug === 'projects' ? 'applications' : doc.slug
        for (const locale of ['fa', 'en', 'ar']) {
          revalidatePath('/' + locale + (route === 'home' ? '' : '/' + route))
          if (doc.slug === 'contact') revalidatePath('/' + locale, 'layout')
        }
      },
    ],
    afterDelete: [
      async ({ doc }) => {
        const route = doc.slug === 'projects' ? 'applications' : doc.slug
        for (const locale of ['fa', 'en', 'ar']) {
          revalidatePath('/' + locale + (route === 'home' ? '' : '/' + route))
          if (doc.slug === 'contact') revalidatePath('/' + locale, 'layout')
        }
      },
    ],
  },
}

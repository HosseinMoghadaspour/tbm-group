import { revalidatePath } from 'next/cache'
import type { Field, GlobalConfig } from 'payload'
import { websiteGroup } from '@/collections/adminGroups'

type LocalizedLabel = { fa: string; en: string; ar: string }

const label = (fa: string, en: string, ar: string): LocalizedLabel => ({ fa, en, ar })

const localizedGroup = (name: string, groupLabel: LocalizedLabel, fields: Field[]): Field => ({
  name,
  type: 'group' as const,
  localized: true,
  label: groupLabel,
  fields,
})

const text = (name: string, fieldLabel: LocalizedLabel): Field => ({ name, type: 'text', label: fieldLabel })

const textarea = (name: string, fieldLabel: LocalizedLabel, rows?: number): Field => ({
  name,
  type: 'textarea',
  label: fieldLabel,
  ...(rows ? { admin: { rows } } : {}),
})

const textArray = (
  name: string,
  fieldLabel: LocalizedLabel,
  itemLabel: LocalizedLabel,
  itemType: 'text' | 'textarea' = 'text',
  localized = false,
): Field => ({
  name,
  type: 'array',
  ...(localized ? { localized: true } : {}),
  label: fieldLabel,
  labels: {
    singular: itemLabel,
    plural: itemLabel,
  },
  admin: {
    initCollapsed: true,
    components: { RowLabel: '@/components/AdminRowLabel#TextRowLabel' },
  },
  fields: [
    itemType === 'textarea'
      ? { name: 'text', type: 'textarea', label: itemLabel, required: true }
      : { name: 'text', type: 'text', label: itemLabel, required: true },
  ],
})

const cardArray = (name: string, fieldLabel: LocalizedLabel, includeAlt = true): Field => ({
  name,
  type: 'array' as const,
  label: fieldLabel,
  labels: {
    singular: label('کارت', 'Card', 'بطاقة'),
    plural: label('کارت‌ها', 'Cards', 'البطاقات'),
  },
  admin: {
    initCollapsed: true,
    components: { RowLabel: '@/components/AdminRowLabel#TitleRowLabel' },
  },
  fields: [
    { name: 'title', type: 'text' as const, required: true, label: label('عنوان', 'Title', 'العنوان') },
    { name: 'description', type: 'textarea' as const, required: true, label: label('توضیح', 'Description', 'الوصف') },
    { name: 'image', type: 'text' as const, label: label('آدرس تصویر', 'Image URL', 'رابط الصورة') },
    ...(includeAlt ? [{ name: 'alt', type: 'text' as const, label: label('متن جایگزین تصویر', 'Image alt text', 'النص البديل') }] : []),
  ],
})

export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: { fa: 'صفحه اصلی', en: 'Homepage', ar: 'الصفحة الرئيسية' },
  admin: {
    group: websiteGroup,
    components: {
      elements: {
        beforeDocumentControls: ['@/components/AIGenerate#AIGenerateButton'],
      },
    },
    description: {
      fa: 'محتوای صفحه اصلی سایت. برای ویرایش هر زبان، زبان محتوا را از بالای فرم تغییر دهید.',
      en: 'Homepage content. Use the content locale selector at the top of the form to translate.',
      ar: 'محتوى الصفحة الرئيسية. استخدم محدد لغة المحتوى للترجمة.',
    },
  },
  access: {
    read: () => true,
    update: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: { fa: 'هیرو (بالای صفحه)', en: 'Hero', ar: 'الواجهة' },
          fields: [
            localizedGroup('hero', label('بخش هیرو', 'Hero section', 'قسم الواجهة'), [
              text('eyebrow', label('متن بالای عنوان', 'Eyebrow', 'النص العلوي')),
              text('title', label('عنوان اصلی', 'Main heading', 'العنوان الرئيسي')),
              textarea('description', label('توضیح کوتاه', 'Description', 'الوصف')),
              text('heroImage', label('آدرس تصویر هیرو', 'Hero image URL', 'رابط صورة الواجهة')),
              text('metaTitle', label('عنوان سئو', 'SEO title', 'عنوان SEO')),
              textarea('metaDescription', label('توضیحات سئو', 'SEO description', 'وصف SEO')),
              text('primaryCta', label('متن دکمه اصلی', 'Primary button', 'الزر الرئيسي')),
              text('secondaryCta', label('متن دکمه دوم', 'Secondary button', 'الزر الثانوي')),
            ]),
            textArray('trust', label('پیام‌های اعتماد', 'Trust messages', 'رسائل الثقة'), label('پیام', 'Message', 'رسالة'), 'text', true),
          ],
        },
        {
          label: { fa: 'آمار شرکت', en: 'Company stats', ar: 'إحصاءات الشركة' },
          fields: [
            {
              name: 'stats',
              type: 'array',
              localized: true,
              label: { fa: 'آمار شرکت', en: 'Company statistics', ar: 'إحصاءات الشركة' },
              labels: {
                singular: { fa: 'آمار', en: 'Statistic', ar: 'إحصائية' },
                plural: { fa: 'آمارها', en: 'Statistics', ar: 'الإحصاءات' },
              },
              admin: {
                initCollapsed: true,
              },
              fields: [
                { name: 'value', type: 'text', required: true, label: label('مقدار', 'Value', 'القيمة') },
                { name: 'label', type: 'text', required: true, label: label('برچسب', 'Label', 'التسمية') },
              ],
            },
          ],
        },
        {
          label: { fa: 'محصولات و صنایع', en: 'Products and sectors', ar: 'المنتجات والقطاعات' },
          fields: [
            localizedGroup('products', label('بخش محصولات', 'Products section', 'قسم المنتجات'), [
              text('eyebrow', label('متن بالای عنوان', 'Eyebrow', 'النص العلوي')),
              text('title', label('عنوان بخش', 'Section title', 'عنوان القسم')),
              textarea('description', label('توضیح بخش', 'Description', 'الوصف')),
              cardArray('items', label('کارت‌های محصول', 'Product cards', 'بطاقات المنتجات')),
            ]),
            localizedGroup('sectors', label('بخش صنایع', 'Industry sectors section', 'قسم القطاعات'), [
              text('eyebrow', label('متن بالای عنوان', 'Eyebrow', 'النص العلوي')),
              text('title', label('عنوان بخش', 'Section title', 'عنوان القسم')),
              cardArray('items', label('کارت‌های صنعت', 'Industry cards', 'بطاقات القطاعات')),
            ]),
          ],
        },
        {
          label: { fa: 'درباره ما و خدمات', en: 'About and services', ar: 'من نحن والخدمات' },
          fields: [
            localizedGroup('about', label('بخش درباره ما', 'About section', 'قسم من نحن'), [
              text('eyebrow', label('متن بالای عنوان', 'Eyebrow', 'النص العلوي')),
              text('title', label('عنوان بخش', 'Section title', 'عنوان القسم')),
              text('image', label('آدرس تصویر درباره ما', 'About image URL', 'رابط صورة من نحن')),
              textArray('paragraphs', label('پاراگراف‌ها', 'Paragraphs', 'الفقرات'), label('پاراگراف', 'Paragraph', 'فقرة'), 'textarea'),
            ]),
            localizedGroup('services', label('بخش خدمات', 'Services section', 'قسم الخدمات'), [
              text('eyebrow', label('متن بالای عنوان', 'Eyebrow', 'النص العلوي')),
              text('title', label('عنوان بخش', 'Section title', 'عنوان القسم')),
              {
                name: 'items',
                type: 'array',
                label: { fa: 'خدمات', en: 'Services', ar: 'الخدمات' },
                labels: {
                  singular: { fa: 'خدمت', en: 'Service', ar: 'خدمة' },
                  plural: { fa: 'خدمات', en: 'Services', ar: 'الخدمات' },
                },
                admin: {
                  initCollapsed: true,
                  components: { RowLabel: '@/components/AdminRowLabel#TitleRowLabel' },
                },
                fields: [
                  { name: 'title', type: 'text', required: true, label: label('عنوان خدمت', 'Service title', 'عنوان الخدمة') },
                  { name: 'description', type: 'textarea', required: true, label: label('توضیح خدمت', 'Service description', 'وصف الخدمة') },
                ],
              },
            ]),
          ],
        },
        {
          label: { fa: 'تماس و فرم', en: 'Contact and form', ar: 'الاتصال والنموذج' },
          fields: [
            localizedGroup('contact', label('بخش تماس صفحه اصلی', 'Homepage contact section', 'قسم الاتصال'), [
              text('eyebrow', label('متن بالای عنوان', 'Eyebrow', 'النص العلوي')),
              text('title', label('عنوان بخش', 'Section title', 'عنوان القسم')),
              textarea('description', label('توضیح بخش', 'Description', 'الوصف')),
              text('button', label('متن دکمه', 'Button label', 'نص الزر')),
              textarea('address', label('آدرس', 'Address', 'العنوان')),
              text('emailLabel', label('برچسب ایمیل', 'Email label', 'تسمية البريد')),
              text('phoneLabel', label('برچسب تلفن', 'Phone label', 'تسمية الهاتف')),
              text('aboutLink', label('متن لینک درباره ما', 'About link label', 'نص رابط من نحن')),
              text('viewAll', label('متن لینک مشاهده همه', 'View all label', 'نص عرض الكل')),
              text('formTitle', label('عنوان فرم', 'Form title', 'عنوان النموذج')),
              textarea('formText', label('توضیح فرم', 'Form description', 'وصف النموذج')),
            ]),
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [
      async () => {
        for (const locale of ['fa', 'en', 'ar']) {
          revalidatePath('/' + locale)
        }
      },
    ],
  },
}

import { revalidatePath } from 'next/cache'
import type { Field, GlobalConfig } from 'payload'

const websiteGroup = {
  fa: 'محتوای وب‌سایت',
  en: 'Website content',
  ar: 'محتوى الموقع',
}

const localizedGroup = (name: string, label: string, fields: Field[]): Field => ({
  name,
  type: 'group' as const,
  localized: true,
  label,
  fields,
})

const text = (name: string, label: string): Field => ({ name, type: 'text', label })

const textarea = (name: string, label: string): Field => ({ name, type: 'textarea', label })

const textArray = (
  name: string,
  label: string,
  itemLabel: string,
  itemType: 'text' | 'textarea' = 'text',
  localized = false,
): Field => ({
  name,
  type: 'array',
  ...(localized ? { localized: true } : {}),
  label,
  fields: [
    itemType === 'textarea'
      ? { name: 'text', type: 'textarea', label: itemLabel, required: true }
      : { name: 'text', type: 'text', label: itemLabel, required: true },
  ],
})

const cardArray = (name: string, label: string, includeAlt = true): Field => ({
  name,
  type: 'array' as const,
  label,
  fields: [
    { name: 'title', type: 'text' as const, required: true },
    { name: 'description', type: 'textarea' as const, required: true },
    { name: 'image', type: 'text' as const, label: 'Image URL' },
    ...(includeAlt ? [{ name: 'alt', type: 'text' as const, label: 'Image alt text' }] : []),
  ],
})

export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: 'Homepage',
  admin: {
    group: websiteGroup,
    description: 'Edit the homepage content. Use the locale selector to translate the same homepage into Persian, English and Arabic.',
  },
  access: {
    read: () => true,
    update: ({ req }) => Boolean(req.user),
  },
  fields: [
    localizedGroup('hero', 'Hero section', [
      text('eyebrow', 'Eyebrow'),
      text('title', 'Main heading'),
      textarea('description', 'Description'),
      text('heroImage', 'Hero image URL', 'text'),
      text('metaTitle', 'SEO title'),
      textarea('metaDescription', 'SEO description'),
      text('primaryCta', 'Primary button'),
      text('secondaryCta', 'Secondary button'),
    ]),
    textArray('trust', 'Trust messages', 'Message', 'text', true),
    localizedGroup('products', 'Products section', [
      text('eyebrow', 'Eyebrow'),
      text('title', 'Section title'),
      textarea('description', 'Description'),
      cardArray('items', 'Product cards'),
    ]),
    localizedGroup('about', 'About section', [
      text('eyebrow', 'Eyebrow'),
      text('title', 'Section title'),
      text('image', 'About image URL', 'text'),
      textArray('paragraphs', 'Paragraphs', 'Paragraph', 'textarea'),
    ]),
    {
      name: 'stats',
      type: 'array',
      localized: true,
      label: 'Company statistics',
      fields: [
        { name: 'value', type: 'text', required: true },
        { name: 'label', type: 'text', required: true },
      ],
    },
    localizedGroup('sectors', 'Industry sectors section', [
      text('eyebrow', 'Eyebrow'),
      text('title', 'Section title'),
      cardArray('items', 'Industry cards'),
    ]),
    localizedGroup('services', 'Services section', [
      text('eyebrow', 'Eyebrow'),
      text('title', 'Section title'),
      {
        name: 'items',
        type: 'array',
        fields: [
          { name: 'title', type: 'text', required: true },
          { name: 'description', type: 'textarea', required: true },
        ],
      },
    ]),
    localizedGroup('contact', 'Homepage contact section', [
      text('eyebrow', 'Eyebrow'),
      text('title', 'Section title'),
      textarea('description', 'Description'),
      text('button', 'Button label'),
      textarea('address', 'Address'),
      text('emailLabel', 'Email label'),
      text('phoneLabel', 'Phone label'),
      text('aboutLink', 'About link label'),
      text('viewAll', 'View all label'),
      text('formTitle', 'Form title'),
      textarea('formText', 'Form description'),
    ]),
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

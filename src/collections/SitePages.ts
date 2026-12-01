import { revalidatePath } from 'next/cache'
import type { CollectionConfig, Field } from 'payload'
import { authenticated } from '@/access/authenticated'

const websiteGroup = {
  fa: 'محتوای وب‌سایت',
  en: 'Website content',
  ar: 'محتوى الموقع',
}

const pageTypes = [
  { label: 'Marketing page', value: 'marketing' },
  { label: 'FAQ page', value: 'faq' },
  { label: 'Contact page', value: 'contact' },
]

const localizedContent: Field = {
  name: 'content',
  type: 'group',
  localized: true,
  label: 'Page content',
  fields: [
    { name: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { name: 'title', type: 'text', required: true, label: 'Page title' },
    { name: 'intro', type: 'textarea', label: 'Introduction' },
    { name: 'image', type: 'text', label: 'Hero image URL', admin: { description: 'Paste a public image URL. Use an HTTPS URL.' } },
    { name: 'primaryCta', type: 'text', label: 'Primary button label' },
    { name: 'secondaryCta', type: 'text', label: 'Secondary button label' },

    { name: 'introTitle', type: 'text', label: 'Introduction section title' },
    {
      name: 'introBody',
      type: 'array',
      label: 'Introduction paragraphs',
      fields: [{ name: 'text', type: 'textarea', required: true }],
    },
    {
      name: 'highlights',
      type: 'array',
      label: 'Highlights',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea', required: true },
      ],
    },
    { name: 'cardsTitle', type: 'text', label: 'Cards section title' },
    { name: 'cardsIntro', type: 'textarea', label: 'Cards section description' },
    {
      name: 'cards',
      type: 'array',
      label: 'Content cards',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea', required: true },
        { name: 'image', type: 'text', label: 'Image URL' },
        { name: 'href', type: 'text', label: 'Link URL' },
        { name: 'tag', type: 'text', label: 'Tag' },
      ],
    },
    { name: 'closingTitle', type: 'text', label: 'Closing section title' },
    { name: 'closingText', type: 'textarea', label: 'Closing section text' },
    { name: 'faqTitle', type: 'text', label: 'FAQ section title' },
    {
      name: 'faqs',
      type: 'array',
      label: 'Frequently asked questions',
      fields: [
        { name: 'question', type: 'text', required: true },
        { name: 'answer', type: 'textarea', required: true },
      ],
    },
    {
      name: 'faqGroups',
      type: 'array',
      label: 'FAQ groups',
      fields: [
        { name: 'title', type: 'text', required: true },
        {
          name: 'items',
          type: 'array',
          fields: [
            { name: 'question', type: 'text', required: true },
            { name: 'answer', type: 'textarea', required: true },
          ],
        },
      ],
    },

    { name: 'homeLabel', type: 'text', label: 'Breadcrumb: home' },
    {
      name: 'benefits',
      type: 'array',
      label: 'Contact benefits',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea', required: true },
      ],
    },
    { name: 'waysEyebrow', type: 'text', label: 'Contact channels eyebrow' },
    { name: 'waysTitle', type: 'text', label: 'Contact channels title' },
    { name: 'email', type: 'text', label: 'Email label' },
    { name: 'phone', type: 'text', label: 'Phone label' },
    { name: 'fax', type: 'text', label: 'Fax label' },
    { name: 'sellers', type: 'text', label: 'Sales contact label' },
    { name: 'afterSales', type: 'text', label: 'After-sales label' },
    { name: 'emergency', type: 'text', label: 'Emergency contact label' },
    { name: 'headOffice', type: 'text', label: 'Head office label' },
    { name: 'address', type: 'textarea', label: 'Office address' },
    {
      name: 'contactDetails',
      type: 'group',
      label: 'Phone numbers and email addresses',
      fields: [
        { name: 'emailMain', type: 'text', label: 'Main email' },
        { name: 'emailSales', type: 'text', label: 'Sales email' },
        { name: 'emailManager', type: 'text', label: 'Sales manager email' },
        { name: 'phoneTehran', type: 'text', label: 'Tehran phone' },
        { name: 'phoneDezful', type: 'text', label: 'Dezful phone' },
        { name: 'phoneFax', type: 'text', label: 'Fax number' },
        { name: 'phoneSalesPrimary', type: 'text', label: 'Primary sales phone' },
        { name: 'phoneSalesSecondary', type: 'text', label: 'Secondary sales phone' },
        { name: 'phoneAfterSales', type: 'text', label: 'After-sales phone' },
        { name: 'phoneEmergency', type: 'text', label: 'Emergency phone' },
      ],
    },
    { name: 'mapTitle', type: 'text', label: 'Map title' },
    { name: 'mapCta', type: 'text', label: 'Map button label' },
    { name: 'requestEyebrow', type: 'text', label: 'Request form eyebrow' },
    { name: 'requestTitle', type: 'text', label: 'Request form title' },
    { name: 'requestText', type: 'textarea', label: 'Request form description' },
    { name: 'formSideTitle', type: 'text', label: 'Form sidebar title' },
    {
      name: 'formSideItems',
      type: 'array',
      label: 'Form sidebar items',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea', required: true },
      ],
    },
    {
      name: 'facts',
      type: 'array',
      label: 'Company facts',
      fields: [
        { name: 'value', type: 'text', required: true },
        { name: 'label', type: 'text', required: true },
      ],
    },
    { name: 'faqEyebrow', type: 'text', label: 'FAQ eyebrow' },
    { name: 'ctaTitle', type: 'text', label: 'CTA title' },
    { name: 'ctaText', type: 'textarea', label: 'CTA description' },
    { name: 'ctaLabel', type: 'text', label: 'CTA button label' },
    {
      name: 'contactFaq',
      type: 'array',
      label: 'Contact page FAQ',
      fields: [
        { name: 'q', type: 'text', required: true },
        { name: 'a', type: 'textarea', required: true },
      ],
    },

    { name: 'metaTitle', type: 'text', label: 'SEO title' },
    { name: 'metaDescription', type: 'textarea', label: 'SEO description' },
    {
      name: 'metaKeywords',
      type: 'array',
      label: 'SEO keywords',
      fields: [{ name: 'keyword', type: 'text', required: true }],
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
    description: 'Edit the content shown on About, Products, Services, Applications, FAQ and Contact pages. Switch the content locale before translating.',
  },
  access: {
    create: authenticated,
    read: () => true,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    { name: 'slug', type: 'text', required: true, unique: true, index: true, label: 'Route slug' },
    {
      name: 'pageType',
      type: 'select',
      required: true,
      defaultValue: 'marketing',
      options: pageTypes,
      label: 'Page template',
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

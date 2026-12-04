import type { CollectionConfig } from 'payload'

import { authenticated } from '../access/authenticated'

export const Leads: CollectionConfig = {
  slug: 'leads',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'phone', 'leadScore', 'urgency', 'status', 'locale', 'createdAt'],
    description: 'Visitors who left their phone number to be called back by sales.',
  },
  access: {
    // Anyone can submit a lead from the public site, but only logged-in
    // admins can read, update, or delete them.
    create: () => true,
    read: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'phone',
      type: 'text',
      required: true,
    },
    {
      name: 'email',
      type: 'email',
    },
    { name: 'contactConsentAt', type: 'date', label: 'Contact consent captured at', admin: { position: 'sidebar', readOnly: true } },
    { name: 'company', type: 'text', label: 'Company' },
    { name: 'city', type: 'text', label: 'City' },
    { name: 'customerType', type: 'text', label: 'Customer type' },
    { name: 'requestType', type: 'text', label: 'Request type' },
    { name: 'productCategory', type: 'text', label: 'Product category' },
    { name: 'budget', type: 'text', label: 'Budget' },
    { name: 'purchaseTimeframe', type: 'text', label: 'Purchase timeframe' },
    { name: 'urgency', type: 'text', label: 'Urgency' },
    {
      name: 'leadScore',
      type: 'text',
      defaultValue: 'INFORMATION',
      label: 'AI lead classification',
      admin: { position: 'sidebar', description: 'HOT / WARM / TECHNICAL / INFORMATION' },
    },
    {
      name: 'technicalProfile',
      type: 'json',
      label: 'Engineering profile',
      admin: { description: 'Structured requirements extracted from the advisor conversation.' },
    },
    {
      name: 'recommendations',
      type: 'json',
      label: 'Technical recommendations',
      admin: { description: 'Only verified SKU matches; inventory and price remain unconfirmed until ERP integration.' },
    },
    { name: 'conversationSessionId', type: 'text', label: 'Advisor conversation session' },
    {
      name: 'message',
      type: 'textarea',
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
    },
    {
      name: 'sourcePath',
      type: 'text',
      label: 'Source page',
      admin: {
        description: 'The page the visitor submitted this form from.',
      },
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Contacted', value: 'contacted' },
        { label: 'Closed', value: 'closed' },
      ],
      admin: {
        position: 'sidebar',
      },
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

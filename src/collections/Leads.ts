import type { CollectionConfig } from 'payload'

import { authenticated } from '../access/authenticated'

export const Leads: CollectionConfig = {
  slug: 'leads',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'phone', 'leadScore', 'status', 'assignedTo', 'nextFollowUpAt', 'createdAt'],
    description: 'Advisor leads and the sales follow-up pipeline.',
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
        { label: 'Qualified', value: 'qualified' },
        { label: 'Quotation prepared', value: 'quoted' },
        { label: 'Negotiation', value: 'negotiation' },
        { label: 'Won', value: 'won' },
        { label: 'Lost', value: 'lost' },
        { label: 'Nurture / follow up later', value: 'nurture' },
        { label: 'Disqualified', value: 'disqualified' },
        { label: 'Closed (legacy)', value: 'closed' },
      ],
      admin: {
        position: 'sidebar',
        description: 'Sales pipeline stage. Existing "closed" records are retained as legacy values.',
      },
    },
    {
      name: 'assignedTo',
      type: 'relationship',
      relationTo: 'users',
      label: 'Assigned sales owner',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'nextFollowUpAt',
      type: 'date',
      label: 'Next follow-up',
      admin: {
        position: 'sidebar',
        description: 'Set a date and time when the sales team should contact this lead again.',
        date: { pickerAppearance: 'dayAndTime' },
      },
    },
    {
      name: 'closedAt',
      type: 'date',
      label: 'Outcome recorded at',
      admin: {
        position: 'sidebar',
        description: 'Set when the lead is marked Won, Lost or Disqualified.',
        date: { pickerAppearance: 'dayAndTime' },
      },
    },
    {
      name: 'wonSku',
      type: 'text',
      label: 'Purchased SKU',
      admin: {
        description: 'Enter the exact approved SKU only after the sale is confirmed.',
      },
    },
    {
      name: 'lossReason',
      type: 'select',
      label: 'Loss reason',
      options: [
        { label: 'Price / budget', value: 'price' },
        { label: 'Technical fit', value: 'technical_fit' },
        { label: 'Availability / delivery', value: 'availability' },
        { label: 'Competitor selected', value: 'competitor' },
        { label: 'Purchase postponed', value: 'timing' },
        { label: 'No response', value: 'no_response' },
        { label: 'Cancelled by customer', value: 'cancelled' },
        { label: 'Other / not specified', value: 'other' },
      ],
      admin: {
        description: 'Record a reason when a lead is marked Lost. This is used for reviewed sales reporting.',
      },
    },
    {
      name: 'salesNotes',
      type: 'textarea',
      label: 'Internal sales notes',
      admin: {
        description: 'Internal follow-up notes. Do not store passwords or unnecessary sensitive personal data.',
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

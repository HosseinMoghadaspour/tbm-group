import type { CollectionConfig } from 'payload'

import { authenticated } from '../access/authenticated'

export const Leads: CollectionConfig = {
  slug: 'leads',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'phone', 'status', 'locale', 'createdAt'],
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
            })
          } catch (err) {
            req.payload.logger.error({ err, msg: 'Failed to enqueue lead-created job' })
          }
        }
      },
    ],
  },
}

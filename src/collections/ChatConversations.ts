import type { CollectionConfig } from 'payload'

import { authenticated } from '../access/authenticated'

export const ChatConversations: CollectionConfig = {
  slug: 'chat-conversations',
  admin: {
    useAsTitle: 'sessionId',
    defaultColumns: ['sessionId', 'locale', 'humanEscalation', 'updatedAt'],
    description: 'Transcripts logged from the AI support widget, for review by the team.',
  },
  access: {
    // The chat API writes these with the local API (overrideAccess: true),
    // so the public create endpoint stays locked down; only admins can browse them.
    create: authenticated,
    read: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    {
      name: 'sessionId',
      type: 'text',
      required: true,
      unique: true,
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
      name: 'aiSummary',
      type: 'textarea',
      admin: {
        position: 'sidebar',
        description: 'Generated in the background by the BullMQ worker after each reply.',
        readOnly: true,
      },
    },
    {
      name: 'advisorProfile',
      type: 'json',
      label: 'Structured advisor profile',
      admin: { description: 'Structured technical and commercial context extracted from the conversation.' },
    },
    {
      name: 'recommendations',
      type: 'json',
      label: 'Pre-screen SKU candidates',
      admin: { description: 'Preliminary technical pre-screen only; final approval is required from a TBM engineer.' },
    },
    {
      name: 'humanEscalation',
      type: 'checkbox',
      defaultValue: false,
      label: 'Requires human engineer',
      admin: { position: 'sidebar' },
    },
    {
      name: 'escalationReason',
      type: 'textarea',
      label: 'Engineer escalation reason',
      admin: { position: 'sidebar' },
    },
    { name: 'leadId', type: 'text', label: 'Created lead ID', admin: { position: 'sidebar', readOnly: true } },
    {
      name: 'messages',
      type: 'array',
      fields: [
        {
          name: 'role',
          type: 'select',
          required: true,
          options: [
            { label: 'User', value: 'user' },
            { label: 'Assistant', value: 'assistant' },
          ],
        },
        {
          name: 'content',
          type: 'textarea',
          required: true,
        },
      ],
    },
  ],
}

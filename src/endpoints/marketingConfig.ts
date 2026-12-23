import type { Endpoint } from 'payload'

import { socialLinks } from '@/lib/marketing/social'
import { channelsConfigured } from '@/lib/marketing/channels'
import { instagramConfigured } from '@/lib/marketing/instagram'
import { getConfiguredAiProviders, resolveAiSelection } from '@/lib/ai/provider'
import { didarConfigured, didarDealConfigured } from '@/lib/integrations/didar'
import {
  telefonchiConfigured,
  telefonchiLeadWebhookConfigured,
} from '@/lib/integrations/telefonchi'

/**
 * Marketing integration status for the admin tools page. Returns booleans only
 * so secrets and recipient addresses never reach the browser.
 */
export const marketingConfigEndpoint: Endpoint = {
  path: '/marketing/config',
  method: 'get',
  handler: async (req) => {
    if (!req.user) {
      return Response.json({ error: 'Authentication required.' }, { status: 401 })
    }

    const selection = await resolveAiSelection('content')
    const aiProviders = await getConfiguredAiProviders()

    return Response.json(
      {
        serverUrl: (process.env.NEXT_PUBLIC_SERVER_URL || 'https://tbmgroup.ir').replace(
          /\/+$/,
          '',
        ),
        resend: Boolean(process.env.RESEND_API_KEY?.trim()),
        leadNotifications: Boolean(process.env.LEAD_NOTIFICATION_EMAIL?.trim()),
        ga4: Boolean(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim()),
        gtm: Boolean(process.env.NEXT_PUBLIC_GTM_ID?.trim()),
        indexNow: Boolean(process.env.INDEXNOW_KEY?.trim()),
        instagram: instagramConfigured(),
        channels: channelsConfigured(),
        ai: Boolean(selection),
        aiProvider: selection?.provider ?? null,
        aiProviders,
        aiModel: selection?.model ?? '',
        telefonchi: telefonchiConfigured(),
        telefonchiLeadWebhook: telefonchiLeadWebhookConfigured(),
        telefonchiWebhook: Boolean(process.env.TELEFONCHI_WEBHOOK_SECRET?.trim()),
        didar: didarConfigured(),
        didarDeals: didarDealConfigured(),
        googleVerification: Boolean(process.env.GOOGLE_SITE_VERIFICATION?.trim()),
        bingVerification: Boolean(process.env.BING_SITE_VERIFICATION?.trim()),
        social: socialLinks.map((link) => link.label),
      },
      { headers: { 'Cache-Control': 'private, no-store' } },
    )
  },
}

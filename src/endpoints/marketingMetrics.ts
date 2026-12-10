import type { Endpoint } from 'payload'

const DAY_MS = 24 * 60 * 60 * 1000

/**
 * Aggregated marketing metrics for the admin dashboard. Only anonymous event
 * data and lead attribution are read; no personal data is returned.
 */
export const marketingMetricsEndpoint: Endpoint = {
  path: '/marketing/metrics',
  method: 'get',
  handler: async (req) => {
    if (!req.user) {
      return Response.json({ error: 'Authentication required.' }, { status: 401 })
    }

    const rangeDays = 30
    const since = new Date(Date.now() - rangeDays * DAY_MS).toISOString()

    const [eventsResult, leadsResult] = await Promise.all([
      req.payload.find({
        collection: 'analytics-events',
        where: { createdAt: { greater_than_equal: since } },
        limit: 20000,
        pagination: false,
        depth: 0,
        overrideAccess: true,
        req,
        select: { event: true, path: true, sessionId: true },
      }),
      req.payload.find({
        collection: 'leads',
        where: { createdAt: { greater_than_equal: since } },
        limit: 2000,
        pagination: false,
        depth: 0,
        overrideAccess: true,
        req,
        select: {
          attributionSource: true,
          attributionMedium: true,
          attributionCampaign: true,
          requestType: true,
          status: true,
          leadScore: true,
        },
      }),
    ])

    const sessions = new Set<string>()
    const events: Record<string, number> = {}
    const pageViews = new Map<string, number>()

    for (const event of eventsResult.docs) {
      const name = String(event.event || 'unknown')
      events[name] = (events[name] || 0) + 1
      if (event.sessionId) sessions.add(String(event.sessionId))
      if (name === 'page_view' && event.path) {
        const path = String(event.path)
        pageViews.set(path, (pageViews.get(path) || 0) + 1)
      }
    }

    const topPages = [...pageViews.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([path, views]) => ({ path, views }))

    const channels = new Map<string, number>()
    let won = 0
    let lost = 0
    for (const lead of leadsResult.docs) {
      const source = String(lead.attributionSource || 'direct')
      const medium = String(lead.attributionMedium || 'none')
      const key = source + '|' + medium
      channels.set(key, (channels.get(key) || 0) + 1)
      if (lead.status === 'won') won += 1
      if (lead.status === 'lost') lost += 1
    }

    const topChannels = [...channels.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([key, leads]) => {
        const [source, medium] = key.split('|')
        return { source, medium, leads }
      })

    const sessionCount = sessions.size
    const leadCount = leadsResult.totalDocs
    const decided = won + lost

    let newsletter = { active: 0, pending: 0 }
    try {
      const [active, pending] = await Promise.all([
        req.payload.count({
          collection: 'subscribers',
          where: { status: { equals: 'active' } },
          overrideAccess: true,
          req,
        }),
        req.payload.count({
          collection: 'subscribers',
          where: { status: { equals: 'pending' } },
          overrideAccess: true,
          req,
        }),
      ])
      newsletter = { active: active.totalDocs, pending: pending.totalDocs }
    } catch {
      // The newsletter collection is optional until its migration runs.
    }

    return Response.json(
      {
        rangeDays,
        sessions: sessionCount,
        leadCount,
        events,
        topPages,
        topChannels,
        newsletter,
        winRate: decided > 0 ? Math.round((won / decided) * 100) : null,
        conversionRate: sessionCount > 0 ? Math.round((leadCount / sessionCount) * 1000) / 10 : null,
      },
      { headers: { 'Cache-Control': 'private, no-store' } },
    )
  },
}

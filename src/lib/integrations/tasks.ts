import type { TaskConfig } from 'payload'

import { syncTelefonchiCalls } from './call-sync'
import { telefonchiConfigured } from './telefonchi'

export const TELEFONCHI_SYNC_QUEUE = 'integrations'

/**
 * Fallback polling when the Telefonchi CDR webhook is not configured. The
 * webhook remains the preferred real-time path; this keeps the admin timeline
 * current even without it.
 */
export const SyncTelefonchiCallsTask: TaskConfig = {
  slug: 'syncTelefonchiCalls',
  label: 'Sync Telefonchi calls',
  schedule: [{ cron: '*/10 * * * *', queue: TELEFONCHI_SYNC_QUEUE }],
  inputSchema: [],
  outputSchema: [
    { name: 'created', type: 'number', required: true },
    { name: 'updated', type: 'number', required: true },
    { name: 'linked', type: 'number', required: true },
    { name: 'failed', type: 'number', required: true },
  ],
  handler: async ({ req }) => {
    if (!telefonchiConfigured()) {
      return { output: { created: 0, updated: 0, linked: 0, failed: 0 } }
    }

    try {
      const result = await syncTelefonchiCalls(req.payload, 2)
      if (result.created || result.updated) {
        req.payload.logger.info(
          `Telefonchi sync: ${result.created} new, ${result.updated} updated, ${result.linked} linked.`,
        )
      }
      return {
        output: {
          created: result.created,
          updated: result.updated,
          linked: result.linked,
          failed: result.failed,
        },
      }
    } catch (error) {
      req.payload.logger.error({ err: error, msg: 'Telefonchi scheduled sync failed' })
      return { output: { created: 0, updated: 0, linked: 0, failed: 1 } }
    }
  },
}

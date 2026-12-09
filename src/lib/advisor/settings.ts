import { getPayload } from 'payload'
import config from '@payload-config'

import type { AdvisorScoringSettings } from './types'
import {
  DEFAULT_ADVISOR_SETTINGS,
  normalizeOverallWeights,
  normalizeTechnicalFitWeights,
} from './scoring'

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}

const clampThreshold = (value: unknown): number => {
  const number = typeof value === 'number' && Number.isFinite(value) ? value : 85
  return Math.min(100, Math.max(50, Math.round(number)))
}

/**
 * Reads the sales manager's scoring configuration from the admin panel. If the
 * global is missing (for example before the migration runs), the documented
 * defaults are used so the advisor fails safe instead of crashing.
 */
export async function getAdvisorSettings(): Promise<AdvisorScoringSettings> {
  try {
    const payload = await getPayload({ config })
    const raw = (await payload.findGlobal({
      slug: 'advisor-settings',
      depth: 0,
      overrideAccess: true,
    })) as unknown as Record<string, unknown>

    const technicalFitWeights = asRecord(raw.technicalFitWeights)
    const overallWeights = asRecord(raw.overallWeights)

    return {
      automaticRecommendationEnabled:
        typeof raw.automaticRecommendationEnabled === 'boolean'
          ? raw.automaticRecommendationEnabled
          : DEFAULT_ADVISOR_SETTINGS.automaticRecommendationEnabled,
      technicalFitThreshold: clampThreshold(raw.technicalFitThreshold),
      technicalFitWeights: normalizeTechnicalFitWeights({
        capacity: Number(technicalFitWeights.capacity),
        voltage: Number(technicalFitWeights.voltage),
        dataCompleteness: Number(technicalFitWeights.dataCompleteness),
        technology: Number(technicalFitWeights.technology),
      }),
      overallWeights: normalizeOverallWeights({
        technical: Number(overallWeights.technical),
        inventory: Number(overallWeights.inventory),
        service: Number(overallWeights.service),
        budget: Number(overallWeights.budget),
        commercial: Number(overallWeights.commercial),
      }),
      showProvisionalTiers:
        typeof raw.showProvisionalTiers === 'boolean'
          ? raw.showProvisionalTiers
          : DEFAULT_ADVISOR_SETTINGS.showProvisionalTiers,
    }
  } catch (error) {
    console.error('[advisor] Could not load advisor settings; using safe defaults:', error)
    return DEFAULT_ADVISOR_SETTINGS
  }
}

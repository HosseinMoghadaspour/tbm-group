import type {
  AdvisorProfile,
  AdvisorSKU,
  AdvisorScoringSettings,
  OverallScoreBreakdown,
  RecommendationCandidate,
  TechnicalFitBreakdown,
} from './types'

export const DEFAULT_ADVISOR_SETTINGS: AdvisorScoringSettings = {
  automaticRecommendationEnabled: true,
  technicalFitThreshold: 85,
  technicalFitWeights: {
    capacity: 50,
    voltage: 25,
    dataCompleteness: 15,
    technology: 10,
  },
  overallWeights: {
    technical: 60,
    inventory: 15,
    service: 10,
    budget: 10,
    commercial: 5,
  },
  showProvisionalTiers: true,
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

const isPositive = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0

export function normalizeTechnicalFitWeights(
  input: AdvisorScoringSettings['technicalFitWeights'],
): AdvisorScoringSettings['technicalFitWeights'] {
  const values = {
    capacity: clamp(Number(input?.capacity) || 0, 0, 100),
    voltage: clamp(Number(input?.voltage) || 0, 0, 100),
    dataCompleteness: clamp(Number(input?.dataCompleteness) || 0, 0, 100),
    technology: clamp(Number(input?.technology) || 0, 0, 100),
  }

  const sum = values.capacity + values.voltage + values.dataCompleteness + values.technology
  return sum > 0 ? values : DEFAULT_ADVISOR_SETTINGS.technicalFitWeights
}

export function normalizeOverallWeights(
  input: AdvisorScoringSettings['overallWeights'],
): AdvisorScoringSettings['overallWeights'] {
  const values = {
    technical: clamp(Number(input?.technical) || 0, 0, 100),
    inventory: clamp(Number(input?.inventory) || 0, 0, 100),
    service: clamp(Number(input?.service) || 0, 0, 100),
    budget: clamp(Number(input?.budget) || 0, 0, 100),
    commercial: clamp(Number(input?.commercial) || 0, 0, 100),
  }

  const sum =
    values.technical + values.inventory + values.service + values.budget + values.commercial
  return sum > 0 ? values : DEFAULT_ADVISOR_SETTINGS.overallWeights
}

/**
 * A capacity exactly at the calculated load has no safety headroom. The ideal
 * range for the current stabilizer rule set is roughly 1.1x–1.35x. Oversizing
 * is allowed up to the hard 2.5x exclusion limit but scores lower.
 */
export function scoreCapacityHeadroom(capacityVA: number, requiredCapacityVA: number): number {
  if (!isPositive(capacityVA) || !isPositive(requiredCapacityVA)) return 0

  const ratio = capacityVA / requiredCapacityVA
  if (ratio < 1) return 0
  if (ratio < 1.1) return 82
  if (ratio <= 1.35) return 100
  if (ratio <= 1.6) return 90
  if (ratio <= 2) return 75
  if (ratio <= 2.5) return 60
  return 0
}

/**
 * Rewards a verified input window that covers the measured site voltage with a
 * reasonable margin on both sides. Margins are capped so an unrealistically
 * wide catalogue range cannot dominate the score.
 */
export function scoreVoltageMargin(sku: AdvisorSKU, profile: AdvisorProfile): number {
  const measuredMin = profile.minInputVoltage
  const measuredMax = profile.maxInputVoltage
  const skuMin = sku.inputVoltageMin
  const skuMax = sku.inputVoltageMax

  if (!isPositive(measuredMin) || !isPositive(measuredMax) || !isPositive(skuMin) || !isPositive(skuMax)) {
    return 0
  }

  const lowMargin = measuredMin - skuMin
  const highMargin = skuMax - measuredMax
  if (lowMargin < 0 || highMargin < 0) return 0

  const averageMargin = (Math.min(lowMargin, 30) + Math.min(highMargin, 30)) / 2
  return Math.round(clamp(60 + (averageMargin / 30) * 40, 60, 100))
}

export function scoreDataCompleteness(sku: AdvisorSKU): number {
  const signals = [
    isPositive(sku.powerFactor),
    isPositive(sku.efficiency),
    isPositive(sku.outputVoltageMin),
    isPositive(sku.outputVoltageMax),
    isPositive(sku.warrantyMonths),
    typeof sku.datasheetUrl === 'string' && sku.datasheetUrl.startsWith('https://'),
  ]

  return Math.round((signals.filter(Boolean).length / signals.length) * 100)
}

export function scoreTechnology(sku: AdvisorSKU, profile: AdvisorProfile): number {
  if (!sku.technology || !profile.technologyPreference) return 0
  return sku.technology.trim().toLowerCase() === profile.technologyPreference.trim().toLowerCase()
    ? 100
    : 0
}

export function computeTechnicalFit(input: {
  sku: AdvisorSKU
  profile: AdvisorProfile
  requiredCapacityVA: number
  settings: AdvisorScoringSettings
}): { percent: number; breakdown: TechnicalFitBreakdown } {
  const { sku, profile, requiredCapacityVA, settings } = input
  const weights = normalizeTechnicalFitWeights(settings.technicalFitWeights)
  const breakdown: TechnicalFitBreakdown = {
    capacity: scoreCapacityHeadroom(sku.capacityVA, requiredCapacityVA),
    voltage: scoreVoltageMargin(sku, profile),
    dataCompleteness: scoreDataCompleteness(sku),
    technology: scoreTechnology(sku, profile),
  }

  const weightSum =
    weights.capacity + weights.voltage + weights.dataCompleteness + weights.technology
  const weighted =
    breakdown.capacity * weights.capacity +
    breakdown.voltage * weights.voltage +
    breakdown.dataCompleteness * weights.dataCompleteness +
    breakdown.technology * weights.technology

  return {
    percent: weightSum > 0 ? Math.round(weighted / weightSum) : 0,
    breakdown,
  }
}

export function inventoryScore(status: RecommendationCandidate['availability']): number | null {
  switch (status) {
    case 'available':
      return 100
    case 'limited':
      return 85
    case 'orderable':
      return 60
    case 'project_only':
      return 35
    case 'unavailable':
      return 0
    default:
      return null
  }
}

export function serviceScore(sku: AdvisorSKU): number | null {
  if (typeof sku.serviceScore === 'number' && Number.isFinite(sku.serviceScore)) {
    return clamp(sku.serviceScore, 0, 100)
  }
  if (isPositive(sku.warrantyMonths)) {
    return Math.round(clamp((sku.warrantyMonths / 24) * 100, 0, 100))
  }
  return null
}

export function computeOverallScore(input: {
  technicalFit: number
  inventory: number | null
  service: number | null
  budget: number | null
  commercial: number
  settings: AdvisorScoringSettings
}): {
  score: number | null
  coveragePercent: number
  breakdown: OverallScoreBreakdown
} {
  const weights = normalizeOverallWeights(input.settings.overallWeights)
  const breakdown: OverallScoreBreakdown = {
    technical: input.technicalFit,
    inventory: input.inventory,
    service: input.service,
    budget: input.budget,
    commercial: clamp(input.commercial, 0, 100),
  }

  const components: Array<{ weight: number; score: number | null }> = [
    { weight: weights.technical, score: breakdown.technical },
    { weight: weights.inventory, score: breakdown.inventory },
    { weight: weights.service, score: breakdown.service },
    { weight: weights.budget, score: breakdown.budget },
    { weight: weights.commercial, score: breakdown.commercial },
  ]

  const totalWeight = components.reduce((total, item) => total + item.weight, 0)
  const available = components.filter(
    (item): item is { weight: number; score: number } => item.score !== null && item.weight > 0,
  )
  const availableWeight = available.reduce((total, item) => total + item.weight, 0)
  const coveragePercent = totalWeight > 0 ? Math.round((availableWeight / totalWeight) * 100) : 0

  if (!available.length || coveragePercent < 80) {
    return { score: null, coveragePercent, breakdown }
  }

  const weighted = available.reduce((total, item) => total + item.weight * item.score, 0)
  return {
    score: Math.round(weighted / availableWeight),
    coveragePercent,
    breakdown,
  }
}

export function computeConfidence(input: {
  profileConfidence: number | null
  technicalFit: number
  overallCoveragePercent: number
}): number | null {
  if (input.profileConfidence === null || !Number.isFinite(input.profileConfidence)) return null

  const value =
    clamp(input.profileConfidence, 0, 100) * 0.5 +
    clamp(input.technicalFit, 0, 100) * 0.35 +
    clamp(input.overallCoveragePercent, 0, 100) * 0.15

  return Math.round(clamp(value, 0, 100))
}

export function compareCandidates(a: RecommendationCandidate, b: RecommendationCandidate): number {
  const fitDifference = (b.technicalFitPercent ?? 0) - (a.technicalFitPercent ?? 0)
  if (fitDifference !== 0) return fitDifference

  const scoreDifference = (b.overallScore ?? 0) - (a.overallScore ?? 0)
  if (scoreDifference !== 0) return scoreDifference

  const serviceDifference = (b.serviceScore ?? 0) - (a.serviceScore ?? 0)
  if (serviceDifference !== 0) return serviceDifference

  const commercialDifference = b.commercialPriority - a.commercialPriority
  if (commercialDifference !== 0) return commercialDifference

  return a.capacityVA - b.capacityVA
}

/**
 * Chooses the three presentation tiers. Only candidates that passed the
 * technical-fit threshold can be tiered. When live price is unavailable the
 * "economic" tier is the lowest verified capacity, not a price claim.
 */
export function assignRecommendationTiers(input: {
  candidates: RecommendationCandidate[]
  settings: AdvisorScoringSettings
}): RecommendationCandidate[] {
  const { candidates, settings } = input
  const qualified = candidates.filter(
    (candidate) => candidate.recommendationStatus === 'technically_qualified',
  )

  if (!qualified.length) return candidates

  const sorted = [...qualified].sort(compareCandidates)
  const recommended = sorted[0]
  recommended.tier = 'recommended'

  if (!settings.showProvisionalTiers) return candidates

  const remaining = sorted.slice(1)
  const economic = [...remaining].sort(
    (a, b) =>
      a.capacityVA - b.capacityVA ||
      (b.technicalFitPercent ?? 0) - (a.technicalFitPercent ?? 0),
  )[0]

  if (economic) economic.tier = 'economic'

  const professional = remaining
    .filter((candidate) => candidate !== economic)
    .sort(
      (a, b) =>
        b.capacityVA - a.capacityVA ||
        (b.technicalFitPercent ?? 0) - (a.technicalFitPercent ?? 0),
    )[0]

  if (professional) professional.tier = 'professional'

  return candidates
}

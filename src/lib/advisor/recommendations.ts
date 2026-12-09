import type {
  AdvisorProfile,
  AdvisorScoringSettings,
  AdvisorSKU,
  InventorySnapshot,
  RecommendationCandidate,
} from './types'
import {
  assignRecommendationTiers,
  compareCandidates,
  computeConfidence,
  computeOverallScore,
  computeTechnicalFit,
  DEFAULT_ADVISOR_SETTINGS,
  inventoryScore,
  serviceScore,
} from './scoring'

const clampPriority = (value: unknown): number =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0

const positiveOrNull = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null

const INVENTORY_MAX_AGE_MS = 15 * 60 * 1000

const isFreshInventory = (snapshot: InventorySnapshot | undefined): snapshot is InventorySnapshot => {
  if (!snapshot) return false
  const checkedAt = Date.parse(snapshot.checkedAt)
  return Number.isFinite(checkedAt) && Date.now() - checkedAt <= INVENTORY_MAX_AGE_MS
}

export function recommendVerifiedSKUs(input: {
  profile: AdvisorProfile
  skus: AdvisorSKU[]
  inventory?: Record<string, InventorySnapshot>
  settings?: AdvisorScoringSettings
}): {
  candidates: RecommendationCandidate[]
  excluded: number
  requiresEngineer: boolean
  technicalQualified: boolean
  threshold: number
  reason: string | null
} {
  const { profile, skus, inventory = {}, settings = DEFAULT_ADVISOR_SETTINGS } = input
  const threshold = settings.technicalFitThreshold
  const requiredCapacityVA = positiveOrNull(profile.totalLoadVA)

  if (!settings.automaticRecommendationEnabled) {
    return {
      candidates: [],
      excluded: skus.length,
      requiresEngineer: true,
      technicalQualified: false,
      threshold,
      reason: 'Automatic product recommendation is disabled in the Smart Advisor settings.',
    }
  }

  // The first calibrated, auto-match rule set is intentionally limited to
  // stabilizers. Other categories need different engineering checks such as
  // UPS topology/runtime, generator inrush, solar yield or Variac duty.
  if (profile.productCategory !== 'stabilizer') {
    return {
      candidates: [],
      excluded: skus.length,
      requiresEngineer: true,
      technicalQualified: false,
      threshold,
      reason:
        'Automated SKU matching is not yet calibrated for this category. A TBM engineer must validate the application and exact technical configuration.',
    }
  }

  if (
    !profile.productCategory ||
    profile.phase === 'unknown' ||
    !requiredCapacityVA ||
    !profile.confirmedByCustomer ||
    !profile.application ||
    profile.hasMotorLoads !== false ||
    (profile.simultaneousUse !== true && profile.simultaneousUse !== false) ||
    !profile.minInputVoltage ||
    !profile.maxInputVoltage ||
    !profile.technologyPreference ||
    profile.confidence === null ||
    profile.confidence < 70
  ) {
    return {
      candidates: [],
      excluded: skus.length,
      requiresEngineer: true,
      technicalQualified: false,
      threshold,
      reason:
        'A confirmed single/stated phase, load, use case, technology, voltage range and non-motor load profile are required before automatic stabilizer matching.',
    }
  }

  const candidates: RecommendationCandidate[] = []
  let excluded = 0

  for (const sku of skus) {
    if (
      !sku.engineeringVerified ||
      sku.category !== 'stabilizer' ||
      sku.phase !== profile.phase ||
      !sku.technology ||
      sku.technology.toLowerCase() !== profile.technologyPreference.toLowerCase()
    ) {
      excluded += 1
      continue
    }

    if (!Number.isFinite(sku.capacityVA) || sku.capacityVA < requiredCapacityVA) {
      excluded += 1
      continue
    }

    if (
      typeof sku.inputVoltageMin !== 'number' ||
      typeof sku.inputVoltageMax !== 'number' ||
      sku.inputVoltageMin > profile.minInputVoltage ||
      sku.inputVoltageMax < profile.maxInputVoltage
    ) {
      excluded += 1
      continue
    }

    if (sku.technicalRestrictions?.length) {
      excluded += 1
      continue
    }

    const capacityRatio = sku.capacityVA / requiredCapacityVA
    if (capacityRatio > 2.5) {
      excluded += 1
      continue
    }

    const rawSnapshot = inventory[sku.sku]
    const snapShot = isFreshInventory(rawSnapshot) ? rawSnapshot : undefined
    const availability = snapShot?.status ?? 'unknown'
    const deliveryDays = snapShot?.deliveryDays ?? null
    const fit = computeTechnicalFit({
      sku,
      profile,
      requiredCapacityVA,
      settings,
    })
    const candidateServiceScore = serviceScore(sku)
    const overall = computeOverallScore({
      technicalFit: fit.percent,
      inventory: inventoryScore(availability),
      service: candidateServiceScore,
      budget: null,
      commercial: clampPriority(sku.commercialPriority),
      settings,
    })
    const confidence = computeConfidence({
      profileConfidence: profile.confidence,
      technicalFit: fit.percent,
      overallCoveragePercent: overall.coveragePercent,
    })

    const scoreNotes: string[] = []
    if (rawSnapshot && !snapShot) {
      scoreNotes.push('The inventory snapshot is stale or has an invalid checked-at timestamp.')
    }
    if (!snapShot || snapShot.status === 'unknown') {
      scoreNotes.push('Live stock and delivery are not verified by an inventory API.')
    }
    if (overall.breakdown.service === null) scoreNotes.push('Service score and warranty are not fully verified.')
    if (overall.breakdown.budget === null) scoreNotes.push('Price and budget fit are not verified by a price API.')
    if (overall.score === null) {
      scoreNotes.push(
        `The weighted overall score is hidden because verified component coverage is ${overall.coveragePercent}% (minimum 80%).`,
      )
    }
    if (fit.breakdown.dataCompleteness < 100) {
      scoreNotes.push('Some verified technical fields are missing from this SKU record.')
    }

    const technicalReasons = [
      'The SKU has been explicitly engineering-verified in the TBM admin catalog.',
      'Product category, electrical phase and requested stabilizer technology match.',
      'Verified rated capacity covers the stated apparent load within the configured sizing range.',
      'The verified input-voltage range covers the measured site minimum and maximum.',
      'No unresolved SKU-specific technical restrictions are recorded.',
      `Computed technical fit is ${fit.percent}% using the configured transparent scoring rubric.`,
    ]

    candidates.push({
      sku: sku.sku,
      productSlug: sku.productSlug,
      productTitle: sku.productTitle,
      productUrl: sku.productUrl,
      datasheetUrl: sku.datasheetUrl,
      catalogUrl: sku.catalogUrl,
      category: sku.category,
      technology: sku.technology,
      phase: sku.phase,
      capacityVA: sku.capacityVA,
      technicalFitPercent: fit.percent,
      technicalFitBreakdown: fit.breakdown,
      technicalReasons,
      recommendationStatus:
        fit.percent >= threshold ? 'technically_qualified' : 'preliminary',
      availability,
      deliveryDays,
      warrantyMonths: sku.warrantyMonths ?? null,
      serviceScore: candidateServiceScore,
      commercialPriority: clampPriority(sku.commercialPriority),
      overallScore: overall.score,
      overallScoreCoverage: overall.coveragePercent,
      overallScoreBreakdown: overall.breakdown,
      confidencePercent: confidence,
      scoreNotes,
      requiresStockCheck: !snapShot || snapShot.status === 'unknown',
    })
  }

  candidates.sort(compareCandidates)
  const topCandidates = candidates.slice(0, 3)
  const tieredCandidates = assignRecommendationTiers({
    candidates: topCandidates,
    settings,
  })
  const technicalQualified = tieredCandidates.some(
    (candidate) => candidate.recommendationStatus === 'technically_qualified',
  )

  let reason: string | null = null
  if (!tieredCandidates.length) {
    reason = 'No engineering-verified SKU passed every stabilizer filter. Refer the case to a TBM specialist.'
  } else if (technicalQualified) {
    reason =
      `These candidates meet the configured ${threshold}% technical-fit threshold. ` +
      'Live stock, delivery, price and budget are not verified; confirm them with TBM before a final quotation or reservation.'
  } else {
    reason =
      `The closest candidates are below the configured ${threshold}% technical-fit threshold. ` +
      'A TBM engineer must review the application before a final recommendation.'
  }

  const requiresEngineer =
    !technicalQualified ||
    profile.engineerReviewReasons.length > 0 ||
    (profile.confidence !== null && profile.confidence < 70)

  return {
    candidates: tieredCandidates,
    excluded,
    requiresEngineer,
    technicalQualified,
    threshold,
    reason,
  }
}

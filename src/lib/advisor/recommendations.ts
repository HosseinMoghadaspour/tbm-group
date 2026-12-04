import type {
  AdvisorProfile,
  AdvisorSKU,
  RecommendationCandidate,
} from './types'

const clampPriority = (value: unknown): number =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0

export function recommendVerifiedSKUs(input: {
  profile: AdvisorProfile
  skus: AdvisorSKU[]
}): {
  candidates: RecommendationCandidate[]
  excluded: number
  requiresEngineer: boolean
  reason: string | null
} {
  const { profile, skus } = input
  const requiredCapacityVA =
    typeof profile.totalLoadVA === 'number' && profile.totalLoadVA > 0
      ? profile.totalLoadVA
      : null

  // The first calibrated, auto-match rule set is intentionally limited to
  // stabilizers. Other categories need different engineering checks such as
  // UPS topology/runtime, generator inrush, solar yield or Variac duty.
  if (profile.productCategory !== 'stabilizer') {
    return {
      candidates: [],
      excluded: skus.length,
      requiresEngineer: true,
      reason: 'Automated SKU matching is not yet calibrated for this category. A TBM engineer must validate the application and exact technical configuration.',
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
      reason: 'A confirmed single/stated phase, load, use case, technology, voltage range and non-motor load profile are required before automatic stabilizer matching.',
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

    const reasons = [
      'The product SKU has been explicitly engineering-verified in the TBM admin catalog.',
      'Product category, electrical phase and requested stabilizer technology match.',
      'Verified rated capacity covers the stated apparent load within the configured sizing range.',
      'The verified input-voltage range covers the measured site minimum and maximum.',
      'No unresolved SKU-specific technical restrictions are recorded.',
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
      technicalFitPercent: null,
      technicalReasons: reasons,
      availability: 'unknown',
      deliveryDays: null,
      warrantyMonths: sku.warrantyMonths ?? null,
      commercialPriority: clampPriority(sku.commercialPriority),
      overallScore: null,
      requiresStockCheck: true,
    })
  }

  // Keep the approved catalog order until an engineering scoring rubric is
  // approved. Commercial priority must not become a substitute ranking.
  return {
    candidates: candidates.slice(0, 3),
    excluded,
    requiresEngineer: true,
    reason: candidates.length
      ? 'These are preliminary pre-screen candidates only. TBM has not yet approved the numeric Technical Fit rubric needed to apply the 85% threshold. A qualified engineer must approve the match. Live stock, delivery, service score, budget and price are also unverified.'
      : 'No engineering-verified SKU passed every stabilizer filter. Refer the case to a TBM specialist.',
  }
}

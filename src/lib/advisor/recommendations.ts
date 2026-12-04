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

  if (profile.productCategory === 'protector') {
    return {
      candidates: [],
      excluded: skus.length,
      requiresEngineer: true,
      reason: 'Protector matching requires a verified ampere-rating and protection-threshold SKU schema; no automatic recommendation is enabled for this category yet.',
    }
  }

  if (!profile.productCategory || profile.phase === 'unknown' || !requiredCapacityVA) {
    return {
      candidates: [],
      excluded: skus.length,
      requiresEngineer: true,
      reason: 'Category, phase and a verified apparent-load value are required before matching.',
    }
  }

  if (profile.productCategory === 'stabilizer' && (!profile.minInputVoltage || !profile.maxInputVoltage)) {
    return {
      candidates: [],
      excluded: skus.length,
      requiresEngineer: true,
      reason: 'Minimum and maximum input-voltage measurements are required for stabilizer matching.',
    }
  }

  const candidates: RecommendationCandidate[] = []
  let excluded = 0

  for (const sku of skus) {
    if (sku.category !== profile.productCategory || sku.phase !== profile.phase) {
      excluded += 1
      continue
    }

    if (!Number.isFinite(sku.capacityVA) || sku.capacityVA < requiredCapacityVA) {
      excluded += 1
      continue
    }

    if (
      profile.technologyPreference &&
      (!sku.technology || sku.technology.toLowerCase() !== profile.technologyPreference.toLowerCase())
    ) {
      excluded += 1
      continue
    }

    // A restriction requires specialist review; it is not safe to silently
    // rank the SKU as an automatic recommendation.
    if (sku.technicalRestrictions?.length) {
      excluded += 1
      continue
    }

    if (profile.productCategory === 'stabilizer') {
      if (
        typeof sku.inputVoltageMin !== 'number' ||
        typeof sku.inputVoltageMax !== 'number' ||
        sku.inputVoltageMin > profile.minInputVoltage! ||
        sku.inputVoltageMax < profile.maxInputVoltage!
      ) {
        excluded += 1
        continue
      }
    }

    const capacityRatio = sku.capacityVA / requiredCapacityVA
    const capacityScore =
      capacityRatio <= 1.2 ? 35 :
      capacityRatio <= 1.5 ? 30 :
      capacityRatio <= 2 ? 25 : 18
    const hasInputRangeRequirement = profile.productCategory === 'stabilizer'
    const applicableTechnicalWeight = hasInputRangeRequirement ? 100 : 85
    const score = 25 + 25 + capacityScore + (hasInputRangeRequirement ? 15 : 0)
    const technicalFitPercent = Math.min(
      100,
      Math.round((score / applicableTechnicalWeight) * 100),
    )

    if (technicalFitPercent < 85) {
      excluded += 1
      continue
    }

    const reasons = [
      'Product category and electrical phase match the stated requirement.',
      'Verified nominal capacity is not below the calculated load.',
    ]
    if (profile.productCategory === 'stabilizer') {
      reasons.push('The verified input-voltage regulation range covers the measured site voltage range.')
    }
    candidates.push({
      sku: sku.sku,
      productSlug: sku.productSlug,
      productTitle: sku.productTitle,
      category: sku.category,
      technology: sku.technology,
      phase: sku.phase,
      capacityVA: sku.capacityVA,
      technicalFitPercent,
      technicalReasons: reasons,
      availability: 'unknown',
      deliveryDays: null,
      warrantyMonths: sku.warrantyMonths ?? null,
      commercialPriority: clampPriority(sku.commercialPriority),
      // Inventory, delivery and budget data are not connected in this deployment.
      // An overall commercial score would therefore be misleading.
      overallScore: null,
      requiresStockCheck: true,
    })
  }

  candidates.sort((a, b) => {
    if (b.technicalFitPercent !== a.technicalFitPercent) {
      return b.technicalFitPercent - a.technicalFitPercent
    }
    // Commercial priority is a tie-breaker only after technical qualification.
    return b.commercialPriority - a.commercialPriority
  })

  return {
    candidates: candidates.slice(0, 3),
    excluded,
    requiresEngineer: candidates.length === 0,
    reason: candidates.length
      ? 'Technical matching is based only on verified SKU data; inventory, delivery and price remain unconfirmed.'
      : 'No verified SKU satisfies the engineering filters. Refer the case to a TBM specialist.',
  }
}

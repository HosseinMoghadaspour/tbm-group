import type {
  AdvisorLoadItem,
  AdvisorProfile,
  EngineeringAssessment,
  LeadAssessment,
} from './types'

const isFinitePositive = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0

export function calculateApparentPowerVA(loads: AdvisorLoadItem[]): number | null {
  if (!loads.length) return null

  let totalVA = 0
  for (const load of loads) {
    if (!isFinitePositive(load.quantity) || !isFinitePositive(load.wattsEach)) return null
    if (!isFinitePositive(load.powerFactor) || load.powerFactor > 1) return null
    totalVA += (load.quantity * load.wattsEach) / load.powerFactor
  }

  return Number.isFinite(totalVA) && totalVA > 0 ? Math.ceil(totalVA) : null
}

export function estimateBatteryRuntimeMinutes(input: {
  loadW: number
  batteryCount: number
  batteryVoltage: number
  batteryAh: number
  inverterEfficiency: number
  usableDepthOfDischarge: number
}): number | null {
  const {
    loadW,
    batteryCount,
    batteryVoltage,
    batteryAh,
    inverterEfficiency,
    usableDepthOfDischarge,
  } = input

  if (
    !isFinitePositive(loadW) ||
    !isFinitePositive(batteryCount) ||
    !isFinitePositive(batteryVoltage) ||
    !isFinitePositive(batteryAh) ||
    !isFinitePositive(inverterEfficiency) ||
    inverterEfficiency > 1 ||
    !isFinitePositive(usableDepthOfDischarge) ||
    usableDepthOfDischarge > 1
  ) {
    return null
  }

  const usableEnergyWh =
    batteryCount * batteryVoltage * batteryAh * inverterEfficiency * usableDepthOfDischarge

  return Math.floor((usableEnergyWh / loadW) * 60)
}

export function assessEngineeringReadiness(profile: AdvisorProfile): EngineeringAssessment {
  const missingInformation: string[] = []
  const escalationReasons = [...profile.engineerReviewReasons]

  if (!profile.productCategory) missingInformation.push('productCategory')
  if (profile.phase === 'unknown') missingInformation.push('phase')

  const hasLoads = profile.loads.length > 0 || isFinitePositive(profile.totalLoadW)
  if (!hasLoads) missingInformation.push('loadDetails')

  const estimatedLoadVA =
    isFinitePositive(profile.totalLoadVA)
      ? Math.ceil(profile.totalLoadVA)
      : profile.loads.length
        ? calculateApparentPowerVA(profile.loads)
        : null

  if (hasLoads && estimatedLoadVA === null) {
    missingInformation.push('powerFactorOrVerifiedVA')
  }

  if (profile.productCategory === 'stabilizer') {
    if (!isFinitePositive(profile.minInputVoltage)) missingInformation.push('minInputVoltage')
    if (!isFinitePositive(profile.maxInputVoltage)) missingInformation.push('maxInputVoltage')
    if (
      isFinitePositive(profile.minInputVoltage) &&
      isFinitePositive(profile.maxInputVoltage) &&
      profile.minInputVoltage >= profile.maxInputVoltage
    ) {
      escalationReasons.push('Voltage range is inconsistent and needs confirmation.')
    }
    if (profile.hasMotorLoads) {
      escalationReasons.push('Motor starting current and starting method need engineering review.')
    }
  }

  if (profile.productCategory === 'ups' && profile.requiredRuntimeMinutes) {
    escalationReasons.push('Battery bank and runtime must be validated against a verified UPS DC bus and battery configuration.')
  }

  if (
    profile.productCategory === 'diesel_project' ||
    profile.productCategory === 'solar' ||
    profile.intent === 'industrial_project'
  ) {
    escalationReasons.push('Project engineering review is required before a final equipment selection.')
  }

  if (profile.phase === 'three' && profile.productCategory === 'ups') {
    escalationReasons.push('Three-phase UPS projects require an engineer to confirm topology and load conditions.')
  }

  if (profile.urgency === 'sos') {
    escalationReasons.push('SOS request: prioritize direct contact with a TBM specialist.')
  }

  const uniqueEscalationReasons = [...new Set(escalationReasons)]

  return {
    readyForTechnicalMatch: missingInformation.length === 0 && uniqueEscalationReasons.length === 0,
    requiresEngineer: uniqueEscalationReasons.length > 0,
    missingInformation: [...new Set(missingInformation)],
    escalationReasons: uniqueEscalationReasons,
    estimatedLoadVA,
  }
}

export function assessLead(profile: AdvisorProfile, hasContactDetails: boolean): LeadAssessment {
  const reasons: string[] = []
  const timeframe = profile.purchaseTimeframe
  const urgent = profile.urgency === 'urgent' || profile.urgency === 'sos'
  const clearIntent = [
    'product_selection',
    'price_quote',
    'proforma_invoice',
    'check_stock_delivery',
  ].includes(profile.intent)

  if (profile.engineerReviewReasons.length || profile.urgency === 'sos') {
    reasons.push('Requires technical or urgent human follow-up.')
    return { score: 'TECHNICAL', reasons }
  }

  if (
    hasContactDetails &&
    clearIntent &&
    (timeframe === 'today' || timeframe === 'this_week' || urgent)
  ) {
    reasons.push('Contact details supplied with clear near-term purchase intent.')
    return { score: 'HOT', reasons }
  }

  if (profile.productCategory && clearIntent) {
    reasons.push('Product need is identified, but purchase timing or contact readiness is incomplete.')
    return { score: 'WARM', reasons }
  }

  reasons.push('Visitor is still researching or has not yet described a specific purchase need.')
  return { score: 'INFORMATION', reasons }
}

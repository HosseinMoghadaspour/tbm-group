import type {
  AdvisorLoadItem,
  AdvisorProfile,
  EngineeringAssessment,
  LeadAssessment,
} from './types'

const isFinitePositive = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0

export function calculateApparentPowerFromVoltageCurrent(input: {
  voltage: number
  currentAmps: number
  phase: 'single' | 'three'
  balancedThreePhaseConfirmed?: boolean
}): number | null {
  const { voltage, currentAmps, phase } = input
  if (!isFinitePositive(voltage) || !isFinitePositive(currentAmps)) return null
  if (phase === 'three' && !input.balancedThreePhaseConfirmed) return null

  const apparentPower = phase === 'three'
    ? Math.sqrt(3) * voltage * currentAmps
    : voltage * currentAmps

  return Number.isFinite(apparentPower) && apparentPower > 0
    ? Math.ceil(apparentPower)
    : null
}

export function calculateApparentPowerVA(
  loads: AdvisorLoadItem[],
  simultaneousUse?: boolean | null,
): number | null {
  if (!loads.length) return null

  let activeLoads = loads
  if (loads.length > 1) {
    if (simultaneousUse === true) {
      activeLoads = loads
    } else {
      if (loads.some((load) => typeof load.simultaneous !== 'boolean')) return null
      activeLoads = loads.filter((load) => load.simultaneous === true)
    }
  }

  if (!activeLoads.length) return null

  let totalVA = 0
  for (const load of activeLoads) {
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
  if (profile.confidence === null) missingInformation.push('confidence')
  if (profile.phase === 'three' && !profile.threePhaseBalancedConfirmed && (profile.measuredLoadCurrentAmps || profile.productCategory === 'stabilizer' || profile.productCategory === 'variac')) {
    missingInformation.push('threePhaseBalanceConfirmation')
  }

  const hasLoads =
    profile.loads.length > 0 ||
    isFinitePositive(profile.totalLoadW) ||
    isFinitePositive(profile.totalLoadVA) ||
    isFinitePositive(profile.measuredLoadCurrentAmps) ||
    isFinitePositive(profile.projectData?.currentAmps) ||
    (isFinitePositive(profile.measuredLoadVoltage) && isFinitePositive(profile.measuredLoadCurrentAmps))
  if (!hasLoads) missingInformation.push('loadDetails')

  const measuredCurrentVA =
    profile.phase !== 'unknown' &&
    isFinitePositive(profile.measuredLoadVoltage) &&
    isFinitePositive(profile.measuredLoadCurrentAmps)
      ? calculateApparentPowerFromVoltageCurrent({
          voltage: profile.measuredLoadVoltage,
          currentAmps: profile.measuredLoadCurrentAmps,
          phase: profile.phase,
          balancedThreePhaseConfirmed: profile.threePhaseBalancedConfirmed,
        })
      : null

  const variacCurrentVA =
    profile.productCategory === 'variac' &&
    profile.phase !== 'unknown' &&
    isFinitePositive(profile.projectData?.inputVoltage) &&
    isFinitePositive(profile.projectData?.currentAmps)
      ? calculateApparentPowerFromVoltageCurrent({
          voltage: profile.projectData.inputVoltage,
          currentAmps: profile.projectData.currentAmps,
          phase: profile.phase,
          balancedThreePhaseConfirmed: profile.threePhaseBalancedConfirmed,
        })
      : null

  const estimatedLoadVA =
    isFinitePositive(profile.totalLoadVA)
      ? Math.ceil(profile.totalLoadVA)
      : profile.loads.length
        ? calculateApparentPowerVA(profile.loads, profile.simultaneousUse)
        : measuredCurrentVA ?? variacCurrentVA

  if (hasLoads && estimatedLoadVA === null) {
    missingInformation.push('powerFactorOrVerifiedVA')
  }

  let estimatedRuntimeMinutes: number | null = null
  if (profile.productCategory === 'ups' && profile.requiredRuntimeMinutes) {
    if (!isFinitePositive(profile.totalLoadW)) missingInformation.push('totalLoadW')
    if (!isFinitePositive(profile.batteryCount)) missingInformation.push('batteryCount')
    if (!isFinitePositive(profile.batteryVoltage)) missingInformation.push('batteryVoltage')
    if (!isFinitePositive(profile.batteryAh)) missingInformation.push('batteryAh')
    if (!isFinitePositive(profile.dcBusVoltage)) missingInformation.push('dcBusVoltage')
    if (!isFinitePositive(profile.batterySeriesCount)) missingInformation.push('batterySeriesCount')
    if (!isFinitePositive(profile.batteryParallelStrings)) missingInformation.push('batteryParallelStrings')
    if (
      isFinitePositive(profile.batteryCount) &&
      isFinitePositive(profile.batterySeriesCount) &&
      isFinitePositive(profile.batteryParallelStrings) &&
      (
        !Number.isInteger(profile.batterySeriesCount) ||
        !Number.isInteger(profile.batteryParallelStrings) ||
        !Number.isInteger(profile.batteryCount) ||
        profile.batterySeriesCount * profile.batteryParallelStrings !== profile.batteryCount
      )
    ) {
      escalationReasons.push('Battery count does not equal the stated series count multiplied by parallel strings.')
    }
    if (
      isFinitePositive(profile.batteryVoltage) &&
      isFinitePositive(profile.dcBusVoltage) &&
      isFinitePositive(profile.batterySeriesCount) &&
      Math.abs(profile.batteryVoltage * profile.batterySeriesCount - profile.dcBusVoltage) >
        Math.max(1, profile.dcBusVoltage * 0.02)
    ) {
      escalationReasons.push('Battery series voltage does not match the UPS DC-bus voltage.')
    }
    if (!isFinitePositive(profile.inverterEfficiency) || profile.inverterEfficiency! > 1) {
      missingInformation.push('verifiedInverterEfficiency')
    }
    if (!isFinitePositive(profile.usableDepthOfDischarge) || profile.usableDepthOfDischarge! > 1) {
      missingInformation.push('verifiedDepthOfDischarge')
    }

    if (
      isFinitePositive(profile.totalLoadW) &&
      isFinitePositive(profile.batteryCount) &&
      isFinitePositive(profile.batterySeriesCount) &&
      isFinitePositive(profile.batteryParallelStrings) &&
      Number.isInteger(profile.batterySeriesCount) &&
      Number.isInteger(profile.batteryParallelStrings) &&
      Number.isInteger(profile.batteryCount) &&
      profile.batteryCount === profile.batterySeriesCount * profile.batteryParallelStrings &&
      isFinitePositive(profile.batteryVoltage) &&
      Math.abs(profile.dcBusVoltage! - profile.batteryVoltage * profile.batterySeriesCount) <=
        Math.max(1, profile.dcBusVoltage! * 0.02) &&
      isFinitePositive(profile.batteryAh) &&
      isFinitePositive(profile.inverterEfficiency) &&
      profile.inverterEfficiency <= 1 &&
      isFinitePositive(profile.usableDepthOfDischarge) &&
      profile.usableDepthOfDischarge <= 1
    ) {
      estimatedRuntimeMinutes = estimateBatteryRuntimeMinutes({
        loadW: profile.totalLoadW,
        batteryCount: profile.batteryCount,
        batteryVoltage: profile.batteryVoltage,
        batteryAh: profile.batteryAh,
        inverterEfficiency: profile.inverterEfficiency,
        usableDepthOfDischarge: profile.usableDepthOfDischarge,
      })
    }

    if (estimatedRuntimeMinutes !== null && estimatedRuntimeMinutes < profile.requiredRuntimeMinutes) {
      escalationReasons.push('The provided battery configuration does not meet the requested runtime estimate.')
    }
    if (estimatedRuntimeMinutes !== null) {
      escalationReasons.push('Battery series/parallel arrangement and DC-bus compatibility must be confirmed by a TBM engineer.')
    }
  }

  if (profile.productCategory === 'protector' && !isFinitePositive(profile.measuredLoadCurrentAmps)) {
    missingInformation.push('measuredLoadCurrentAmps')
  }

  if (profile.loads.length > 1 && profile.simultaneousUse !== true && profile.simultaneousUse !== false) {
    missingInformation.push('simultaneousUse')
  }

  if (profile.productCategory === 'stabilizer') {
    if (!profile.technologyPreference) missingInformation.push('technologyPreference')
    if (profile.hasMotorLoads === undefined) missingInformation.push('hasMotorLoads')
    if (profile.simultaneousUse !== true && profile.simultaneousUse !== false) missingInformation.push('simultaneousUse')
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

  if (
    profile.hasMotorLoads &&
    (profile.productCategory === 'ups' ||
      profile.productCategory === 'generator' ||
      profile.productCategory === 'diesel_project')
  ) {
    escalationReasons.push('Motor starting demand and transient response require engineering verification.')
  }

  const application = [profile.application, profile.projectData?.projectType].filter(Boolean).join(' ').toLowerCase()
  if (/hospital|بیمارستان|مستشفى|medical critical|تجهیزات پزشکی حیاتی|طبی حساس|data.?cent(er|re)|دیتاسنتر|مركز البيانات/.test(application)) {
    escalationReasons.push('Critical medical or data-centre application requires a qualified TBM engineer.')
  }

  if (profile.confidence !== null && profile.confidence < 70) {
    escalationReasons.push('The extracted requirement confidence is below the automatic recommendation threshold.')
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
    estimatedRuntimeMinutes,
  }
}

export function assessLead(
  profile: AdvisorProfile,
  hasContactDetails: boolean,
  hasVerifiedAvailableStock = false,
): LeadAssessment {
  const reasons: string[] = []
  const timeframe = profile.purchaseTimeframe
  const urgent = profile.urgency === 'urgent' || profile.urgency === 'sos'
  const clearIntent = [
    'product_selection',
    'price_quote',
    'proforma_invoice',
    'check_stock_delivery',
    'compare_products',
    'after_sales',
  ].includes(profile.intent)

  if (
    profile.engineerReviewReasons.length ||
    profile.urgency === 'sos' ||
    profile.intent === 'human_expert' ||
    profile.intent === 'industrial_project' ||
    profile.productCategory === 'solar' ||
    profile.productCategory === 'diesel_project'
  ) {
    reasons.push('Requires technical or urgent human follow-up.')
    return { score: 'TECHNICAL', reasons }
  }

  if (
    hasContactDetails &&
    Boolean(profile.productCategory) &&
    hasVerifiedAvailableStock &&
    clearIntent &&
    (timeframe === 'today' || timeframe === 'this_week' || urgent)
  ) {
    reasons.push('Contact details supplied with clear near-term purchase intent.')
    return { score: 'HOT', reasons }
  }

  if (profile.productCategory && clearIntent) {
    reasons.push(
      hasContactDetails && (timeframe === 'today' || timeframe === 'this_week' || urgent)
        ? 'Near-term purchase intent is known, but stock is not verified by a live inventory provider.'
        : 'Product need is identified, but purchase timing or contact readiness is incomplete.',
    )
    return { score: 'WARM', reasons }
  }

  reasons.push('Visitor is still researching or has not yet described a specific purchase need.')
  return { score: 'INFORMATION', reasons }
}

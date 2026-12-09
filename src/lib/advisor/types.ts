export type AdvisorLocale = 'fa' | 'en' | 'ar'

export type AdvisorIntent =
  | 'product_selection'
  | 'power_problem'
  | 'compare_products'
  | 'check_stock_delivery'
  | 'industrial_project'
  | 'price_quote'
  | 'proforma_invoice'
  | 'after_sales'
  | 'human_expert'
  | 'unknown'

export type ProductCategory =
  | 'stabilizer'
  | 'ups'
  | 'protector'
  | 'generator'
  | 'solar'
  | 'variac'
  | 'diesel_project'
  | 'other'

export type Phase = 'single' | 'three' | 'unknown'
export type Urgency = 'unknown' | 'normal' | 'important' | 'urgent' | 'sos'
export type PurchaseTimeframe = 'today' | 'this_week' | 'this_month' | 'one_to_three_months' | 'researching' | 'unknown'
export type LeadScore = 'HOT' | 'WARM' | 'TECHNICAL' | 'INFORMATION'

export type AdvisorLoadItem = {
  name?: string
  quantity?: number
  wattsEach?: number
  powerFactor?: number
  isMotor?: boolean
  simultaneous?: boolean
  notes?: string
}

export type AdvisorProjectData = {
  projectType?: string | null
  objective?: string | null
  monthlyConsumptionKWh?: number | null
  dailyConsumptionKWh?: number | null
  peakLoadW?: number | null
  backupAutonomyDays?: number | null
  siteAreaSqm?: number | null
  roofType?: string | null
  shading?: string | null
  projectCapacityKW?: number | null
  largestMotorKW?: number | null
  startingMethod?: string | null
  runtimeHoursPerDay?: number | null
  portable?: boolean | null
  electricStart?: boolean | null
  altitudeMeters?: number | null
  ambientTemperatureC?: number | null
  noiseLimitDB?: number | null
  canopy?: boolean | null
  atsRequired?: boolean | null
  synchronizationRequired?: boolean | null
  fuelTankCapacityLiters?: number | null
  exhaustNotes?: string | null
  ventilationNotes?: string | null
  inputVoltage?: number | null
  outputVoltageMin?: number | null
  outputVoltageMax?: number | null
  currentAmps?: number | null
  accuracyPercent?: number | null
  duty?: 'continuous' | 'intermittent' | null
  notes?: string | null
}

export type AdvisorProfile = {
  intent: AdvisorIntent
  productCategory: ProductCategory | null
  application?: string | null
  problemSymptom?: string | null
  projectData?: AdvisorProjectData | null
  customerType?: string | null
  company?: string | null
  city?: string | null
  phase: Phase
  loads: AdvisorLoadItem[]
  totalLoadW?: number | null
  totalLoadVA?: number | null
  breakerAmps?: number | null
  minInputVoltage?: number | null
  maxInputVoltage?: number | null
  requiredRuntimeMinutes?: number | null
  batteryCount?: number | null
  batterySeriesCount?: number | null
  batteryParallelStrings?: number | null
  batteryVoltage?: number | null
  batteryAh?: number | null
  dcBusVoltage?: number | null
  inverterEfficiency?: number | null
  usableDepthOfDischarge?: number | null
  measuredLoadVoltage?: number | null
  measuredLoadCurrentAmps?: number | null
  threePhaseBalancedConfirmed?: boolean
  budget?: string | null
  purchaseTimeframe: PurchaseTimeframe
  urgency: Urgency
  installationLocation?: string | null
  hasMotorLoads?: boolean
  simultaneousUse?: boolean | null
  technologyPreference?: string | null
  modelNumbers?: string[]
  serialOrNameplateText?: string | null
  confirmedByCustomer: boolean
  confidence: number | null
  missingInformation: string[]
  engineerReviewReasons: string[]
  summary?: string | null
}

export type AdvisorSKU = {
  sku: string
  productSlug: string
  productTitle: string
  category: ProductCategory
  engineeringVerified: boolean
  technology?: string
  phase: 'single' | 'three'
  capacityVA: number
  inputVoltageMin?: number
  inputVoltageMax?: number
  outputVoltageMin?: number
  outputVoltageMax?: number
  powerFactor?: number
  efficiency?: number
  warrantyMonths?: number
  serviceScore?: number
  technicalRestrictions?: string[]
  targetProduct?: boolean
  commercialPriority?: number
  targetSegments?: string[]
  campaignStart?: string
  campaignEnd?: string
  datasheetUrl?: string
  catalogUrl?: string
  productUrl?: string
}

export type InventoryStatus = 'available' | 'limited' | 'orderable' | 'project_only' | 'unavailable' | 'unknown'

export type InventorySnapshot = {
  sku: string
  physicalStock: number
  reservedStock: number
  confirmedPendingOrders: number
  availableStock: number
  deliveryDays?: number | null
  status: InventoryStatus
  checkedAt: string
}

export type AdvisorTechnicalFitWeights = {
  capacity: number
  voltage: number
  dataCompleteness: number
  technology: number
}

export type AdvisorOverallWeights = {
  technical: number
  inventory: number
  service: number
  budget: number
  commercial: number
}

export type AdvisorScoringSettings = {
  automaticRecommendationEnabled: boolean
  technicalFitThreshold: number
  technicalFitWeights: AdvisorTechnicalFitWeights
  overallWeights: AdvisorOverallWeights
  showProvisionalTiers: boolean
}

export type RecommendationTier = 'recommended' | 'economic' | 'professional'
export type RecommendationStatus = 'preliminary' | 'technically_qualified'

export type TechnicalFitBreakdown = {
  capacity: number
  voltage: number
  dataCompleteness: number
  technology: number
}

export type OverallScoreBreakdown = {
  technical: number
  inventory: number | null
  service: number | null
  budget: number | null
  commercial: number | null
}

export type RecommendationCandidate = {
  sku: string
  productSlug: string
  productTitle: string
  productUrl?: string
  datasheetUrl?: string
  catalogUrl?: string
  category: ProductCategory
  technology?: string
  phase: 'single' | 'three'
  capacityVA: number
  technicalFitPercent: number | null
  technicalFitBreakdown: TechnicalFitBreakdown | null
  technicalReasons: string[]
  recommendationStatus: RecommendationStatus
  tier?: RecommendationTier
  availability: 'unknown' | InventoryStatus
  deliveryDays: number | null
  warrantyMonths: number | null
  serviceScore: number | null
  commercialPriority: number
  overallScore: number | null
  overallScoreCoverage: number
  overallScoreBreakdown: OverallScoreBreakdown | null
  confidencePercent: number | null
  scoreNotes: string[]
  requiresStockCheck: boolean
}

export type EngineeringAssessment = {
  readyForTechnicalMatch: boolean
  requiresEngineer: boolean
  missingInformation: string[]
  escalationReasons: string[]
  estimatedLoadVA: number | null
  estimatedRuntimeMinutes: number | null
}

export type LeadAssessment = {
  score: LeadScore
  reasons: string[]
}

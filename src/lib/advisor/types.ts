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
export type Urgency = 'normal' | 'important' | 'urgent' | 'sos'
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

export type AdvisorProfile = {
  intent: AdvisorIntent
  productCategory: ProductCategory | null
  application?: string | null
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
  batteryVoltage?: number | null
  batteryAh?: number | null
  dcBusVoltage?: number | null
  inverterEfficiency?: number | null
  usableDepthOfDischarge?: number | null
  measuredLoadVoltage?: number | null
  measuredLoadCurrentAmps?: number | null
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

export type RecommendationCandidate = {
  sku: string
  productSlug: string
  productTitle: string
  category: ProductCategory
  technology?: string
  phase: 'single' | 'three'
  capacityVA: number
  technicalFitPercent: number
  technicalReasons: string[]
  availability: 'unknown' | InventoryStatus
  deliveryDays: number | null
  warrantyMonths: number | null
  commercialPriority: number
  overallScore: number | null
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

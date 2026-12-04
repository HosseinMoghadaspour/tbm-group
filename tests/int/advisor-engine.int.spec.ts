import { describe, expect, it } from 'vitest'

import {
  assessEngineeringReadiness,
  assessLead,
  calculateApparentPowerFromVoltageCurrent,
  calculateApparentPowerVA,
  estimateBatteryRuntimeMinutes,
} from '@/lib/advisor/engineering'
import { getNextAdvisorQuestion } from '@/lib/advisor/flow'
import { recommendVerifiedSKUs } from '@/lib/advisor/recommendations'
import type { AdvisorProfile, AdvisorSKU } from '@/lib/advisor/types'

function makeProfile(overrides: Partial<AdvisorProfile> = {}): AdvisorProfile {
  return {
    intent: 'product_selection',
    productCategory: 'stabilizer',
    application: 'Residential whole-building supply',
    phase: 'single',
    loads: [{ name: 'Electrical loads', quantity: 1, wattsEach: 6000, powerFactor: 1 }],
    totalLoadW: 6000,
    totalLoadVA: 6000,
    breakerAmps: 32,
    minInputVoltage: 160,
    maxInputVoltage: 250,
    requiredRuntimeMinutes: null,
    purchaseTimeframe: 'this_week',
    urgency: 'normal',
    hasMotorLoads: false,
    simultaneousUse: true,
    technologyPreference: 'servo',
    confirmedByCustomer: true,
    confidence: 95,
    missingInformation: [],
    engineerReviewReasons: [],
    ...overrides,
  }
}

function makeSKU(overrides: Partial<AdvisorSKU> = {}): AdvisorSKU {
  return {
    sku: 'VERIFIED-SKU',
    productSlug: 'verified-stabilizer',
    productTitle: 'Verified stabilizer',
    category: 'stabilizer',
    engineeringVerified: true,
    technology: 'servo',
    phase: 'single',
    capacityVA: 7200,
    inputVoltageMin: 140,
    inputVoltageMax: 260,
    warrantyMonths: 24,
    commercialPriority: 20,
    technicalRestrictions: [],
    ...overrides,
  }
}

describe('Smart Power Advisor engineering calculations', () => {
  it('converts watts to VA only with an explicit valid power factor', () => {
    expect(
      calculateApparentPowerVA([
        { quantity: 2, wattsEach: 1000, powerFactor: 0.8 },
      ]),
    ).toBe(2500)

    expect(
      calculateApparentPowerVA([
        { quantity: 1, wattsEach: 1000 },
      ]),
    ).toBeNull()

    expect(
      calculateApparentPowerVA([
        { quantity: 1, wattsEach: 1000, powerFactor: 1.2 },
      ]),
    ).toBeNull()

    expect(
      calculateApparentPowerVA([
        { quantity: 1, wattsEach: 1000, powerFactor: 1 },
        { quantity: 1, wattsEach: 500, powerFactor: 1 },
      ]),
    ).toBeNull()

    expect(
      calculateApparentPowerVA([
        { quantity: 1, wattsEach: 1000, powerFactor: 1 },
        { quantity: 1, wattsEach: 500, powerFactor: 1 },
      ], true),
    ).toBe(1500)

    expect(
      calculateApparentPowerVA([
        { quantity: 1, wattsEach: 1000, powerFactor: 1, simultaneous: true },
        { quantity: 1, wattsEach: 500, powerFactor: 1, simultaneous: false },
      ], false),
    ).toBe(1000)
  })

  it('uses the single-phase and balanced three-phase apparent-power formulas', () => {
    expect(
      calculateApparentPowerFromVoltageCurrent({
        voltage: 230,
        currentAmps: 10,
        phase: 'single',
      }),
    ).toBe(2300)

    expect(
      calculateApparentPowerFromVoltageCurrent({
        voltage: 400,
        currentAmps: 10,
        phase: 'three',
      }),
    ).toBeNull()

    expect(
      calculateApparentPowerFromVoltageCurrent({
        voltage: 400,
        currentAmps: 10,
        phase: 'three',
        balancedThreePhaseConfirmed: true,
      }),
    ).toBe(6929)
  })

  it('estimates battery runtime only from positive, bounded electrical inputs', () => {
    expect(
      estimateBatteryRuntimeMinutes({
        loadW: 600,
        batteryCount: 4,
        batteryVoltage: 12,
        batteryAh: 100,
        inverterEfficiency: 0.9,
        usableDepthOfDischarge: 0.8,
      }),
    ).toBe(345)

    expect(
      estimateBatteryRuntimeMinutes({
        loadW: 600,
        batteryCount: 4,
        batteryVoltage: 12,
        batteryAh: 100,
        inverterEfficiency: 1.2,
        usableDepthOfDischarge: 0.8,
      }),
    ).toBeNull()
  })

  it('holds a stabilizer assessment until the confirmed voltage and load profile is complete', () => {
    const ready = assessEngineeringReadiness(makeProfile())
    expect(ready.readyForTechnicalMatch).toBe(true)
    expect(ready.requiresEngineer).toBe(false)
    expect(ready.estimatedLoadVA).toBe(6000)

    const missingRange = assessEngineeringReadiness(
      makeProfile({ maxInputVoltage: null }),
    )
    expect(missingRange.readyForTechnicalMatch).toBe(false)
    expect(missingRange.missingInformation).toContain('maxInputVoltage')
  })

  it('escalates motor loads and critical applications instead of recommending automatically', () => {
    const motorAssessment = assessEngineeringReadiness(
      makeProfile({ hasMotorLoads: true }),
    )
    expect(motorAssessment.requiresEngineer).toBe(true)

    const criticalAssessment = assessEngineeringReadiness(
      makeProfile({ application: 'Hospital critical medical equipment' }),
    )
    expect(criticalAssessment.requiresEngineer).toBe(true)
  })

  it('classifies a near-term, contactable lead as HOT only after stock verification', () => {
    const result = assessLead(makeProfile(), true, true)
    expect(result.score).toBe('HOT')
  })
})

describe('Smart Power Advisor recommendation rules', () => {
  it('matches only explicitly verified stabilizer SKUs that pass hard engineering filters', () => {
    const result = recommendVerifiedSKUs({
      profile: makeProfile(),
      skus: [makeSKU()],
    })

    expect(result.candidates).toHaveLength(1)
    expect(result.candidates[0].technicalFitPercent).toBeNull()
    expect(result.requiresEngineer).toBe(true)
    expect(result.candidates[0].availability).toBe('unknown')
    expect(result.candidates[0].overallScore).toBeNull()
    expect(result.candidates[0].requiresStockCheck).toBe(true)
  })

  it('excludes unverified, under-sized, restricted and voltage-incompatible SKUs', () => {
    const result = recommendVerifiedSKUs({
      profile: makeProfile(),
      skus: [
        makeSKU({ sku: 'NOT-VERIFIED', engineeringVerified: false }),
        makeSKU({ sku: 'UNDERSIZED', capacityVA: 5000 }),
        makeSKU({ sku: 'RESTRICTED', technicalRestrictions: ['Not suitable for this load'] }),
        makeSKU({ sku: 'WRONG-RANGE', inputVoltageMin: 180 }),
      ],
    })

    expect(result.candidates).toHaveLength(0)
    expect(result.requiresEngineer).toBe(true)
    expect(result.excluded).toBe(4)
  })

  it('never applies commercial priority before technical qualification', () => {
    const result = recommendVerifiedSKUs({
      profile: makeProfile(),
      skus: [
        makeSKU({ sku: 'VALID-LOW-PRIORITY', commercialPriority: 0 }),
        makeSKU({ sku: 'INVALID-HIGH-PRIORITY', engineeringVerified: false, commercialPriority: 100 }),
      ],
    })

    expect(result.candidates.map((candidate) => candidate.sku)).toEqual(['VALID-LOW-PRIORITY'])
  })

  it('refers categories without calibrated automatic rules to an engineer', () => {
    const result = recommendVerifiedSKUs({
      profile: makeProfile({ productCategory: 'ups' }),
      skus: [makeSKU({ category: 'ups' })],
    })

    expect(result.candidates).toHaveLength(0)
    expect(result.requiresEngineer).toBe(true)
  })

  it('requires a technology choice before a stabilizer can be matched', () => {
    const result = recommendVerifiedSKUs({
      profile: makeProfile({ technologyPreference: null }),
      skus: [makeSKU()],
    })

    expect(result.candidates).toHaveLength(0)
    expect(result.requiresEngineer).toBe(true)
  })
})

describe('Smart Power Advisor conversation flow and lead scoring', () => {
  it('asks one relevant first question for the selected product category', () => {
    expect(
      getNextAdvisorQuestion(
        makeProfile({ application: null }),
        'fa',
      ),
    ).toContain('این تجهیزات')

    expect(
      getNextAdvisorQuestion(
        makeProfile({ productCategory: null }),
        'en',
      ),
    ).toContain('Which solution')
  })

  it('asks for stabilizer technology before matching', () => {
    expect(
      getNextAdvisorQuestion(
        makeProfile({ technologyPreference: null }),
        'en',
      ),
    ).toContain('relay, servo-motor')
  })

  it('classifies human-expert requests as technical leads', () => {
    const result = assessLead(
      makeProfile({ intent: 'human_expert', productCategory: null }),
      true,
    )
    expect(result.score).toBe('TECHNICAL')
  })

  it('does not classify a near-term lead as HOT without verified live stock', () => {
    const result = assessLead(makeProfile(), true)
    expect(result.score).toBe('WARM')
  })

  it('classifies a near-term, contactable lead as HOT only after stock verification', () => {
    const result = assessLead(makeProfile(), true, true)
    expect(result.score).toBe('HOT')
  })
})

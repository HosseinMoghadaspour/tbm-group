import { getPayload } from 'payload'
import config from '@payload-config'
import type { Locale } from '@/i18n/routing'
import type { AdvisorSKU, ProductCategory } from './types'

const categories = new Set<ProductCategory>([
  'stabilizer',
  'ups',
  'protector',
  'generator',
  'solar',
  'variac',
  'diesel_project',
  'other',
])

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}

const positiveNumber = (value: unknown): number | undefined =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : undefined

const optionalNumber = (value: unknown): number | undefined =>
  typeof value === 'number' && Number.isFinite(value) ? value : undefined

const optionalString = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() ? value.trim() : undefined

export async function getVerifiedAdvisorCatalog(locale: Locale): Promise<AdvisorSKU[]> {
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'products',
      depth: 0,
      limit: 500,
      locale,
      fallbackLocale: false,
      overrideAccess: true,
      pagination: false,
      where: { isActive: { equals: true } },
    })

    const skus: AdvisorSKU[] = []

    for (const rawDoc of result.docs) {
      const doc = rawDoc as unknown as Record<string, unknown>
      const content = asRecord(doc.content)
      const advisorData = asRecord(doc.advisorData)
      const entries = Array.isArray(advisorData.skus) ? advisorData.skus : []

      for (const rawSKU of entries) {
        const item = asRecord(rawSKU)
        const sku = optionalString(item.sku)
        const engineeringVerified = item.engineeringVerified === true
        const slug = optionalString(doc.slug)
        const title = optionalString(content.title)
        const category = item.category
        const phase = item.phase
        const capacityVA = positiveNumber(item.capacityVA)

        if (
          !sku ||
          !engineeringVerified ||
          !slug ||
          !title ||
          typeof category !== 'string' ||
          !categories.has(category as ProductCategory) ||
          (phase !== 'single' && phase !== 'three') ||
          !capacityVA
        ) {
          continue
        }

        skus.push({
          sku,
          productSlug: slug,
          productTitle: title,
          category: category as ProductCategory,
          engineeringVerified,
          technology: optionalString(item.technology),
          phase,
          capacityVA,
          inputVoltageMin: positiveNumber(item.inputVoltageMin),
          inputVoltageMax: positiveNumber(item.inputVoltageMax),
          outputVoltageMin: positiveNumber(item.outputVoltageMin),
          outputVoltageMax: positiveNumber(item.outputVoltageMax),
          powerFactor: positiveNumber(item.powerFactor),
          efficiency: positiveNumber(item.efficiency),
          warrantyMonths: positiveNumber(item.warrantyMonths),
          serviceScore: optionalNumber(item.serviceScore),
          technicalRestrictions: Array.isArray(item.technicalRestrictions)
            ? item.technicalRestrictions.filter((value): value is string => typeof value === 'string')
            : [],
          targetProduct: item.targetProduct === true,
          commercialPriority: optionalNumber(item.commercialPriority),
          targetSegments: Array.isArray(item.targetSegments)
            ? item.targetSegments.filter((value): value is string => typeof value === 'string')
            : [],
          campaignStart: optionalString(item.campaignStart),
          campaignEnd: optionalString(item.campaignEnd),
          datasheetUrl: optionalString(item.datasheetUrl),
          catalogUrl: optionalString(item.catalogUrl),
          productUrl: optionalString(item.productUrl) || '/' + locale + '/products/' + slug,
        })
      }
    }

    return skus
  } catch (error) {
    console.error('[advisor] Failed to load the private technical SKU catalog:', error)
    return []
  }
}

export function formatVerifiedCatalogForAI(skus: AdvisorSKU[]): string {
  if (!skus.length) {
    return 'No verified technical SKU records have been entered in the product admin yet. Do not invent model names, SKU codes or specifications. Continue requirement discovery and refer the visitor to a TBM engineer for a model-level recommendation.'
  }

  return skus.map((sku) => [
    'SKU: ' + sku.sku,
    'Product: ' + sku.productTitle + ' (/' + sku.productSlug + ')',
    'Category: ' + sku.category,
    'Engineering verified: ' + sku.engineeringVerified,
    'Technology: ' + (sku.technology || 'not specified'),
    'Phase: ' + sku.phase,
    'Capacity VA: ' + sku.capacityVA,
    'Input range: ' + (sku.inputVoltageMin ?? 'unknown') + '–' + (sku.inputVoltageMax ?? 'unknown'),
    'Output range: ' + (sku.outputVoltageMin ?? 'unknown') + '–' + (sku.outputVoltageMax ?? 'unknown'),
    'Power factor: ' + (sku.powerFactor ?? 'unknown'),
    'Efficiency: ' + (sku.efficiency ?? 'unknown'),
    'Warranty months: ' + (sku.warrantyMonths ?? 'unknown'),
    'Restrictions: ' + (sku.technicalRestrictions?.join('; ') || 'none recorded'),
    'Datasheet: ' + (sku.datasheetUrl || 'not entered'),
  ].join('\n')).join('\n\n')
}

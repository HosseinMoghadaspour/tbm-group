import type { InventorySnapshot } from './types'

export type InventoryProviderResult =
  | { configured: true; snapshots: InventorySnapshot[] }
  | { configured: false; reason: string }

export type PriceProviderResult =
  | {
      configured: true
      price: number
      currency: string
      taxIncluded: boolean
      shippingIncluded: boolean
      paymentTerms: string
      checkedAt: string
    }
  | { configured: false; reason: string }

/**
 * Intentionally fails closed until TBM supplies an authenticated Inventory API
 * contract and credentials. Do not substitute seed data or inferred stock.
 */
export async function fetchInventorySnapshots(_skus: string[]): Promise<InventoryProviderResult> {
  const endpoint = process.env.TBM_INVENTORY_API_URL
  const token = process.env.TBM_INVENTORY_API_TOKEN

  if (!endpoint || !token) {
    return {
      configured: false,
      reason: 'Inventory API is not configured. Stock and delivery must be confirmed by TBM staff.',
    }
  }

  // The actual ERP request schema is intentionally not guessed. Add the HTTP
  // adapter only after TBM supplies the endpoint contract and authentication rules.
  return {
    configured: false,
    reason: 'Inventory API credentials exist, but the verified ERP contract has not been configured in this application.',
  }
}

/**
 * Price data is never read from the language model or marketing copy. A real
 * ERP/price-service contract is required before this provider can return prices.
 */
export async function fetchLivePrice(_sku: string): Promise<PriceProviderResult> {
  const endpoint = process.env.TBM_PRICE_API_URL
  const token = process.env.TBM_PRICE_API_TOKEN

  if (!endpoint || !token) {
    return {
      configured: false,
      reason: 'Price API is not configured. Ask the TBM sales team for a current quotation.',
    }
  }

  return {
    configured: false,
    reason: 'Price API credentials exist, but the verified ERP contract has not been configured in this application.',
  }
}

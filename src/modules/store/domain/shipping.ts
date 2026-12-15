import { StoreError } from './errors'
import type {
  ShipmentQuote,
  ShippingPolicy,
  StorePolicy,
  StoreProduct,
  StoreQuote,
  StoreQuoteInput,
  QuoteLine,
} from './types'

/** CTT public 2026 editorial books tariff, page 24; integer micro-euro arithmetic. */
export const EDITORIAL_TARIFF_SOURCE =
  'https://www.ctt.pt/application/themes/pdfs/tarifario_2026_MSV4_16_01.pdf#page=24'
const brackets = [
  { through: 100, baseMilliEuro: 312, perKgMilliEuro: 1175 },
  { through: 250, baseMilliEuro: 201, perKgMilliEuro: 2250 },
  { through: 500, baseMilliEuro: 147, perKgMilliEuro: 2830 },
  { through: 2000, baseMilliEuro: 1590, perKgMilliEuro: 660 },
] as const

export function editorialPostageMinor(weightGrams: number): number {
  if (!Number.isSafeInteger(weightGrams) || weightGrams < 1 || weightGrams > 2000)
    throw new StoreError('unavailable')
  const bracket = brackets.find((value) => weightGrams <= value.through)!
  return Math.round((bracket.baseMilliEuro * 1000 + bracket.perKgMilliEuro * weightGrams) / 10000)
}

function assertShippingPolicy(shipping: ShippingPolicy, now: Date): void {
  const lastDay = Date.parse(shipping.tariffValidUntil + 'T23:59:59Z')
  if (
    !shipping.confirmed ||
    shipping.tariffCode !== 'ctt-editorial-livros-2026' ||
    !Number.isFinite(lastDay) ||
    now.getTime() > lastDay ||
    !Number.isSafeInteger(shipping.packagingWeightGrams) ||
    !shipping.packagingWeightGrams ||
    shipping.packagingWeightGrams < 1 ||
    shipping.packagingWeightGrams >= 2000 ||
    !Number.isSafeInteger(shipping.maxBooksPerParcel) ||
    !shipping.maxBooksPerParcel ||
    shipping.maxBooksPerParcel < 1 ||
    shipping.maxBooksPerParcel > 100 ||
    shipping.maxParcelWeightGrams !== 2000 ||
    shipping.freeShippingThresholdMinor !== 4000 ||
    shipping.marginMinor !== 200 ||
    !Number.isSafeInteger(shipping.packagingCostMinor) ||
    shipping.packagingCostMinor < 0 ||
    shipping.packagingCostMinor > 10000 ||
    !Number.isSafeInteger(shipping.registeredSupplementMinor) ||
    shipping.registeredSupplementMinor < 0 ||
    shipping.registeredSupplementMinor > 10000
  )
    throw new StoreError('unavailable')
}

export function buildStoreQuote(
  products: StoreProduct[],
  policy: StorePolicy,
  input: StoreQuoteInput,
  now: Date,
  options: { id?: string } = {},
): StoreQuote {
  if (input.country !== 'PT') throw new StoreError('market_unavailable')
  if (
    !Number.isFinite(now.getTime()) ||
    !Array.isArray(input.lines) ||
    input.lines.length < 1 ||
    input.lines.length > 20 ||
    !['pt', 'en', 'es', 'fr'].includes(input.locale)
  )
    throw new StoreError('invalid_input')
  if (
    policy.publicationStatus !== 'published' ||
    !policy.termsVersion ||
    !policy.privacyVersion ||
    !Number.isSafeInteger(policy.revision) ||
    policy.revision < 1
  )
    throw new StoreError('unavailable')
  assertShippingPolicy(policy.shipping, now)
  const seen = new Set<string>()
  let totalQuantity = 0
  const lines: QuoteLine[] = input.lines
    .map(({ sku, quantity }) => {
      if (
        typeof sku !== 'string' ||
        seen.has(sku) ||
        !Number.isSafeInteger(quantity) ||
        quantity < 1 ||
        quantity > 100
      )
        throw new StoreError('invalid_input')
      seen.add(sku)
      totalQuantity += quantity
      const product = products.find((entry) => entry.sku === sku)
      if (
        !product ||
        !product.listed ||
        product.domesticEnabled === false ||
        product.status !== 'active' ||
        product.currency !== 'EUR' ||
        !Number.isSafeInteger(product.unitAmountMinor) ||
        product.unitAmountMinor < 1 ||
        product.unitAmountMinor > 1000000 ||
        !Number.isSafeInteger(product.revision) ||
        product.revision < 1 ||
        !Number.isSafeInteger(product.weightGrams) ||
        !product.weightGrams ||
        product.weightGrams < 1
      )
        throw new StoreError('unavailable')
      if (
        product.saleKind === 'stock' &&
        (!product.inventoryConfirmed || quantity > product.availableQuantity)
      )
        throw new StoreError('out_of_stock')
      if (product.saleKind === 'preorder' && !product.preorderGroup)
        throw new StoreError('unavailable')
      return {
        sku,
        bookCode: product.bookCode,
        title: product.title,
        editionLanguage: product.editionLanguage,
        revision: product.revision,
        quantity,
        unitAmountMinor: product.unitAmountMinor,
        saleKind: product.saleKind,
        weightGrams: product.weightGrams,
        dispatchBusinessDays: product.dispatchBusinessDays,
        preorderReleaseAt: product.preorderReleaseAt,
        dispatchGroup: product.saleKind === 'stock' ? 'stock' : `preorder:${product.preorderGroup}`,
      }
    })
    .sort((a, b) => a.sku.localeCompare(b.sku, 'en'))
  if (totalQuantity > 100) throw new StoreError('invalid_input')
  const booksSubtotalMinor = lines.reduce(
    (sum, line) => sum + line.quantity * line.unitAmountMinor,
    0,
  )
  if (!Number.isSafeInteger(booksSubtotalMinor)) throw new StoreError('invalid_input')
  const groups = [...new Set(lines.map((line) => line.dispatchGroup))].sort()
  const shipping = policy.shipping
  const parcels: ShipmentQuote[] = []
  for (const group of groups) {
    let parcel: ShipmentQuote | null = null
    let parcelQuantity = 0
    for (const line of lines.filter((entry) => entry.dispatchGroup === group)) {
      if (line.weightGrams + shipping.packagingWeightGrams! > 2000)
        throw new StoreError('unavailable')
      for (let index = 0; index < line.quantity; index++) {
        if (
          !parcel ||
          parcelQuantity >= shipping.maxBooksPerParcel! ||
          parcel.weightGrams + line.weightGrams > 2000
        ) {
          parcel = {
            key: `parcel-${parcels.length + 1}`,
            dispatchGroup: group,
            allocations: [],
            saleKind: line.saleKind,
            dispatchBusinessDays: line.dispatchBusinessDays,
            preorderReleaseAt: line.preorderReleaseAt,
            weightGrams: shipping.packagingWeightGrams!,
            postageMinor: 0,
            packagingMinor: shipping.packagingCostMinor,
            marginMinor: shipping.marginMinor,
            customerChargeMinor: 0,
            service: shipping.registered ? 'editorial_registered' : 'editorial_normal',
          }
          parcels.push(parcel)
          parcelQuantity = 0
        }
        const allocation = parcel.allocations.find((entry) => entry.sku === line.sku)
        if (allocation) allocation.quantity++
        else parcel.allocations.push({ sku: line.sku, quantity: 1 })
        parcel.weightGrams += line.weightGrams
        parcelQuantity++
        parcel.dispatchBusinessDays = Math.max(
          parcel.dispatchBusinessDays,
          line.dispatchBusinessDays,
        )
        if (
          line.preorderReleaseAt &&
          (!parcel.preorderReleaseAt || line.preorderReleaseAt > parcel.preorderReleaseAt)
        )
          parcel.preorderReleaseAt = line.preorderReleaseAt
      }
    }
  }
  for (const parcel of parcels) {
    parcel.postageMinor = editorialPostageMinor(parcel.weightGrams)
    if (shipping.registered) parcel.postageMinor += shipping.registeredSupplementMinor
    parcel.customerChargeMinor =
      booksSubtotalMinor >= shipping.freeShippingThresholdMinor
        ? 0
        : parcel.postageMinor + parcel.packagingMinor + parcel.marginMinor
  }
  const shippingTotalMinor = parcels.reduce((sum, parcel) => sum + parcel.customerChargeMinor, 0)
  return {
    id: options.id ?? crypto.randomUUID(),
    policyRevision: policy.revision,
    locale: input.locale,
    country: 'PT',
    expiresAt: new Date(now.getTime() + 15 * 60000).toISOString(),
    booksSubtotalMinor,
    shippingTotalMinor,
    totalMinor: booksSubtotalMinor + shippingTotalMinor,
    currency: 'EUR',
    lines,
    shipments: parcels,
    termsVersion: policy.termsVersion,
    privacyVersion: policy.privacyVersion,
  }
}

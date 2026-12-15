// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { initialB01Product, initialStorePolicy } from '@/modules/store/domain/defaults'
import { editorialPostageMinor, buildStoreQuote } from '@/modules/store/domain/shipping'
import { publicStoreQuote } from '@/modules/store/domain/projections'
import type { StorePolicy, StoreProduct } from '@/modules/store/domain/types'

const now = new Date('2026-12-15T12:00:00Z')
const product = (overrides: Partial<StoreProduct> = {}): StoreProduct => ({
  ...initialB01Product,
  weightGrams: 250,
  availableQuantity: 90,
  inventoryConfirmed: true,
  ...overrides,
})
const policy = (): StorePolicy => ({
  ...structuredClone(initialStorePolicy),
  publicationStatus: 'published',
  termsVersion: 'test-terms',
  privacyVersion: 'test-privacy',
  shipping: {
    ...initialStorePolicy.shipping,
    confirmed: true,
    packagingWeightGrams: 50,
    maxBooksPerParcel: 8,
  },
})
const quote = (quantity: number, config = policy(), products = [product()]) =>
  buildStoreQuote(
    products,
    config,
    { country: 'PT', locale: 'pt', lines: [{ sku: 'B01-pt', quantity }] },
    now,
    { id: '00000000-0000-4000-8000-000000000001' },
  )

describe('editorial postage in integer cents', () => {
  it.each([
    [100, 43],
    [101, 43],
    [250, 76],
    [251, 86],
    [300, 100],
    [500, 156],
    [501, 192],
    [1000, 225],
    [2000, 291],
  ])('quotes %ig at %i cents', (grams, cents) => {
    expect(editorialPostageMinor(grams)).toBe(cents)
  })
  it.each([0, -1, 2001, 1.5, Infinity, NaN])('refuses unsupported weight %s', (grams) => {
    expect(() => editorialPostageMinor(grams)).toThrow('unavailable')
  })
})

describe('cart and separate shipment quotes', () => {
  it('charges postage, one package and the confirmed two euro margin per parcel', () => {
    const result = quote(1)
    expect(result.booksSubtotalMinor).toBe(1000)
    expect(result.shippingTotalMinor).toBe(380)
    expect(result.totalMinor).toBe(1380)
    expect(result.shipments[0]!.weightGrams).toBe(300)
  })
  it('makes shipping free at exactly forty euros in books', () => {
    expect(quote(3).shippingTotalMinor).toBeGreaterThan(0)
    expect(quote(4).shippingTotalMinor).toBe(0)
    expect(quote(4).totalMinor).toBe(4000)
  })
  it('keeps internal actual costs even when the buyer pays zero shipping', () => {
    expect(quote(4).shipments[0]!.postageMinor).toBeGreaterThan(0)
    expect(quote(4).shipments[0]!.packagingMinor).toBe(80)
  })
  it('separates future print batches and gives free shipping to every parcel over the global threshold', () => {
    const items = [
      product(),
      product({
        sku: 'S01-pt',
        bookCode: 'S01',
        saleKind: 'preorder',
        preorderGroup: 's01-next-run',
        availableQuantity: 0,
      }),
    ]
    const result = buildStoreQuote(
      items,
      policy(),
      {
        country: 'PT',
        locale: 'pt',
        lines: [
          { sku: 'B01-pt', quantity: 2 },
          { sku: 'S01-pt', quantity: 2 },
        ],
      },
      now,
    )
    expect(result.shipments).toHaveLength(2)
    expect(result.shipments.map((entry) => entry.customerChargeMinor)).toEqual([0, 0])
    expect(result.shipments.find((entry) => entry.saleKind === 'preorder')?.dispatchGroup).toBe(
      'preorder:s01-next-run',
    )
  })
  it('charges each separate parcel below the free threshold', () => {
    const config = policy()
    config.shipping.maxBooksPerParcel = 1
    expect(quote(2, config).shippingTotalMinor).toBe(760)
  })
  it('splits by both physical capacity and packaged weight without losing copies', () => {
    const result = quote(8)
    expect(result.shipments).toHaveLength(2)
    expect(result.shipments.every((entry) => entry.weightGrams <= 2000)).toBe(true)
    expect(
      result.shipments
        .flatMap((entry) => entry.allocations)
        .reduce((sum, item) => sum + item.quantity, 0),
    ).toBe(8)
  })
  it('is deterministic irrespective of cart input order', () => {
    const items = [product(), product({ sku: 'B01-en' })]
    const input = {
      country: 'PT' as const,
      locale: 'pt' as const,
      lines: [
        { sku: 'B01-pt', quantity: 1 },
        { sku: 'B01-en', quantity: 1 },
      ],
    }
    const first = buildStoreQuote(items, policy(), input, now)
    const second = buildStoreQuote(
      items,
      policy(),
      { ...input, lines: [...input.lines].reverse() },
      now,
    )
    expect(first.lines).toEqual(second.lines)
    expect(first.shipments).toEqual(second.shipments)
  })
  it('does not quote unmeasured stock or an unconfirmed packaging allowance', () => {
    expect(() => quote(1, policy(), [product({ weightGrams: null })])).toThrow('unavailable')
    expect(() => quote(1, initialStorePolicy)).toThrow('unavailable')
    const config = policy()
    config.shipping.confirmed = false
    expect(() => quote(1, config)).toThrow('unavailable')
  })
  it('refuses overselling at the quote stage and leaves atomic reservation to the database', () => {
    expect(() => quote(91)).toThrow('out_of_stock')
    expect(() => quote(1, policy(), [product({ inventoryConfirmed: false })])).toThrow(
      'out_of_stock',
    )
  })
  it('never applies the 2026 tariff after its stated validity', () => {
    expect(() =>
      buildStoreQuote(
        [product()],
        policy(),
        { country: 'PT', locale: 'pt', lines: [{ sku: 'B01-pt', quantity: 1 }] },
        new Date('2027-01-01T00:00:00Z'),
      ),
    ).toThrow('unavailable')
  })
  it('quotes registration as a distinct configured postal supplement', () => {
    const config = policy()
    config.shipping.registered = true
    expect(quote(1, config).shippingTotalMinor).toBe(656)
    expect(quote(1, config).shipments[0]!.service).toBe('editorial_registered')
  })
  it('rejects duplicate lines and invalid quantities instead of accepting ambiguous allocations', () => {
    expect(() => quote(0)).toThrow('invalid_input')
    expect(() =>
      buildStoreQuote(
        [product()],
        policy(),
        {
          country: 'PT',
          locale: 'pt',
          lines: [
            { sku: 'B01-pt', quantity: 1 },
            { sku: 'B01-pt', quantity: 1 },
          ],
        },
        now,
      ),
    ).toThrow('invalid_input')
  })
  it('never exposes internal package, postage and margin costs in the public quote', () => {
    const result = publicStoreQuote(quote(1))
    expect(result.shipments[0]).not.toHaveProperty('postageMinor')
    expect(result.shipments[0]).not.toHaveProperty('packagingMinor')
    expect(result.shipments[0]).not.toHaveProperty('marginMinor')
    expect(result.totalMinor).toBe(1380)
  })
})

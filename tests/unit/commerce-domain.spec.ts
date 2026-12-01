import { describe, expect, it, vi } from 'vitest'
import {
  calculateTotal,
  assertOfferPurchasable,
  checkoutExpiresAt,
  CHECKOUT_CREATION_WINDOW_SECONDS,
} from '../../src/modules/commerce/domain/rules'
import { checkoutSchema } from '../../src/modules/commerce/application/schemas'
import {
  createCheckout,
  findPickup,
  readPaymentResult,
  registerInterest,
  toOrderView,
} from '../../src/modules/commerce/application/use-cases'
import {
  createCommerceSecurity,
  normalizePickupCode,
} from '../../src/modules/commerce/infrastructure/security'
import type {
  CommerceServices,
  CommerceRepository,
} from '../../src/modules/commerce/application/ports'
import type {
  CreateCheckoutInput,
  PublicPickupPoint,
  SalesOffer,
  StoredOrder,
} from '../../src/modules/commerce/domain/types'

const point: PublicPickupPoint = {
  key: 'point-a',
  churchKey: 'church-a',
  name: 'Point A',
  city: 'Setúbal',
  country: 'PT',
  status: 'active',
  address: { line1: 'Example address', postalCode: null, city: 'Setúbal', country: 'PT' },
  instructions: 'By appointment',
  appointmentMode: 'after_ready_notice',
  contact: { email: 'support@example.com', whatsappUrl: 'https://wa.me/351000000000' },
}
const offer: SalesOffer = {
  id: 's01-v1',
  revision: 1,
  bookCode: 'S01',
  bookTitle: 'Ele tomou o meu lugar',
  editionLanguage: 'pt',
  unitAmountMinor: 1000,
  currency: 'EUR',
  marketCountry: 'PT',
  closesOn: '2026-12-25',
  closingAt: '2026-12-26T00:00:00Z',
  termsVersion: 'terms-v1',
  privacyVersion: 'privacy-v1',
  status: 'active',
  legalReady: true,
  paymentEnabled: true,
}
const order: StoredOrder = {
  id: '9a30995c-3055-41f2-801a-395a2fdbb738',
  reference: 'P-PRIVATE-REF',
  email: 'buyer@example.com',
  locale: 'pt',
  collectorName: 'Buyer Example',
  offerId: offer.id,
  offerRevision: 1,
  bookCode: 'S01',
  bookTitle: offer.bookTitle,
  editionLanguage: 'pt',
  quantity: 3,
  unitAmountMinor: 1000,
  totalAmountMinor: 3000,
  currency: 'EUR',
  pickupPointKey: point.key,
  pickupPoint: point,
  campaignKey: null,
  termsVersion: 'terms-v1',
  paymentStatus: 'unpaid',
  fulfillmentStatus: 'awaiting_payment',
  pickupCodeVersion: 1,
  deliveredAt: null,
  createdAt: '2026-11-23T00:00:00Z',
}
const input: CreateCheckoutInput = {
  offerId: offer.id,
  quantity: 3,
  pickupPointKey: point.key,
  collectorName: order.collectorName,
  email: order.email,
  locale: 'pt',
  country: 'PT',
  acceptedTermsVersion: 'terms-v1',
  marketingConsent: false,
  operationId: '31f97158-d515-437b-9c3c-9e5b913f0c9f',
}
function services(): CommerceServices {
  const repository = {
    createOrder: vi.fn().mockResolvedValue(order),
    findOrderByAccessHash: vi.fn().mockResolvedValue(order),
    registerInterest: vi.fn(),
    beginAttempt: vi.fn().mockResolvedValue({
      id: 'attempt-1',
      orderId: order.id,
      operationId: input.operationId,
      checkoutSessionId: null,
      expiresAtEpoch: Date.parse('2026-11-24T10:00:00Z') / 1000,
      checkoutUrl: null,
      status: 'created',
      amountMinor: 3000,
      currency: 'EUR',
      livemode: false,
    }),
    attachCheckout: vi.fn().mockResolvedValue(undefined),
    findOrderByPickupHash: vi
      .fn()
      .mockResolvedValue({ ...order, paymentStatus: 'paid', fulfillmentStatus: 'ready' }),
    findAttemptBySession: vi.fn().mockResolvedValue({ orderId: 'another-order' }),
    applyPayment: vi.fn(),
  } as unknown as CommerceRepository
  return {
    repository,
    directory: {
      getOffer: vi.fn().mockResolvedValue(offer),
      getPickupPoint: vi.fn().mockResolvedValue(point),
      getCampaign: vi.fn().mockResolvedValue(null),
      listActivePickupPoints: vi.fn().mockResolvedValue([point]),
    },
    gateway: {
      livemode: false,
      createCheckout: vi
        .fn()
        .mockResolvedValue({ id: 'cs_test_example', url: 'https://checkout.stripe.com/example' }),
      getCheckout: vi.fn(),
      verifyEvent: vi.fn(),
      resolveEvent: vi.fn(),
    },
    security: createCommerceSecurity(
      'access-test-secret-'.repeat(3),
      'pickup-test-secret-'.repeat(3),
    ),
    siteUrl: 'https://example.com',
    paymentsEnabled: true,
    livePaymentsEnabled: false,
    now: () => new Date('2026-11-23T10:00:00Z'),
  }
}
describe('commerce eligibility and monetary invariants', () => {
  it('three EUR10 copies cost exactly 3000 cents', () => expect(calculateTotal(1000, 3)).toBe(3000))
  it.each([0, -1, 1.5, 1001, NaN])('rejects invalid quantity %s', (quantity) =>
    expect(() => calculateTotal(1000, quantity)).toThrow(),
  )
  it('rejects a client-supplied price', () =>
    expect(checkoutSchema.safeParse({ ...input, price: 1 }).success).toBe(false))
  it('requires legal terms, a precise future cutoff and active payment configuration', () => {
    for (const changed of [
      { legalReady: false },
      { closingAt: null },
      { privacyVersion: null },
      { termsVersion: null },
      { paymentEnabled: false },
      { status: 'draft' as const },
    ])
      expect(() =>
        assertOfferPurchasable({ ...offer, ...changed }, 'terms-v1', new Date('2026-11-23')),
      ).toThrow()
  })
  it('rejects an expired offer and mismatched terms', () => {
    expect(() => assertOfferPurchasable(offer, 'terms-v1', new Date('2026-12-26'))).toThrow(
      'offer_closed',
    )
    expect(() => assertOfferPurchasable(offer, 'terms-old', new Date('2026-11-23'))).toThrow(
      'terms_changed',
    )
  })
  it('never creates an order when the operational switch is off', async () => {
    const s = services()
    s.paymentsEnabled = false
    await expect(createCheckout(s, input)).rejects.toThrow('offer_closed')
    expect(s.repository.createOrder).not.toHaveBeenCalled()
  })
  it('never starts live checkout without its separate switch', async () => {
    const s = services()
    s.gateway = { ...s.gateway!, livemode: true }
    await expect(createCheckout(s, input)).rejects.toThrow('offer_closed')
    expect(s.repository.createOrder).not.toHaveBeenCalled()
  })
  it('rechecks pickup availability before contacting Stripe', async () => {
    const s = services()
    vi.mocked(s.directory.getPickupPoint)
      .mockResolvedValueOnce(point)
      .mockResolvedValueOnce({ ...point, status: 'suspended' })
    await expect(createCheckout(s, input)).rejects.toThrow('pickup_unavailable')
    expect(s.gateway!.createCheckout).not.toHaveBeenCalled()
  })
  it('sets the private access capability before a recoverable provider failure', async () => {
    const s = services(),
      issued = vi.fn()
    vi.mocked(s.gateway!.createCheckout).mockRejectedValue(new Error('provider unavailable'))
    await expect(createCheckout(s, input, issued)).rejects.toThrow('provider unavailable')
    expect(issued).toHaveBeenCalledOnce()
    expect(s.repository.attachCheckout).not.toHaveBeenCalled()
  })
  it('persistence failure is not a successful checkout', async () => {
    const s = services()
    vi.mocked(s.repository.createOrder).mockRejectedValue(new Error('unavailable'))
    await expect(createCheckout(s, input)).rejects.toThrow('unavailable')
    expect(s.gateway!.createCheckout).not.toHaveBeenCalled()
  })
  it('does not persist interest while the privacy notice is still unpublished', async () => {
    const s = services()
    vi.mocked(s.directory.getOffer).mockResolvedValue({ ...offer, privacyVersion: null })
    await expect(
      registerInterest(s, {
        kind: 'country_news',
        country: 'BR',
        locale: 'pt',
        email: 'buyer@example.com',
        marketingConsent: false,
        operationId: input.operationId,
      }),
    ).rejects.toThrow('unavailable')
    expect(s.repository.registerInterest).not.toHaveBeenCalled()
  })
})
describe('private access and pickup', () => {
  it('recovers a stable HMAC code, with independent versions and orders', () => {
    const security = services().security
    const code = security.pickupCode(order.id, 1)
    expect(code).toMatch(/^[0-9A-Z]{4}(?:-[0-9A-Z]{4}){3}$/)
    expect(security.pickupCode(order.id, 1)).toBe(code)
    expect(security.pickupCode(order.id, 2)).not.toBe(code)
    expect(security.pickupCode('another-order', 1)).not.toBe(code)
    expect(security.hashPickup(code.toLowerCase().replaceAll('-', ' '))).toBe(
      security.hashPickup(code),
    )
    expect(security.hashAccess(code)).not.toBe(security.hashPickup(code))
    expect(normalizePickupCode('o-il')).toBe('011')
  })
  it('does not display a code for a merely paid or refunded order', () => {
    const s = services()
    expect(
      toOrderView(s, { ...order, paymentStatus: 'paid', fulfillmentStatus: 'awaiting_supply' })
        .pickupCode,
    ).toBeNull()
    expect(
      toOrderView(s, { ...order, paymentStatus: 'refunded', fulfillmentStatus: 'ready' })
        .pickupCode,
    ).toBeNull()
    expect(
      toOrderView(s, { ...order, paymentStatus: 'paid', fulfillmentStatus: 'ready' }).pickupCode,
    ).toBeTruthy()
  })
  it('a Stripe session identifier does not grant another order access', async () => {
    const s = services()
    expect(await readPaymentResult(s, 'cs_test_other', 'a'.repeat(43))).toBeNull()
    expect(s.gateway!.getCheckout).not.toHaveBeenCalled()
  })
  it('another point receives no personal information', async () => {
    const s = services()
    expect(
      await findPickup(s, 'CODE', {
        userId: 'operator-b',
        role: 'pickup_operator',
        pickupPointKeys: ['point-b'],
      }),
    ).toEqual({ kind: 'other_point' })
  })
  it('does not deliver when the real point was suspended', async () => {
    const s = services()
    vi.mocked(s.directory.getPickupPoint).mockResolvedValue({ ...point, status: 'suspended' })
    expect(
      await findPickup(s, 'CODE', {
        userId: 'operator-a',
        role: 'pickup_operator',
        pickupPointKeys: ['point-a'],
      }),
    ).toEqual({ kind: 'not_ready' })
  })
})

describe('Checkout creation window and persisted expiry', () => {
  const closingAt = '2026-12-25T23:59:00Z' // Europe/Lisbon is UTC on this date.
  function nearClosing(secondsBefore: number) {
    const s = services()
    s.now = () => new Date(Date.parse(closingAt) - secondsBefore * 1000)
    vi.mocked(s.directory.getOffer).mockResolvedValue({ ...offer, closingAt })
    vi.mocked(s.repository.beginAttempt).mockImplementation(
      async (_id, operationId, livemode, expiresAtEpoch) => ({
        id: 'attempt-local-expiry',
        orderId: order.id,
        operationId,
        livemode,
        expiresAtEpoch,
        checkoutSessionId: null,
        checkoutUrl: null,
        status: 'created',
        amountMinor: 3000,
        currency: 'EUR',
      }),
    )
    return s
  }
  it('uses the earlier of 24 hours and the exact commercial cutoff', () => {
    const now = new Date('2026-12-01T10:00:00Z')
    expect(checkoutExpiresAt(closingAt, now)).toBe(Date.parse('2026-12-02T10:00:00Z') / 1000)
    expect(checkoutExpiresAt(closingAt, new Date('2026-12-25T20:00:00Z'))).toBe(
      Date.parse(closingAt) / 1000,
    )
    expect(CHECKOUT_CREATION_WINDOW_SECONDS).toBe(31 * 60)
  })
  it('allows exactly 31 minutes and sends the persisted cutoff to the gateway', async () => {
    const s = nearClosing(31 * 60)
    await createCheckout(s, input)
    expect(s.repository.beginAttempt).toHaveBeenCalledWith(
      order.id,
      input.operationId,
      false,
      Date.parse(closingAt) / 1000,
    )
    const [call] = vi.mocked(s.gateway!.createCheckout).mock.calls
    if (!call) throw new Error('Expected the Checkout gateway to be called')
    expect(call[4]).toBe(Date.parse(closingAt) / 1000)
  })
  it.each([31 * 60 - 0.001, 30 * 60, 60, 0, -1])(
    'rejects a new checkout %s seconds before cutoff before creating an order or attempt',
    async (secondsBefore) => {
      const s = nearClosing(secondsBefore)
      await expect(createCheckout(s, input)).rejects.toThrow('offer_closed')
      expect(s.repository.createOrder).not.toHaveBeenCalled()
      expect(s.repository.beginAttempt).not.toHaveBeenCalled()
      expect(s.gateway!.createCheckout).not.toHaveBeenCalled()
    },
  )
  it('a retry in the final window or after closing cannot create a new order or Stripe session', async () => {
    const s = nearClosing(2 * 3600)
    await createCheckout(s, input)
    s.now = () => new Date(Date.parse(closingAt) - 30 * 60 * 1000)
    await expect(createCheckout(s, input)).rejects.toThrow('offer_closed')
    s.now = () => new Date(Date.parse(closingAt) + 1)
    await expect(createCheckout(s, input)).rejects.toThrow('offer_closed')
    expect(s.repository.createOrder).toHaveBeenCalledOnce()
    expect(s.repository.beginAttempt).toHaveBeenCalledOnce()
    expect(s.gateway!.createCheckout).toHaveBeenCalledOnce()
  })
  it('stops before the Stripe side effect if storage latency crosses the safe window', async () => {
    const s = nearClosing(31 * 60 + 10)
    const attemptExpiry = Date.parse(closingAt) / 1000
    vi.mocked(s.repository.beginAttempt).mockImplementation(async (_id, operationId, livemode) => {
      s.now = () => new Date(Date.parse(closingAt) - (31 * 60 - 1) * 1000)
      return {
        id: 'attempt-local-expiry',
        orderId: order.id,
        operationId,
        livemode,
        expiresAtEpoch: attemptExpiry,
        checkoutSessionId: null,
        checkoutUrl: null,
        status: 'created',
        amountMinor: 3000,
        currency: 'EUR',
      }
    })
    await expect(createCheckout(s, input)).rejects.toThrow('offer_closed')
    expect(s.gateway!.createCheckout).not.toHaveBeenCalled()
  })
  it('reuses the persisted expiry after an uncertain provider response, despite a later retry clock', async () => {
    const s = services()
    let persistedExpiry: number | null = null
    vi.mocked(s.repository.beginAttempt).mockImplementation(
      async (_id, operationId, livemode, proposedExpiry) => {
        persistedExpiry ??= proposedExpiry
        return {
          id: 'attempt-stable',
          orderId: order.id,
          operationId,
          livemode,
          expiresAtEpoch: persistedExpiry,
          checkoutSessionId: null,
          checkoutUrl: null,
          status: 'created',
          amountMinor: 3000,
          currency: 'EUR',
        }
      },
    )
    vi.mocked(s.gateway!.createCheckout).mockRejectedValueOnce(
      new Error('local uncertain response'),
    )
    await expect(createCheckout(s, input)).rejects.toThrow('local uncertain response')
    s.now = () => new Date('2026-11-23T10:01:00Z')
    await createCheckout(s, input)
    const calls = vi.mocked(s.gateway!.createCheckout).mock.calls
    expect(calls).toHaveLength(2)
    const [firstCall, secondCall] = calls
    if (!firstCall || !secondCall) throw new Error('Expected both Checkout attempts to be called')
    expect(firstCall[1].id).toBe(secondCall[1].id)
    expect(firstCall[4]).toBe(secondCall[4])
  })
})

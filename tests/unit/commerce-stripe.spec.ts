import { afterEach, describe, expect, it, vi } from 'vitest'
vi.mock('server-only', () => ({}))
import Stripe from 'stripe'
import type { StoredOrder, PaymentAttempt } from '../../src/modules/commerce/domain/types'
afterEach(() => vi.restoreAllMocks())
import { createStripePaymentGateway } from '../../src/modules/commerce/infrastructure/stripe-payment-gateway'
import { renderCommerceEmail } from '../../src/modules/commerce/infrastructure/jobs'

const secret = 'whsec_local_test_only_not_a_real_secret'
const stripe = new Stripe('sk_test_local_only_not_a_real_key')
const gateway = createStripePaymentGateway({
  secretKey: 'sk_test_local_only_not_a_real_key',
  webhookSecret: secret,
})
function eventBody(livemode = false) {
  return JSON.stringify({
    id: 'evt_test_local',
    object: 'event',
    type: 'checkout.session.completed',
    created: Math.floor(Date.now() / 1000),
    livemode,
    data: {
      object: {
        id: 'cs_test_local',
        object: 'checkout.session',
        customer_email: 'private@example.com',
        billing_details: { address: 'private address' },
        metadata: {
          product: 'nerlev',
          order_id: 'order-1',
          attempt_id: 'attempt-1',
          private_note: 'never persist this',
        },
        payment_intent: 'pi_local',
      },
    },
  })
}
describe('Stripe webhook boundary without external API calls', () => {
  it('verifies a real SDK signature and retains only the minimal event projection', () => {
    const body = eventBody(),
      signature = stripe.webhooks.generateTestHeaderString({ payload: body, secret })
    const event = gateway.verifyEvent(body, signature)
    expect(event.objectKind).toBe('checkout')
    expect(event.metadata).toEqual({
      product: 'nerlev',
      order_id: 'order-1',
      attempt_id: 'attempt-1',
    })
    expect(JSON.stringify(event)).not.toContain('private@example.com')
    expect(JSON.stringify(event)).not.toContain('private address')
    expect(JSON.stringify(event)).not.toContain('never persist this')
  })
  it('rejects a modified raw body and a wrong signature', () => {
    const body = eventBody(),
      signature = stripe.webhooks.generateTestHeaderString({ payload: body, secret })
    expect(() => gateway.verifyEvent(body + ' ', signature)).toThrow()
    expect(() => gateway.verifyEvent(body, 'invalid')).toThrow()
  })
  it('rejects a live event on the test integration', () => {
    const body = eventBody(true),
      signature = stripe.webhooks.generateTestHeaderString({ payload: body, secret })
    expect(() => gateway.verifyEvent(body, signature)).toThrow('environment mismatch')
  })
  it('produces transactional copy without turning interest into a purchase', () => {
    const message = renderCommerceEmail({
      id: 'outbox-1',
      kind: 'interest',
      email: 'buyer@example.com',
      locale: 'pt',
      payload: { reference: 'R-LOCAL' },
      attempts: 1,
    })
    expect(message.text).toContain('não é uma compra')
    expect(message.text).toContain('R-LOCAL')
    expect(message.text).not.toContain('Pagamento confirmado')
  })
})

describe('persisted Checkout expiry sent to Stripe without network calls', () => {
  const expiry = 1798243140
  const purchase = {
    id: 'order-local',
    email: 'fictional@example.test',
    bookTitle: 'LOCAL S01',
    bookCode: 'S01',
    editionLanguage: 'pt',
    quantity: 2,
    unitAmountMinor: 1000,
    totalAmountMinor: 2000,
    currency: 'EUR',
  } as unknown as StoredOrder
  const attempt = {
    id: 'attempt-local',
    livemode: false,
    expiresAtEpoch: expiry,
  } as unknown as PaymentAttempt
  function createResponse(expiresAt = expiry) {
    return {
      id: 'cs_test_local_expiry',
      url: 'https://checkout.stripe.com/local-only',
      amount_total: 2000,
      currency: 'eur',
      livemode: false,
      expires_at: expiresAt,
    }
  }
  it('sends the same expiration and idempotency key on repeated requests', async () => {
    const create = vi
      .spyOn(Object.getPrototypeOf(stripe.checkout.sessions), 'create')
      .mockResolvedValue(createResponse())
    await gateway.createCheckout(
      purchase,
      attempt,
      'https://example.test/success',
      'https://example.test/cancel',
      expiry,
    )
    await gateway.createCheckout(
      purchase,
      attempt,
      'https://example.test/success',
      'https://example.test/cancel',
      expiry,
    )
    expect(create).toHaveBeenCalledTimes(2)
    const [firstCall, secondCall] = create.mock.calls
    if (!firstCall || !secondCall)
      throw new Error('Expected both Stripe Checkout requests to be called')
    expect(firstCall).toEqual(secondCall)
    expect(firstCall[0]).toMatchObject({ expires_at: expiry, mode: 'payment' })
    expect(firstCall[1]).toEqual({ idempotencyKey: 'nerlev:checkout:attempt-local' })
  })
  it('does not expose a session whose returned expiry differs from the persisted deadline', async () => {
    vi.spyOn(Object.getPrototypeOf(stripe.checkout.sessions), 'create').mockResolvedValue(
      createResponse(expiry + 60),
    )
    await expect(
      gateway.createCheckout(
        purchase,
        attempt,
        'https://example.test/success',
        'https://example.test/cancel',
        expiry,
      ),
    ).rejects.toThrow('unavailable')
  })
})

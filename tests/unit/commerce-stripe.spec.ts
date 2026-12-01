import { describe, expect, it, vi } from 'vitest'
vi.mock('server-only', () => ({}))
import Stripe from 'stripe'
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

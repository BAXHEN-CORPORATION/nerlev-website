import { afterEach, describe, expect, it, vi } from 'vitest'
vi.mock('server-only', () => ({}))
import Stripe from 'stripe'
import { createStripePaymentGateway } from '../../src/modules/commerce/infrastructure/stripe-payment-gateway'
import { processCommerceJobs } from '../../src/modules/commerce/infrastructure/jobs'
import { createCommerceSecurity } from '../../src/modules/commerce/infrastructure/security'
import type { CommerceServices } from '../../src/modules/commerce/application/ports'
import type { StripeInboxEvent } from '../../src/modules/commerce/domain/types'

const sdk = new Stripe('sk_test_local_dispute_fixture_only')
const gateway = createStripePaymentGateway({
  secretKey: 'sk_test_local_dispute_fixture_only',
  webhookSecret: 'whsec_local_fixture_only',
})
const closedEvent: StripeInboxEvent = {
  id: 'evt_local_closed',
  type: 'charge.dispute.closed',
  account: 'direct',
  livemode: false,
  objectId: 'dp_local',
  objectKind: 'dispute',
  metadata: {},
  raw: { chargeId: 'ch_local' },
}
function iterable<T>(items: T[]) {
  return {
    async *[Symbol.asyncIterator]() {
      for (const item of items) yield item
    },
  }
}
function fixture(statuses: string[], disputed = true) {
  const charge = {
    id: 'ch_local',
    disputed,
    amount_refunded: 0,
    payment_intent: 'pi_local',
  } as Stripe.Charge
  const intent = {
    id: 'pi_local',
    status: 'succeeded',
    metadata: { product: 'nerlev' },
    latest_charge: charge,
  } as unknown as Stripe.PaymentIntent
  const session = {
    id: 'cs_test_local',
    status: 'complete',
    payment_status: 'paid',
    currency: 'eur',
    amount_total: 1000,
    livemode: false,
    metadata: { product: 'nerlev', order_id: 'order-local', attempt_id: 'attempt-local' },
    payment_intent: 'pi_local',
  } as unknown as Stripe.Checkout.Session
  vi.spyOn(Object.getPrototypeOf(sdk.charges), 'retrieve').mockResolvedValue(charge)
  vi.spyOn(Object.getPrototypeOf(sdk.paymentIntents), 'retrieve').mockResolvedValue(intent)
  vi.spyOn(Object.getPrototypeOf(sdk.checkout.sessions), 'retrieve').mockResolvedValue(session)
  vi.spyOn(Object.getPrototypeOf(sdk.checkout.sessions), 'list').mockResolvedValue({
    data: [session],
  })
  vi.spyOn(Object.getPrototypeOf(sdk.refunds), 'list').mockReturnValue(iterable([]))
  const disputes = vi
    .spyOn(Object.getPrototypeOf(sdk.disputes), 'list')
    .mockReturnValue(iterable(statuses.map((status) => ({ id: 'dp_local', status }))))
  return { charge, disputes }
}
function workerServices(): CommerceServices {
  vi.stubEnv('EMAIL_FROM', '')
  return {
    gateway,
    security: createCommerceSecurity(
      'local-order-access-fixture-'.repeat(2),
      'local-pickup-fixture-'.repeat(2),
    ),
    siteUrl: 'https://example.test',
    now: () => new Date(),
    repository: {
      pendingStripeEvents: vi.fn().mockResolvedValue([closedEvent]),
      finishStripeEvent: vi.fn(),
      pendingAttempts: vi.fn().mockResolvedValue([]),
      applyPayment: vi.fn(),
    },
  } as unknown as CommerceServices
}
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
})
describe('current Stripe dispute outcomes without network calls', () => {
  it.each(['won', 'warning_closed'])(
    'a historical disputed flag does not block a %s outcome',
    async (status) => {
      const { disputes } = fixture([status])
      const payment = await gateway.resolveEvent(closedEvent)
      expect(payment).toMatchObject({
        state: 'paid',
        disputeResolved: true,
        orderId: 'order-local',
        amountMinor: 1000,
      })
      expect(disputes).toHaveBeenCalledWith({ charge: 'ch_local', limit: 100 })
    },
  )
  it.each([
    'lost',
    'under_review',
    'needs_response',
    'appeal_under_review',
    'prevented',
    'future_unknown',
  ])('keeps %s disputes on hold', async (status) => {
    fixture([status])
    expect(await gateway.getCheckout('cs_test_local')).toMatchObject({
      state: 'exception',
      disputeResolved: false,
    })
  })
  it('does not release an order when any dispute is still unresolved', async () => {
    fixture(['won', 'under_review'])
    expect(await gateway.resolveEvent(closedEvent)).toMatchObject({
      state: 'exception',
      disputeResolved: false,
    })
  })
  it('fails closed when the historical flag exists but the current dispute is missing', async () => {
    fixture([])
    expect(await gateway.getCheckout('cs_test_local')).toMatchObject({
      state: 'exception',
      disputeResolved: false,
    })
  })
  it('can confirm a won outcome even when the charge flag is false', async () => {
    fixture(['won'], false)
    expect(await gateway.resolveEvent(closedEvent)).toMatchObject({
      state: 'paid',
      disputeResolved: true,
    })
  })
  it('does not classify an ordinary undisputed payment as a resolved dispute', async () => {
    fixture([], false)
    expect(await gateway.getCheckout('cs_test_local')).toMatchObject({
      state: 'paid',
      disputeResolved: false,
    })
  })
  it('preserves refund amounts when the dispute was won', async () => {
    const { charge } = fixture(['won'])
    charge.amount_refunded = 500
    expect(await gateway.getCheckout('cs_test_local')).toMatchObject({
      state: 'paid',
      disputeResolved: true,
      refundedMinor: 500,
    })
  })
  it('processes the closed-dispute event through the worker and trusted synchronization boundary', async () => {
    fixture(['won'])
    const services = workerServices()
    const result = await processCommerceJobs(services)
    expect(services.repository.applyPayment).toHaveBeenCalledWith(
      expect.objectContaining({ state: 'paid', disputeResolved: true }),
      closedEvent.id,
      expect.objectContaining({ siteUrl: 'https://example.test' }),
    )
    expect(services.repository.finishStripeEvent).toHaveBeenCalledWith(closedEvent.id)
    expect(result).toMatchObject({ eventsApplied: 1, eventFailures: 0, emailsSent: 0 })
  })
  it('retains the job as failed and does not change the order when current dispute lookup fails', async () => {
    const { disputes } = fixture(['won'])
    disputes.mockReturnValue({
      async *[Symbol.asyncIterator]() {
        throw new Error('local simulated provider failure')
        yield undefined
      },
    })
    const services = workerServices()
    const result = await processCommerceJobs(services)
    expect(services.repository.applyPayment).not.toHaveBeenCalled()
    expect(services.repository.finishStripeEvent).toHaveBeenCalledWith(
      closedEvent.id,
      'processing_failed',
    )
    expect(result).toMatchObject({ eventsApplied: 0, eventFailures: 1, emailsSent: 0 })
  })
})

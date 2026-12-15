import 'server-only'
import Stripe from 'stripe'
import { stripeKeyMode } from '@/shared/infrastructure/stripe/key-mode'
import type { StoreGateway } from '../application/ports'
import type { StoreInboxEvent, StorePayment } from '../domain/types'
import { StoreError } from '../application/schemas'

export const STORE_STRIPE_API_VERSION = Stripe.API_VERSION
export const STORE_STRIPE_PRODUCT = 'nerlev_store'
function objectId(value: unknown): string | null {
  if (typeof value === 'string') return value
  return value && typeof value === 'object' && 'id' in value && typeof value.id === 'string'
    ? value.id
    : null
}
export function createStoreStripeGateway(config: {
  secretKey: string
  webhookSecret: string
  accountId?: string
}): StoreGateway {
  const mode = stripeKeyMode(config.secretKey)
  if (!mode) throw new StoreError('unavailable')
  const stripe = new Stripe(config.secretKey, { apiVersion: STORE_STRIPE_API_VERSION })
  const livemode = mode === 'live'
  async function normalize(session: Stripe.Checkout.Session): Promise<StorePayment> {
    const metadata = session.metadata ?? {}
    const intentId = objectId(session.payment_intent)
    let state: StorePayment['state'] =
      session.payment_status === 'paid'
        ? 'paid'
        : session.status === 'expired'
          ? 'expired'
          : 'pending'
    let refundedMinor = 0,
      refundPending = false,
      disputeResolved = false
    if (intentId) {
      const intent = await stripe.paymentIntents.retrieve(intentId, { expand: ['latest_charge'] })
      if (
        session.status === 'complete' &&
        session.payment_status !== 'paid' &&
        ['canceled', 'requires_payment_method'].includes(intent.status)
      )
        state = 'failed'
      const chargeId = objectId(intent.latest_charge)
      if (chargeId) {
        const charge =
          typeof intent.latest_charge === 'object' && intent.latest_charge
            ? intent.latest_charge
            : await stripe.charges.retrieve(chargeId)
        refundedMinor = charge.amount_refunded
        let found = false,
          blocking = false
        for await (const dispute of stripe.disputes.list({ charge: chargeId, limit: 100 })) {
          found = true
          if (!['won', 'warning_closed'].includes(dispute.status)) blocking = true
        }
        disputeResolved = found && !blocking
        if (blocking || (charge.disputed && !found)) state = 'exception'
        for await (const refund of stripe.refunds.list({ charge: chargeId, limit: 100 }))
          if (refund.status === 'pending' || refund.status === 'requires_action')
            refundPending = true
      }
    }
    return {
      sessionId: session.id,
      paymentIntentId: intentId,
      orderId: metadata.order_id ?? '',
      attemptId: metadata.attempt_id ?? '',
      product: metadata.product ?? '',
      amountMinor: session.amount_total ?? -1,
      currency: session.currency?.toUpperCase() ?? '',
      livemode: session.livemode,
      state,
      refundedMinor,
      refundPending,
      disputeResolved,
    }
  }
  async function sessionForIntent(intentId: string): Promise<StorePayment | null> {
    const intent = await stripe.paymentIntents.retrieve(intentId)
    if (intent.metadata.product !== STORE_STRIPE_PRODUCT) return null
    const sessions = await stripe.checkout.sessions.list({ payment_intent: intentId, limit: 1 })
    const session = sessions.data[0]
    return session && session.metadata?.product === STORE_STRIPE_PRODUCT ? normalize(session) : null
  }
  return {
    livemode,
    async createCheckout(order, attempt, returnUrl, cancelUrl) {
      if (
        attempt.livemode !== livemode ||
        order.livemode !== livemode ||
        attempt.orderId !== order.id ||
        !Number.isSafeInteger(attempt.expiresAtEpoch)
      )
        throw new StoreError('unavailable')
      const metadata = { product: STORE_STRIPE_PRODUCT, order_id: order.id, attempt_id: attempt.id }
      const lines: Stripe.Checkout.SessionCreateParams.LineItem[] = order.quote.lines.map(
        (line) => ({
          price_data: {
            currency: 'eur',
            unit_amount: line.unitAmountMinor,
            product_data: {
              name: `${line.title} · ${line.editionLanguage.toUpperCase()}`,
              metadata: { product: STORE_STRIPE_PRODUCT, sku: line.sku },
            },
          },
          quantity: line.quantity,
        }),
      )
      if (order.quote.shippingTotalMinor > 0)
        lines.push({
          price_data: {
            currency: 'eur',
            unit_amount: order.quote.shippingTotalMinor,
            product_data: {
              name: 'Entrega postal · Portugal',
              metadata: { product: STORE_STRIPE_PRODUCT, kind: 'shipping' },
            },
          },
          quantity: 1,
        })
      if (
        order.quote.booksSubtotalMinor + order.quote.shippingTotalMinor !==
          order.quote.totalMinor ||
        order.quote.lines.reduce((sum, line) => sum + line.quantity * line.unitAmountMinor, 0) !==
          order.quote.booksSubtotalMinor
      )
        throw new StoreError('unavailable')
      const session = await stripe.checkout.sessions.create(
        {
          mode: 'payment',
          line_items: lines,
          customer_email: order.email,
          allowed_payment_method_types: ['card'],
          client_reference_id: order.id,
          metadata,
          payment_intent_data: { metadata },
          success_url: returnUrl,
          cancel_url: cancelUrl,
          expires_at: attempt.expiresAtEpoch,
        },
        { idempotencyKey: `nerlev:store:v2:checkout:${attempt.id}` },
      )
      if (
        !session.url ||
        session.expires_at !== attempt.expiresAtEpoch ||
        session.amount_total !== order.quote.totalMinor ||
        session.currency?.toUpperCase() !== 'EUR' ||
        session.livemode !== attempt.livemode ||
        session.metadata?.product !== STORE_STRIPE_PRODUCT ||
        session.metadata.order_id !== order.id ||
        session.metadata.attempt_id !== attempt.id
      )
        throw new StoreError('unavailable')
      let checkout: URL
      try {
        checkout = new URL(session.url)
      } catch {
        throw new StoreError('unavailable')
      }
      if (checkout.protocol !== 'https:' || checkout.hostname !== 'checkout.stripe.com')
        throw new StoreError('unavailable')
      return { id: session.id, url: session.url }
    },
    async getCheckout(sessionId) {
      return normalize(await stripe.checkout.sessions.retrieve(sessionId))
    },
    verifyEvent(raw, signature) {
      const event = stripe.webhooks.constructEvent(raw, signature, config.webhookSecret)
      if (
        event.livemode !== livemode ||
        (config.accountId && event.account && event.account !== config.accountId)
      )
        throw new Error('Stripe environment mismatch')
      const object = event.data.object as unknown as Record<string, unknown>
      const source =
        object.metadata && typeof object.metadata === 'object'
          ? (object.metadata as Record<string, unknown>)
          : {}
      const metadata: Record<string, string> = {}
      for (const key of ['product', 'order_id', 'attempt_id'])
        if (typeof source[key] === 'string') metadata[key] = source[key]
      const kind: StoreInboxEvent['objectKind'] = event.type.startsWith('checkout.session.')
        ? 'checkout'
        : event.type.startsWith('refund.')
          ? 'refund'
          : event.type.startsWith('payment_intent.')
            ? 'payment_intent'
            : event.type.startsWith('charge.dispute.')
              ? 'dispute'
              : event.type.startsWith('charge.')
                ? 'charge'
                : 'other'
      const id = objectId(object)
      if (!id) throw new Error('Missing Stripe object identifier')
      return {
        id: event.id,
        type: event.type,
        account: event.account ?? config.accountId ?? 'direct',
        livemode: event.livemode,
        objectId: id,
        objectKind: kind,
        metadata,
        raw: {
          paymentIntentId: objectId(object.payment_intent),
          chargeId: kind === 'charge' ? id : objectId(object.charge),
        },
      }
    },
    async resolveEvent(event) {
      if (event.objectKind === 'checkout')
        return event.metadata.product === STORE_STRIPE_PRODUCT
          ? normalize(await stripe.checkout.sessions.retrieve(event.objectId))
          : null
      if (event.objectKind === 'payment_intent') return sessionForIntent(event.objectId)
      if (event.objectKind === 'refund') {
        const refund = await stripe.refunds.retrieve(event.objectId)
        const intent = objectId(refund.payment_intent)
        return intent ? sessionForIntent(intent) : null
      }
      if (event.objectKind === 'charge' || event.objectKind === 'dispute') {
        const id = event.objectKind === 'charge' ? event.objectId : objectId(event.raw.chargeId)
        if (!id) return null
        const charge = await stripe.charges.retrieve(id)
        const intent = objectId(charge.payment_intent)
        return intent ? sessionForIntent(intent) : null
      }
      return null
    },
  }
}

import 'server-only'
import Stripe from 'stripe'
import { stripeKeyMode } from '@/shared/infrastructure/stripe/key-mode'
import type { PaymentGateway } from '../application/ports'
import type { NormalizedPayment, StripeInboxEvent } from '../domain/types'
import { CommerceError } from '../domain/rules'

export const STRIPE_API_VERSION = Stripe.API_VERSION

function objectId(value: unknown): string | null {
  if (typeof value === 'string') return value
  return value && typeof value === 'object' && 'id' in value && typeof value.id === 'string'
    ? value.id
    : null
}
export function createStripePaymentGateway(config: {
  secretKey: string
  webhookSecret: string
  accountId?: string
  priceId?: string
}): PaymentGateway {
  const mode = stripeKeyMode(config.secretKey)
  if (!mode) throw new CommerceError('unavailable')
  // The pinned SDK carries its API version; the webhook destination must use that same version.
  const stripe = new Stripe(config.secretKey, { apiVersion: STRIPE_API_VERSION })
  const livemode = mode === 'live'
  async function normalize(session: Stripe.Checkout.Session): Promise<NormalizedPayment> {
    const metadata = session.metadata ?? {}
    const intentId = objectId(session.payment_intent)
    let state: NormalizedPayment['state'] =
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
        // Charge.disputed is historical, not the current dispute outcome.
        // Check every dispute, including when that historical flag is false.
        let foundDispute = false,
          blockingDispute = false
        for await (const dispute of stripe.disputes.list({ charge: chargeId, limit: 100 })) {
          foundDispute = true
          if (!['won', 'warning_closed'].includes(dispute.status)) blockingDispute = true
        }
        disputeResolved = foundDispute && !blockingDispute
        if (blockingDispute || (charge.disputed && !foundDispute)) state = 'exception'
        for await (const refund of stripe.refunds.list({ charge: chargeId, limit: 100 })) {
          if (refund.status === 'pending' || refund.status === 'requires_action')
            refundPending = true
        }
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
  async function sessionForIntent(intentId: string): Promise<NormalizedPayment | null> {
    const intent = await stripe.paymentIntents.retrieve(intentId)
    if (intent.metadata.product !== 'nerlev') return null
    const sessions = await stripe.checkout.sessions.list({ payment_intent: intentId, limit: 1 })
    const session = sessions.data[0]
    return session ? normalize(session) : null
  }
  return {
    livemode,
    async createCheckout(order, attempt, returnUrl, cancelUrl, expiresAtEpoch) {
      const metadata = { product: 'nerlev', order_id: order.id, attempt_id: attempt.id }
      let line: Stripe.Checkout.SessionCreateParams.LineItem
      if (config.priceId) {
        const price = await stripe.prices.retrieve(config.priceId)
        if (
          !price.active ||
          price.currency.toUpperCase() !== order.currency ||
          price.unit_amount !== order.unitAmountMinor ||
          price.recurring
        )
          throw new CommerceError('unavailable')
        line = { price: price.id, quantity: order.quantity }
      } else {
        line = {
          price_data: {
            currency: 'eur',
            unit_amount: order.unitAmountMinor,
            product_data: {
              name: order.bookTitle + ' · Português',
              metadata: { product: 'nerlev', book: order.bookCode, edition: order.editionLanguage },
            },
          },
          quantity: order.quantity,
        }
      }
      const session = await stripe.checkout.sessions.create(
        {
          mode: 'payment',
          line_items: [line],
          customer_email: order.email,
          client_reference_id: order.id,
          metadata,
          payment_intent_data: { metadata },
          success_url: returnUrl,
          cancel_url: cancelUrl,
          expires_at: expiresAtEpoch,
        },
        { idempotencyKey: 'nerlev:checkout:' + attempt.id },
      )
      if (
        !session.url ||
        session.expires_at !== expiresAtEpoch ||
        session.amount_total !== order.totalAmountMinor ||
        session.currency?.toUpperCase() !== order.currency ||
        session.livemode !== attempt.livemode
      )
        throw new CommerceError('unavailable')
      return { id: session.id, url: session.url }
    },
    async getCheckout(sessionId) {
      return normalize(await stripe.checkout.sessions.retrieve(sessionId))
    },
    verifyEvent(rawBody, signature) {
      const event = stripe.webhooks.constructEvent(rawBody, signature, config.webhookSecret)
      if (
        event.livemode !== livemode ||
        (config.accountId && event.account && event.account !== config.accountId)
      )
        throw new Error('Stripe event environment mismatch')
      const object = event.data.object as unknown as Record<string, unknown>
      const sourceMetadata =
        object.metadata && typeof object.metadata === 'object'
          ? (object.metadata as Record<string, unknown>)
          : {}
      const metadata: Record<string, string> = {}
      for (const key of ['product', 'order_id', 'attempt_id'])
        if (typeof sourceMetadata[key] === 'string') metadata[key] = sourceMetadata[key]
      const kind: StripeInboxEvent['objectKind'] = event.type.startsWith('checkout.session.')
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
      if (!id) throw new Error('Stripe object identifier missing')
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
        return event.metadata.product === 'nerlev'
          ? normalize(await stripe.checkout.sessions.retrieve(event.objectId))
          : null
      if (event.objectKind === 'payment_intent') return sessionForIntent(event.objectId)
      if (event.objectKind === 'refund') {
        const refund = await stripe.refunds.retrieve(event.objectId)
        const intentId = objectId(refund.payment_intent)
        return intentId ? sessionForIntent(intentId) : null
      }
      if (event.objectKind === 'charge' || event.objectKind === 'dispute') {
        const chargeId =
          event.objectKind === 'charge' ? event.objectId : objectId(event.raw.chargeId)
        if (!chargeId) return null
        const charge = await stripe.charges.retrieve(chargeId)
        const intentId = objectId(charge.payment_intent)
        return intentId ? sessionForIntent(intentId) : null
      }
      return null
    },
  }
}

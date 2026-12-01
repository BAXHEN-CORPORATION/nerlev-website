import { createInterestConsentSnapshot } from '../domain/interest-consent'
import { randomUUID } from 'node:crypto'
import type { CommerceServices } from './ports'
import type {
  CreateCheckoutInput,
  InterestInput,
  NormalizedPayment,
  OrderView,
  PickupLookupResult,
  StaffPrincipal,
  StoredOrder,
} from '../domain/types'
import {
  assertOfferPurchasable,
  assertPickupAvailable,
  calculateTotal,
  checkoutExpiresAt,
  canDisplayPickupCode,
  canManagePoint,
  CommerceError,
  normalizeEmail,
} from '../domain/rules'

const accessExpiry = (now: Date) => new Date(now.getTime() + 90 * 86400000).toISOString()
export async function registerInterest(services: CommerceServices, input: InterestInput) {
  if (input.website) throw new CommerceError('invalid_input')
  const offer = await services.directory.getOffer()
  const privacyVersion = offer?.privacyVersion?.trim()
  if (!privacyVersion || /draft|rascunho/i.test(privacyVersion))
    throw new CommerceError('unavailable')
  if (input.kind === 'portugal_interest' && input.preferredPickupPointKey)
    assertPickupAvailable(await services.directory.getPickupPoint(input.preferredPickupPointKey))
  if (input.kind === 'portugal_interest' && input.campaignKey) {
    const campaign = await services.directory.getCampaign(input.campaignKey)
    if (!campaign || campaign.status !== 'active') throw new CommerceError('invalid_input')
  }
  const result = await services.repository.registerInterest(
    {
      ...input,
      email: normalizeEmail(input.email),
      privacyVersion,
      consent: createInterestConsentSnapshot(input.kind, input.locale),
    },
    'R-' + randomUUID().replaceAll('-', '').slice(0, 16).toUpperCase(),
  )
  return { accepted: true as const, receiptReference: result.reference }
}
export async function createCheckout(
  services: CommerceServices,
  input: CreateCheckoutInput,
  onAccessCreated?: (token: string) => Promise<void>,
) {
  if (input.website) throw new CommerceError('invalid_input')
  if (
    !services.paymentsEnabled ||
    !services.gateway ||
    (services.gateway.livemode && !services.livePaymentsEnabled)
  )
    throw new CommerceError('offer_closed')
  const offer = await services.directory.getOffer(input.offerId)
  assertOfferPurchasable(offer, input.acceptedTermsVersion, services.now())
  const point = await services.directory.getPickupPoint(input.pickupPointKey)
  assertPickupAvailable(point)
  calculateTotal(offer.unitAmountMinor, input.quantity)
  if (input.campaignKey) {
    const campaign = await services.directory.getCampaign(input.campaignKey)
    if (!campaign || campaign.status !== 'active') throw new CommerceError('invalid_input')
  }
  const expiresAtEpoch = checkoutExpiresAt(offer.closingAt, services.now())
  const accessToken = services.security.newToken()
  const hash = services.security.hashAccess(accessToken)
  const order = await services.repository.createOrder({
    input: { ...input, email: normalizeEmail(input.email) },
    offer,
    point,
    accessHash: hash,
    accessExpiresAt: accessExpiry(services.now()),
  })
  const tokenIsNew = (await services.repository.findOrderByAccessHash(hash))?.id === order.id
  if (tokenIsNew && onAccessCreated) await onAccessCreated(accessToken)
  if (order.paymentStatus === 'paid') throw new CommerceError('payment_pending')
  const attempt = await services.repository.beginAttempt(
    order.id,
    input.operationId,
    services.gateway.livemode,
    expiresAtEpoch,
  )
  if (
    !attempt.expiresAtEpoch ||
    attempt.expiresAtEpoch > Math.floor(Date.parse(offer.closingAt!) / 1000)
  )
    throw new CommerceError('offer_closed')
  if (attempt.status === 'paid' || attempt.status === 'pending')
    throw new CommerceError('payment_pending')
  if (attempt.checkoutUrl && attempt.checkoutSessionId)
    return {
      checkoutUrl: attempt.checkoutUrl,
      orderReference: order.reference,
      accessToken: tokenIsNew ? accessToken : null,
    }
  // Fresh state is checked again immediately before the external side effect.
  assertPickupAvailable(await services.directory.getPickupPoint(point.key))
  const currentOffer = await services.directory.getOffer(offer.id)
  assertOfferPurchasable(currentOffer, input.acceptedTermsVersion, services.now())
  if (attempt.expiresAtEpoch > Math.floor(Date.parse(currentOffer.closingAt!) / 1000))
    throw new CommerceError('offer_closed')
  const session = await services.gateway.createCheckout(
    order,
    attempt,
    `${services.siteUrl}/${input.locale}/pagamento/resultado?session_id={CHECKOUT_SESSION_ID}`,
    `${services.siteUrl}/${input.locale}/pre-venda?cancelled=1`,
    attempt.expiresAtEpoch,
  )
  await services.repository.attachCheckout(attempt.id, session.id, session.url)
  return {
    checkoutUrl: session.url,
    orderReference: order.reference,
    accessToken: tokenIsNew ? accessToken : null,
  }
}
export function toOrderView(services: CommerceServices, order: StoredOrder): OrderView {
  return {
    reference: order.reference,
    collectorName: order.collectorName,
    bookTitle: order.bookTitle,
    editionLanguage: order.editionLanguage,
    quantity: order.quantity,
    unitAmountMinor: order.unitAmountMinor,
    totalAmountMinor: order.totalAmountMinor,
    currency: order.currency,
    paymentStatus: order.paymentStatus,
    fulfillmentStatus: order.fulfillmentStatus,
    pickupPoint: order.pickupPoint,
    pickupCode: canDisplayPickupCode(order)
      ? services.security.pickupCode(order.id, order.pickupCodeVersion)
      : null,
    deliveredAt: order.deliveredAt,
    createdAt: order.createdAt,
    trackingPath: null,
  }
}
export async function readOrder(
  services: CommerceServices,
  token: string,
): Promise<OrderView | null> {
  if (!/^[A-Za-z0-9_-]{32,128}$/.test(token)) return null
  const order = await services.repository.findOrderByAccessHash(services.security.hashAccess(token))
  if (!order) return null
  const currentPoint = await services.directory.getPickupPoint(order.pickupPointKey)
  const visible =
    currentPoint?.status === 'active' || order.fulfillmentStatus === 'delivered'
      ? order
      : { ...order, fulfillmentStatus: 'on_hold' as const }
  return { ...toOrderView(services, visible), trackingPath: `/${order.locale}/pedido/${token}` }
}
export async function recoverOrder(
  services: CommerceServices,
  email: string,
  reference: string,
  locale: string,
) {
  const orders = await services.repository.findOrdersForRecovery(
    normalizeEmail(email),
    reference.trim(),
  )
  for (const order of orders) {
    const token = services.security.newToken()
    await services.repository.issueAccess(
      order.id,
      services.security.hashAccess(token),
      accessExpiry(services.now()),
      { accessUrl: `${services.siteUrl}/${locale}/pedido/${token}`, reference: order.reference },
    )
  }
}
export async function readPaymentResult(
  services: CommerceServices,
  sessionId: string,
  accessToken: string,
): Promise<OrderView | null> {
  const order = await services.repository.findOrderByAccessHash(
    services.security.hashAccess(accessToken),
  )
  if (!order) return null
  const attempt = await services.repository.findAttemptBySession(sessionId)
  if (!attempt || attempt.orderId !== order.id) return null
  if (services.gateway)
    await syncPayment(services, await services.gateway.getCheckout(sessionId), null)
  return readOrder(services, accessToken)
}
export async function syncPayment(
  services: CommerceServices,
  payment: NormalizedPayment,
  eventId: string | null,
) {
  const token = services.security.newToken()
  await services.repository.applyPayment(payment, eventId, {
    hash: services.security.hashAccess(token),
    expiresAt: accessExpiry(services.now()),
    token,
    siteUrl: services.siteUrl,
  })
}
export async function findPickup(
  services: CommerceServices,
  code: string,
  principal: StaffPrincipal,
): Promise<PickupLookupResult> {
  const order = await services.repository.findOrderByPickupHash(services.security.hashPickup(code))
  if (!order) return { kind: 'not_found' }
  if (!canManagePoint(principal, order.pickupPointKey)) return { kind: 'other_point' }
  if (order.fulfillmentStatus === 'delivered') return { kind: 'already_delivered' }
  if (
    ['refunded', 'partially_refunded', 'refund_pending', 'exception'].includes(
      order.paymentStatus,
    ) ||
    order.fulfillmentStatus === 'cancelled'
  )
    return { kind: 'cancelled' }
  if (order.paymentStatus !== 'paid') return { kind: 'unpaid' }
  if (order.fulfillmentStatus !== 'ready') return { kind: 'not_ready' }
  if ((await services.directory.getPickupPoint(order.pickupPointKey))?.status !== 'active')
    return { kind: 'not_ready' }
  return {
    kind: 'found',
    order: {
      reference: order.reference,
      collectorName: order.collectorName,
      bookTitle: order.bookTitle,
      quantity: order.quantity,
      pickupPointName: order.pickupPoint.name,
    },
  }
}

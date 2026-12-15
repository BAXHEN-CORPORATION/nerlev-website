import { createHash } from 'node:crypto'
import type { StoreAccess, StoreServices } from './ports'
import type {
  AudienceInput,
  PublicStoreOrder,
  StoreCheckoutInput,
  StoreOrder,
  StorePayment,
  StorePolicy,
  StoreQuoteInput,
} from '../domain/types'
import { buildStoreQuote } from '../domain/shipping'
import { publicStoreQuote } from '../domain/projections'
import { AUDIENCE_CONSENT_VERSION, storeAudienceConsent } from '../content/audience-consent'
import { buildStoreContractDocuments } from '../content/contract-documents'
import {
  parseStoreInput,
  StoreError,
  storeAudienceSchema,
  storeCheckoutSchema,
  storeQuoteSchema,
  storeRecoverySchema,
  storeTokenSchema,
} from './schemas'

export const STORE_AUDIENCE_CONSENT_VERSION = AUDIENCE_CONSENT_VERSION
const accessExpiry = (now: Date) => new Date(now.getTime() + 180 * 86400000).toISOString()
/** The operation ledger is shared across domains; checkout opt-in needs its own stable UUID. */
function checkoutNewsletterOperation(services: StoreServices, checkoutOperation: string): string {
  const bytes = createHash('sha256')
    .update(
      services.security.fingerprint({
        purpose: 'checkout-newsletter-operation',
        operationId: checkoutOperation,
      }),
    )
    .digest()
    .subarray(0, 16)
  bytes[6] = (bytes[6]! & 0x0f) | 0x40
  bytes[8] = (bytes[8]! & 0x3f) | 0x80
  const hex = bytes.toString('hex')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}
export function assertStoreOrigin(siteUrl: string, live = false): URL {
  let url: URL
  try {
    url = new URL(siteUrl)
  } catch {
    throw new StoreError('unavailable')
  }
  if (
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    url.pathname !== '/' ||
    (url.protocol !== 'https:' &&
      !(url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname))) ||
    (live &&
      (url.protocol !== 'https:' || ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)))
  )
    throw new StoreError('unavailable')
  return url
}
export function assertStorePurchasable(services: StoreServices, policy: StorePolicy): void {
  if (
    !services.paymentsEnabled ||
    !services.gateway ||
    (services.gateway.livemode && !services.livePaymentsEnabled) ||
    policy.publicationStatus !== 'published' ||
    !policy.checkoutEnabled ||
    !policy.legalReady ||
    !policy.termsVersion ||
    !policy.privacyVersion ||
    !policy.senderAddress ||
    !policy.shipping.confirmed ||
    !policy.shipping.packagingWeightGrams ||
    !policy.shipping.maxBooksPerParcel ||
    !Number.isFinite(Date.parse(policy.shipping.tariffValidUntil + 'T23:59:59Z')) ||
    services.now().getTime() > Date.parse(policy.shipping.tariffValidUntil + 'T23:59:59Z')
  )
    throw new StoreError('unavailable')
  assertStoreOrigin(services.siteUrl, services.gateway.livemode)
}
export async function quoteStoreCart(services: StoreServices, raw: StoreQuoteInput) {
  const input = parseStoreInput(storeQuoteSchema, raw)
  const [products, policy] = await Promise.all([
    services.repository.listProducts(),
    services.repository.getPolicy(),
  ])
  const quote = buildStoreQuote(products, policy, input, services.now())
  quote.legalDocuments = buildStoreContractDocuments(
    input.locale,
    quote.termsVersion,
    quote.privacyVersion,
  )
  return services.repository.createQuote(input, quote)
}
function makeAccess(services: StoreServices, token: string): StoreAccess {
  return {
    token,
    hash: services.security.hashAccess(token),
    expiresAt: accessExpiry(services.now()),
    siteUrl: assertStoreOrigin(services.siteUrl).origin,
  }
}
export async function resumeStoreCheckout(
  services: StoreServices,
  order: StoreOrder,
  attempt: import('../domain/types').StoreAttempt,
) {
  const gateway = services.gateway
  if (!gateway || gateway.livemode !== attempt.livemode || order.livemode !== attempt.livemode)
    throw new StoreError('unavailable')
  if (attempt.checkoutSessionId) {
    if (
      !attempt.checkoutUrl ||
      attempt.status !== 'open' ||
      attempt.expiresAtEpoch <= Math.floor(services.now().getTime() / 1000)
    )
      throw new StoreError('quote_expired')
    return attempt.checkoutUrl
  }
  assertStorePurchasable(services, await services.repository.getPolicy())
  // Keep the persisted request, expiration and idempotency key on uncertain creation retries.
  // Stripe rejects invalid expired create parameters; only Stripe reconciliation can release stock.
  if (!Number.isSafeInteger(attempt.expiresAtEpoch) || attempt.status !== 'creation_pending')
    throw new StoreError('unavailable')
  const returnUrl = attempt.returnUrl
  const cancelUrl = attempt.cancelUrl
  if (!returnUrl || !cancelUrl) throw new StoreError('unavailable')
  assertStoreOrigin(new URL(returnUrl).origin, gateway.livemode)
  assertStoreOrigin(new URL(cancelUrl).origin, gateway.livemode)
  const session = await gateway.createCheckout(order, attempt, returnUrl, cancelUrl)
  await services.repository.attachCheckout(attempt.id, session.id, session.url)
  attempt.checkoutSessionId = session.id
  attempt.checkoutUrl = session.url
  attempt.status = 'open'
  return session.url
}
export async function startStoreCheckout(services: StoreServices, raw: StoreCheckoutInput) {
  const input = parseStoreInput(storeCheckoutSchema, raw)
  if (input.website) throw new StoreError('invalid_input')
  const policy = await services.repository.getPolicy()
  assertStorePurchasable(services, policy)
  if (input.acceptedTermsVersion !== policy.termsVersion) throw new StoreError('terms_changed')
  if (input.marketingConsent && !policy.acceptsAudience) throw new StoreError('unavailable')
  const accessToken = services.security.orderToken(input.operationId)
  const fingerprint = services.security.fingerprint({
    purpose: 'checkout',
    ...input,
    website: undefined,
  })
  const prepared = await services.repository.prepareCheckout(
    input,
    makeAccess(services, accessToken),
    services.gateway!.livemode,
    Math.floor(services.now().getTime() / 1000) + 3600,
    fingerprint,
  )
  if (input.marketingConsent)
    await registerStoreAudience(services, {
      kind: 'newsletter',
      name: input.name,
      email: input.email,
      locale: input.locale,
      marketingConsent: true,
      operationId: checkoutNewsletterOperation(services, input.operationId),
      country: 'PT',
    })
  const checkoutUrl = await resumeStoreCheckout(services, prepared.order, prepared.attempt)
  return { ...prepared, accessToken, checkoutUrl }
}
function publicOrder(order: StoreOrder): PublicStoreOrder {
  return {
    id: order.id,
    reference: order.reference,
    name: order.name,
    email: order.email,
    address: order.address,
    locale: order.locale,
    paymentStatus: order.paymentStatus,
    fulfillmentStatus: order.fulfillmentStatus,
    refundedMinor: order.refundedMinor,
    createdAt: order.createdAt,
    quote: publicStoreQuote(order.quote),
    shipments: order.shipments.map((s) => ({
      id: s.id,
      key: s.key,
      dispatchGroup: s.dispatchGroup,
      allocations: s.allocations,
      saleKind: s.saleKind,
      dispatchBusinessDays: s.dispatchBusinessDays,
      preorderReleaseAt: s.preorderReleaseAt,
      weightGrams: s.weightGrams,
      customerChargeMinor: s.customerChargeMinor,
      service: s.service,
      status: s.status,
      trackingCode: s.trackingCode,
      trackingUrl: s.trackingUrl,
      shippedAt: s.shippedAt,
      deliveredAt: s.deliveredAt,
    })),
  }
}
export async function getStoreOrder(
  services: StoreServices,
  accessToken: string,
): Promise<PublicStoreOrder | null> {
  if (!storeTokenSchema.safeParse(accessToken).success) return null
  const order = await services.repository.findOrderByAccessHash(
    services.security.hashAccess(accessToken),
  )
  return order ? publicOrder(order) : null
}
export async function recoverStoreOrder(
  services: StoreServices,
  raw: { email: string; reference: string; locale: string },
): Promise<void> {
  const input = parseStoreInput(storeRecoverySchema, raw)
  await services.repository.recoverAccess(
    input.email,
    input.reference,
    makeAccess(services, services.security.newToken()),
  )
}
export async function syncStorePayment(
  services: StoreServices,
  payment: StorePayment,
  eventId: string | null = null,
): Promise<void> {
  if (
    !services.gateway ||
    payment.product !== 'nerlev_store' ||
    payment.livemode !== services.gateway.livemode
  )
    throw new StoreError('unavailable')
  const order = await services.repository.findOrder(payment.orderId)
  if (
    !order ||
    order.livemode !== payment.livemode ||
    payment.currency !== 'EUR' ||
    payment.amountMinor !== order.quote.totalMinor ||
    !payment.attemptId ||
    !payment.sessionId ||
    !Number.isSafeInteger(payment.refundedMinor) ||
    payment.refundedMinor < 0 ||
    payment.refundedMinor > payment.amountMinor
  )
    throw new StoreError('unavailable')
  await services.repository.applyPayment(
    payment,
    eventId,
    makeAccess(services, services.security.newToken()),
  )
}
const amazonHosts = new Set([
  'amazon.com',
  'amazon.com.br',
  'amazon.co.uk',
  'amazon.es',
  'amazon.fr',
  'amazon.de',
  'amazon.it',
  'amazon.nl',
  'amazon.se',
  'amazon.pl',
  'amazon.com.be',
  'amazon.ie',
  'amazon.ca',
  'amazon.com.mx',
  'amazon.com.au',
  'amazon.co.jp',
  'amazon.in',
])
export function validatedAmazonUrl(value: string): string | null {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' &&
      !url.username &&
      !url.password &&
      !url.port &&
      amazonHosts.has(url.hostname.replace(/^www\./, ''))
      ? url.toString()
      : null
  } catch {
    return null
  }
}
export async function registerStoreAudience(
  services: StoreServices,
  raw: AudienceInput,
): Promise<{ reference: string; redirectUrl?: string }> {
  const input = parseStoreInput(storeAudienceSchema, raw)
  if (input.website) throw new StoreError('invalid_input')
  const policy = await services.repository.getPolicy()
  if (policy.publicationStatus !== 'published' || !policy.acceptsAudience || !policy.privacyVersion)
    throw new StoreError('unavailable')
  let redirectUrl: string | undefined
  if (input.kind === 'amazon') {
    const target = (await services.repository.listAmazonDestinations()).find(
      (item) => item.verified && item.country === input.country && item.sku === input.sku,
    )
    redirectUrl = target ? (validatedAmazonUrl(target.url) ?? undefined) : undefined
    if (!redirectUrl) throw new StoreError('market_unavailable')
  }
  const newsletterToken = input.marketingConsent
    ? services.security.newsletterToken(`${input.email}:${input.operationId}`, 'confirm')
    : undefined
  const unsubscribeToken = input.marketingConsent
    ? services.security.newsletterToken(input.email, 'unsubscribe')
    : undefined
  const reference =
    'NL-' +
    services.security
      .fingerprint({ purpose: 'audience-reference', operationId: input.operationId })
      .slice(0, 16)
      .toUpperCase()
  const result = await services.repository.registerAudience(
    {
      ...input,
      privacyVersion: policy.privacyVersion,
      consentTextVersion: STORE_AUDIENCE_CONSENT_VERSION,
      consentTextSnapshot: storeAudienceConsent(input.locale, input.kind),
      siteUrl: assertStoreOrigin(services.siteUrl).origin,
      newsletterToken,
      unsubscribeToken,
      newsletterTokenHash: newsletterToken
        ? services.security.hashAccess(newsletterToken)
        : undefined,
      unsubscribeTokenHash: unsubscribeToken
        ? services.security.hashAccess(unsubscribeToken)
        : undefined,
    },
    reference,
  )
  return { reference: result.reference, ...(redirectUrl ? { redirectUrl } : {}) }
}
export async function confirmStoreNewsletter(
  services: StoreServices,
  token: string,
): Promise<boolean> {
  if (!storeTokenSchema.safeParse(token).success) return false
  return services.repository.confirmNewsletter(services.security.hashAccess(token))
}
export async function unsubscribeStoreNewsletter(
  services: StoreServices,
  token: string,
): Promise<void> {
  if (!storeTokenSchema.safeParse(token).success) return
  await services.repository.unsubscribeNewsletter(services.security.hashAccess(token))
}

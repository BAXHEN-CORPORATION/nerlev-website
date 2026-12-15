'use server'

import { cache } from 'react'
import { cookies, headers } from 'next/headers'
import { siteUrl } from '@/shared/seo/site-url'
import { normalizeBuyingCountry } from '@/modules/launch/cms/access'
import { resolveStaffPrincipal } from '@/modules/launch/infrastructure/auth'
import { assertCommerceRateLimit } from '@/modules/commerce/infrastructure/rate-limit'
import { initialB01Editions, initialStorePolicy } from './domain/defaults'
import { publicStoreQuote } from './domain/projections'
import { createStoreServices } from './infrastructure/services'
import {
  assertStorePurchasable,
  confirmStoreNewsletter,
  getStoreOrder,
  quoteStoreCart,
  recoverStoreOrder,
  registerStoreAudience,
  startStoreCheckout,
  syncStorePayment,
  unsubscribeStoreNewsletter,
  validatedAmazonUrl,
} from './application/use-cases'
import { parseStoreInput, StoreError, storeCheckoutSchema } from './application/schemas'
import {
  adminAmazonSchema,
  adminDispatchSchema,
  adminInventorySchema,
  adminNewsletterSchema,
  adminPolicySchema,
  adminProductSchema,
  adminShipmentSchema,
} from './admin-schemas'
import type { StoreRepository } from './application/ports'
import type {
  AmazonDestination,
  AudienceInput,
  PublicStoreOrder,
  PublicStoreQuote,
  StoreCheckoutInput,
  StoreErrorCode,
  StoreLocale,
  StoreOperations,
  StorePolicy,
  StoreProduct,
  StoreQuoteInput,
  StoreResult,
  StorefrontData,
} from './domain/types'

const knownErrors = new Set<StoreErrorCode>([
  'invalid_input',
  'unavailable',
  'out_of_stock',
  'quote_changed',
  'quote_expired',
  'terms_changed',
  'unauthorized',
  'rate_limited',
  'market_unavailable',
])
function failure(error: unknown): StoreResult<never> {
  if (error instanceof StoreError)
    return {
      ok: false,
      code: error.code,
      ...(error.fieldErrors ? { fieldErrors: error.fieldErrors } : {}),
    }
  if (
    error &&
    typeof error === 'object' &&
    'code' in error &&
    knownErrors.has(error.code as StoreErrorCode)
  )
    return { ok: false, code: error.code as StoreErrorCode }
  return { ok: false, code: 'unavailable' }
}
async function assertOrigin(): Promise<void> {
  const origin = (await headers()).get('origin')
  if (!origin || new URL(origin).origin !== new URL(siteUrl()).origin)
    throw new StoreError('unauthorized')
}
async function publicLimit(action: string, limit = 30, seconds = 600, key?: string) {
  await assertOrigin()
  await assertCommerceRateLimit(`store:${action}`, limit, seconds, key)
}

const readStore = cache(async () => {
  try {
    const services = createStoreServices()
    const [products, policy] = await Promise.all([
      services.repository.listProducts(),
      services.repository.getPolicy(),
    ])
    let checkoutAvailable = false
    try {
      assertStorePurchasable(services, policy)
      checkoutAvailable = true
    } catch {
      /* closed */
    }
    return { products, policy, checkoutAvailable, readSucceeded: true }
  } catch {
    return {
      products: structuredClone(initialB01Editions),
      policy: structuredClone(initialStorePolicy),
      checkoutAvailable: false,
      readSucceeded: false,
    }
  }
})

/** Safe server projection. Private configuration and internal costs are not returned. */
export async function getStorefrontData(locale: StoreLocale): Promise<StorefrontData> {
  const { products, policy, checkoutAvailable, readSucceeded } = await readStore()
  const country = normalizeBuyingCountry((await cookies()).get('nerlev_country')?.value)
  let amazonAvailableSkus: string[] = []
  let amazonPurchases: NonNullable<StorefrontData['amazonPurchases']> = []
  if (readSucceeded && country && country !== 'PT') {
    try {
      const destinations = await createStoreServices().repository.listAmazonDestinations()
      amazonPurchases = destinations.flatMap((item) => {
        const url = validatedAmazonUrl(item.url)
        return item.verified &&
          item.country === country &&
          url &&
          products.some(
            (product) => product.sku === item.sku && product.listed && product.status !== 'draft',
          )
          ? [{ sku: item.sku, country, url, editionTitle: item.editionTitle }]
          : []
      })
      amazonAvailableSkus = amazonPurchases.map((item) => item.sku)
    } catch {
      /* No external purchase destination is exposed when verification fails. */
    }
  }
  return {
    locale,
    country,
    amazonAvailableSkus,
    amazonPurchases,
    products: products
      .filter((p) => p.listed && p.status !== 'draft')
      .sort((a, b) => {
        if (a.sku === 'B01-pt') return -1
        if (b.sku === 'B01-pt') return 1
        return a.sku.localeCompare(b.sku, 'en')
      }),
    settings: {
      publicationStatus: policy.publicationStatus,
      checkoutAvailable,
      audienceAvailable:
        policy.publicationStatus === 'published' &&
        policy.acceptsAudience &&
        !!policy.privacyVersion,
      termsVersion: policy.termsVersion,
      privacyVersion: policy.privacyVersion,
      freeShippingThresholdMinor: policy.shipping.freeShippingThresholdMinor,
      dispatchBusinessDays: 5,
      registered: policy.shipping.registered,
    },
  }
}

export async function quoteCart(input: StoreQuoteInput): Promise<StoreResult<PublicStoreQuote>> {
  try {
    await publicLimit('quote', 120, 600)
    return { ok: true, data: publicStoreQuote(await quoteStoreCart(createStoreServices(), input)) }
  } catch (error) {
    return failure(error)
  }
}

export async function beginStoreCheckout(
  input: StoreCheckoutInput,
): Promise<StoreResult<{ url: string; reference: string }>> {
  try {
    const parsed = parseStoreInput(storeCheckoutSchema, input)
    await publicLimit('checkout_ip', 120, 3600)
    await assertCommerceRateLimit('store:checkout_email', 10, 3600, parsed.email)
    const result = await startStoreCheckout(createStoreServices(), parsed)
    const checkout = new URL(result.checkoutUrl)
    if (checkout.protocol !== 'https:' || checkout.hostname !== 'checkout.stripe.com')
      throw new StoreError('unavailable')
    const jar = await cookies()
    jar.set('nerlev_store_access', result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 180 * 86400,
    })
    return { ok: true, data: { url: result.checkoutUrl, reference: result.order.reference } }
  } catch (error) {
    return failure(error)
  }
}

export async function submitStoreAudience(
  input: AudienceInput,
): Promise<StoreResult<{ reference: string; redirectUrl?: string }>> {
  try {
    await publicLimit('audience', 30, 3600)
    return { ok: true, data: await registerStoreAudience(createStoreServices(), input) }
  } catch (error) {
    return failure(error)
  }
}

export async function recoverStoreOrderAccess(input: {
  email: string
  reference: string
  locale: StoreLocale
}): Promise<StoreResult<{ requested: true }>> {
  try {
    await publicLimit('recovery', 10, 3600)
    await recoverStoreOrder(createStoreServices(), input)
    return { ok: true, data: { requested: true } }
  } catch (error) {
    return failure(error)
  }
}
export async function loadStoreOrder(token: string): Promise<PublicStoreOrder | null> {
  try {
    await assertCommerceRateLimit('store:order_read', 120, 600)
    return await getStoreOrder(createStoreServices(), token)
  } catch {
    return null
  }
}
export async function getStorePaymentResult(sessionId: string): Promise<PublicStoreOrder | null> {
  try {
    await assertCommerceRateLimit('store:payment_read', 60, 600)
    if (!/^cs_(test_|live_)?[A-Za-z0-9_]{8,240}$/.test(sessionId)) return null
    const token = (await cookies()).get('nerlev_store_access')?.value
    if (!token) return null
    const services = createStoreServices()
    const order = await getStoreOrder(services, token)
    if (!order || !services.gateway) return null
    const payment = await services.gateway.getCheckout(sessionId)
    if (payment.orderId !== order.id) return null
    await syncStorePayment(services, payment)
    return await getStoreOrder(services, token)
  } catch {
    return null
  }
}
export async function confirmStoreSubscription(
  token: string,
): Promise<StoreResult<{ confirmed: boolean }>> {
  try {
    await publicLimit('confirm_newsletter', 20, 600)
    return {
      ok: true,
      data: { confirmed: await confirmStoreNewsletter(createStoreServices(), token) },
    }
  } catch (error) {
    return failure(error)
  }
}
export async function cancelStoreSubscription(
  token: string,
): Promise<StoreResult<{ cancelled: true }>> {
  try {
    await publicLimit('cancel_newsletter', 20, 600)
    await unsubscribeStoreNewsletter(createStoreServices(), token)
    return { ok: true, data: { cancelled: true } }
  } catch (error) {
    return failure(error)
  }
}

async function administrator(): Promise<{ repository: StoreRepository; actorId: string }> {
  const principal = await resolveStaffPrincipal()
  if (!principal || principal.role !== 'admin') throw new StoreError('unauthorized')
  return { repository: createStoreServices().repository, actorId: principal.userId }
}
async function mutateAdmin<T>(
  work: (context: Awaited<ReturnType<typeof administrator>>) => Promise<T>,
): Promise<StoreResult<T>> {
  try {
    await assertOrigin()
    return { ok: true, data: await work(await administrator()) }
  } catch (error) {
    return failure(error)
  }
}
export async function getStoreOperations(): Promise<StoreOperations | null> {
  try {
    return await (await administrator()).repository.operations()
  } catch {
    return null
  }
}
export async function adminAdjustInventory(input: {
  sku: string
  delta: number
  reason: string
  operationId: string
}) {
  return mutateAdmin(async ({ repository, actorId }) => {
    const p = parseStoreInput(adminInventorySchema, input)
    await repository.adjustInventory(p.sku, p.delta, p.reason, p.operationId, actorId)
    return { saved: true as const }
  })
}
export async function adminPrepareShipment(input: { shipmentId: string; operationId: string }) {
  return mutateAdmin(async ({ repository, actorId }) => {
    const p = parseStoreInput(adminShipmentSchema, input)
    await repository.prepareShipment(p.shipmentId, p.operationId, actorId)
    return { saved: true as const }
  })
}
export async function adminDispatchShipment(input: {
  shipmentId: string
  operationId: string
  trackingCode?: string | null
  trackingUrl?: string | null
  actualPostageMinor: number
  actualPackagingMinor: number
}) {
  return mutateAdmin(async ({ repository, actorId }) => {
    const p = parseStoreInput(adminDispatchSchema, input)
    await repository.dispatchShipment({
      ...p,
      trackingCode: p.trackingCode || null,
      trackingUrl: p.trackingUrl || null,
      actorId,
    })
    return { saved: true as const }
  })
}
export async function adminDeliverShipment(input: { shipmentId: string; operationId: string }) {
  return mutateAdmin(async ({ repository, actorId }) => {
    const p = parseStoreInput(adminShipmentSchema, input)
    await repository.deliverShipment(p.shipmentId, p.operationId, actorId)
    return { saved: true as const }
  })
}
export async function adminSaveProduct(input: StoreProduct) {
  return mutateAdmin(async ({ repository, actorId }) => {
    await repository.saveProduct(parseStoreInput(adminProductSchema, input), actorId)
    return { saved: true as const }
  })
}
export async function adminSavePolicy(input: StorePolicy) {
  return mutateAdmin(async ({ repository, actorId }) => {
    await repository.savePolicy(parseStoreInput(adminPolicySchema, input), actorId)
    return { saved: true as const }
  })
}
export async function adminSaveAmazonDestination(input: AmazonDestination) {
  return mutateAdmin(async ({ repository, actorId }) => {
    const p = parseStoreInput(adminAmazonSchema, input)
    const safeUrl = validatedAmazonUrl(p.url)
    if (!safeUrl) throw new StoreError('invalid_input')
    await repository.saveAmazonDestination({ ...p, url: safeUrl }, actorId)
    return { saved: true as const }
  })
}
export async function adminQueueNewsletter(input: {
  subject: string
  message: string
  locale: StoreLocale
  operationId: string
}) {
  return mutateAdmin(async ({ repository, actorId }) => {
    const p = parseStoreInput(adminNewsletterSchema, input)
    return repository.queueNewsletter({ ...p, actorId })
  })
}

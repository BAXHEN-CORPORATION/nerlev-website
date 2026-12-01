'use server'

import { cookies } from 'next/headers'
import { z } from 'zod'
import { resolveStaffPrincipal } from '@/modules/launch/infrastructure/auth'
import type {
  ActionResult,
  AdminCommerceOverview,
  CreateCheckoutInput,
  DeliveryResult,
  InterestInput,
  OrderView,
  PickupLookupResult,
  StaffPrincipal,
} from './domain/types'
import { assertPickupAvailable, canManagePoint, CommerceError } from './domain/rules'
import {
  checkoutSchema,
  deliverySchema,
  interestSchema,
  lookupSchema,
  recoverySchema,
} from './application/schemas'
import {
  createCheckout,
  findPickup,
  readOrder,
  readPaymentResult,
  recoverOrder,
  registerInterest,
} from './application/use-cases'
import { createCommerceServices } from './infrastructure/services'
import { assertCommerceRateLimit } from './infrastructure/rate-limit'
import { processCommerceJobs } from './infrastructure/jobs'
import { isCheckoutConfigured } from './infrastructure/config'

const ACCESS_COOKIE = 'nerlev_order_access'
async function perform<T>(operation: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await operation() }
  } catch (error) {
    if (error instanceof z.ZodError)
      return {
        ok: false,
        code: 'invalid_input',
        fieldErrors: Object.fromEntries(
          error.issues.map((issue) => [issue.path.join('.'), 'invalid_input']),
        ),
      }
    return { ok: false, code: error instanceof CommerceError ? error.code : 'unavailable' }
  }
}
async function staff(admin = false): Promise<StaffPrincipal> {
  const principal = await resolveStaffPrincipal()
  if (!principal || (admin && principal.role !== 'admin')) throw new CommerceError('unauthorized')
  return principal
}
export async function registerLaunchInterest(
  input: InterestInput,
): Promise<ActionResult<{ accepted: true; receiptReference: string }>> {
  return perform(async () => {
    const parsed = interestSchema.parse(input)
    await assertCommerceRateLimit('interest', 10, 3600)
    return registerInterest(createCommerceServices(), parsed)
  })
}
export async function startPresaleCheckout(
  input: CreateCheckoutInput,
): Promise<ActionResult<{ checkoutUrl: string; orderReference: string }>> {
  return perform(async () => {
    const parsed = checkoutSchema.parse(input)
    if (!isCheckoutConfigured()) throw new CommerceError('offer_closed')
    await assertCommerceRateLimit('checkout', 20, 600)
    const result = await createCheckout(createCommerceServices(), parsed, async (token) => {
      const cookieStore = await cookies()
      cookieStore.set(ACCESS_COOKIE, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 90 * 86400,
      })
    })
    return { checkoutUrl: result.checkoutUrl, orderReference: result.orderReference }
  })
}
export async function getOrderByAccessToken(token: string): Promise<OrderView | null> {
  if (!/^[A-Za-z0-9_-]{32,128}$/.test(token)) return null
  await assertCommerceRateLimit('order_read', 120, 600)
  return readOrder(createCommerceServices(), token)
}
export async function getPaymentResult(sessionId: string): Promise<ActionResult<OrderView>> {
  return perform(async () => {
    if (!/^cs_(test_|live_)?[A-Za-z0-9_]{10,240}$/.test(sessionId))
      throw new CommerceError('invalid_input')
    const token = (await cookies()).get(ACCESS_COOKIE)?.value
    if (!token) throw new CommerceError('unauthorized')
    await assertCommerceRateLimit('payment_read', 60, 600)
    const view = await readPaymentResult(createCommerceServices(), sessionId, token)
    if (!view) throw new CommerceError('unauthorized')
    return view
  })
}
export async function requestOrderAccess(input: {
  email: string
  reference: string
  locale: string
}): Promise<ActionResult<{ accepted: true }>> {
  return perform(async () => {
    const parsed = recoverySchema.parse(input)
    await assertCommerceRateLimit('recover_ip', 5, 3600)
    await assertCommerceRateLimit('recover_address', 5, 3600, parsed.email.trim().toLowerCase())
    await recoverOrder(createCommerceServices(), parsed.email, parsed.reference, parsed.locale)
    return { accepted: true as const }
  })
}
export async function lookupPickupCode(input: {
  code: string
}): Promise<ActionResult<PickupLookupResult>> {
  return perform(async () => {
    const principal = await staff()
    const parsed = lookupSchema.parse(input)
    await assertCommerceRateLimit('pickup_lookup', 60, 600, principal.userId)
    return findPickup(createCommerceServices(), parsed.code, principal)
  })
}
export async function confirmPickupDelivery(input: {
  code: string
  operationId: string
}): Promise<ActionResult<DeliveryResult>> {
  return perform(async () => {
    const principal = await staff()
    const parsed = deliverySchema.parse(input)
    await assertCommerceRateLimit('delivery', 60, 600, principal.userId)
    const services = createCommerceServices()
    const order = await services.repository.findOrderByPickupHash(
      services.security.hashPickup(parsed.code),
    )
    if (!order || !canManagePoint(principal, order.pickupPointKey))
      return { kind: 'not_allowed' as const }
    assertPickupAvailable(await services.directory.getPickupPoint(order.pickupPointKey))
    const result = await services.repository.deliverOrder(
      order.id,
      principal.role === 'admin' ? [order.pickupPointKey] : principal.pickupPointKeys,
      principal.userId,
      parsed.operationId,
    )
    if ((result.kind === 'delivered' || result.kind === 'already_delivered') && result.deliveredAt)
      return { kind: result.kind, deliveredAt: result.deliveredAt }
    return { kind: result.kind === 'not_ready' ? ('not_ready' as const) : ('not_allowed' as const) }
  })
}
export async function listCommerceOrders() {
  return perform(async () => {
    await staff(true)
    return createCommerceServices().repository.listOperationalOrders()
  })
}
export async function listCommerceBatches() {
  return perform(async () => {
    await staff(true)
    return createCommerceServices().repository.listBatches()
  })
}
export async function getAdminCommerceOverview(): Promise<ActionResult<AdminCommerceOverview>> {
  return perform(async () => {
    await staff(true)
    const services = createCommerceServices()
    const [stats, orders, batches] = await Promise.all([
      services.repository.operationsStats(),
      services.repository.listOperationalOrders(),
      services.repository.listBatches(),
    ])
    return { stats, orders, batches, recentLimit: 500 }
  })
}
export async function createFulfillmentBatch(input: {
  pointKey: string
  quantity: number
  source: 'local_print' | 'alternative_procurement'
}) {
  return perform(async () => {
    const principal = await staff(true)
    const parsed = z
      .object({
        pointKey: z.string().min(1).max(160),
        quantity: z.number().int().positive().max(100000),
        source: z.enum(['local_print', 'alternative_procurement']),
      })
      .strict()
      .parse(input)
    const services = createCommerceServices()
    assertPickupAvailable(await services.directory.getPickupPoint(parsed.pointKey))
    return services.repository.createBatch({ ...parsed, actorId: principal.userId })
  })
}
export async function allocateOrderToBatch(input: { orderId: string; batchId: string }) {
  return perform(async () => {
    const principal = await staff(true)
    const parsed = z.object({ orderId: z.uuid(), batchId: z.uuid() }).strict().parse(input)
    await createCommerceServices().repository.allocateOrder(
      parsed.orderId,
      parsed.batchId,
      principal.userId,
    )
    return { allocated: true }
  })
}
export async function confirmBatchReceived(input: { batchId: string }) {
  return perform(async () => {
    const principal = await staff(true)
    const parsed = z.object({ batchId: z.uuid() }).strict().parse(input)
    const services = createCommerceServices()
    const orders = await services.repository.receiveBatch(parsed.batchId, principal.userId)
    return {
      received: true,
      eligibleOrders: orders.filter(
        (order) =>
          order.paymentStatus === 'paid' &&
          !['delivered', 'cancelled', 'on_hold'].includes(order.fulfillmentStatus),
      ).length,
    }
  })
}
export async function markOrderReady(input: { orderId: string; batchId: string }) {
  return perform(async () => {
    const principal = await staff(true)
    const parsed = z.object({ orderId: z.uuid(), batchId: z.uuid() }).strict().parse(input)
    const services = createCommerceServices()
    const order = await services.repository.findOrderById(parsed.orderId)
    if (
      !order ||
      order.paymentStatus !== 'paid' ||
      ['delivered', 'cancelled', 'on_hold'].includes(order.fulfillmentStatus)
    )
      throw new CommerceError('invalid_input')
    assertPickupAvailable(await services.directory.getPickupPoint(order.pickupPointKey))
    const code = services.security.pickupCode(order.id, order.pickupCodeVersion)
    const token = services.security.newToken()
    await services.repository.markReady(
      order.id,
      parsed.batchId,
      services.security.hashPickup(code),
      principal.userId,
      {
        point: order.pickupPoint,
        pickupCode: code,
        accessHash: services.security.hashAccess(token),
        accessExpiresAt: new Date(Date.now() + 90 * 86400000).toISOString(),
        accessUrl: `${services.siteUrl}/${order.locale}/pedido/${token}`,
      },
    )
    return { ready: true }
  })
}
export async function changeOrderPickupPoint(input: { orderId: string; pointKey: string }) {
  return perform(async () => {
    const principal = await staff(true)
    const parsed = z
      .object({ orderId: z.uuid(), pointKey: z.string().min(1).max(160) })
      .strict()
      .parse(input)
    const services = createCommerceServices()
    const point = await services.directory.getPickupPoint(parsed.pointKey)
    assertPickupAvailable(point)
    await services.repository.changePickupPoint(parsed.orderId, point, principal.userId)
    return { changed: true }
  })
}
export async function retryFailedCommerceJobs(): Promise<
  ActionResult<{ stripeEventsReopened: number; notificationsReopened: number }>
> {
  return perform(async () => {
    await staff(true)
    return createCommerceServices().repository.reopenFailedJobs()
  })
}
export async function runCommerceMaintenance() {
  return perform(async () => {
    await staff(true)
    return processCommerceJobs(createCommerceServices())
  })
}

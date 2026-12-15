import 'server-only'
import { createServiceRoleSupabaseClient } from '@/shared/infrastructure/supabase/client'
import type { StoreRepository, StoreSecurity } from '../application/ports'
import type {
  AmazonDestination,
  StoreErrorCode,
  StoreInboxEvent,
  StoreNotification,
  StoreOperations,
  StoreOrder,
  StorePolicy,
  StoreProduct,
} from '../domain/types'
import { StoreError } from '../domain/errors'

const knownCodes: StoreErrorCode[] = [
  'invalid_input',
  'unavailable',
  'out_of_stock',
  'quote_changed',
  'quote_expired',
  'terms_changed',
  'unauthorized',
  'rate_limited',
  'market_unavailable',
]
function fail(message?: string): never {
  const code = knownCodes.find((value) => message?.includes('store_' + value))
  throw new StoreError(code ?? 'unavailable')
}

/** All state-changing order/inventory transitions run in service-only SQL transactions. */
export function createStoreRepository(deps: {
  security: StoreSecurity
  siteUrl: string
}): StoreRepository {
  const db = createServiceRoleSupabaseClient()
  async function rpc<T>(name: string, args: Record<string, unknown> = {}): Promise<T> {
    const { data, error } = await db.rpc(name, args)
    if (error) fail(error.message)
    return data as T
  }
  async function getPolicy(): Promise<StorePolicy> {
    const { data, error } = await db.from('store_settings').select('policy').eq('id', true).single()
    if (error || !data) fail()
    return data.policy as StorePolicy
  }
  async function listProducts(): Promise<StoreProduct[]> {
    const { data, error } = await db
      .from('store_products')
      .select('data,on_hand,held,allocated')
      .order('sku')
    if (error) fail()
    return (data ?? []).map((row) => ({
      ...(row.data as StoreProduct),
      availableQuantity: Number(row.on_hand) - Number(row.held) - Number(row.allocated),
    }))
  }
  async function findOrder(id: string): Promise<StoreOrder | null> {
    return rpc('store_order_payload', { p_id: id })
  }
  async function listAmazonDestinations(): Promise<AmazonDestination[]> {
    const { data, error } = await db.from('store_amazon_destinations').select('data').order('id')
    if (error) fail()
    return (data ?? []).map((row) => row.data as AmazonDestination)
  }
  return {
    getPolicy,
    listProducts,
    createQuote: (input, quote) => rpc('store_create_quote', { p_input: input, p_quote: quote }),
    prepareCheckout: (input, access, livemode, expiresAtEpoch, fingerprint) =>
      rpc('store_prepare_checkout', {
        p_input: input,
        p_access: access,
        p_livemode: livemode,
        p_expires_at: expiresAtEpoch,
        p_fingerprint: fingerprint,
      }),
    attachCheckout: (attemptId, sessionId, url) =>
      rpc('store_attach_checkout', {
        p_attempt_id: attemptId,
        p_session_id: sessionId,
        p_url: url,
      }),
    findOrder,
    async findOrderByAccessHash(hash) {
      const { data, error } = await db
        .from('store_access_tokens')
        .select('order_id')
        .eq('hash', hash)
        .is('revoked_at', null)
        .gt('expires_at', new Date().toISOString())
        .maybeSingle()
      if (error) fail()
      return data ? findOrder(data.order_id as string) : null
    },
    recoverAccess: (email, reference, access) =>
      rpc('store_recover_access', { p_email: email, p_reference: reference, p_access: access }),
    async pendingAttempts(limit) {
      const { data, error } = await db
        .from('store_payment_attempts')
        .select('id,order_id')
        .in('status', ['creation_pending', 'open', 'pending'])
        .lte('next_attempt_at', new Date().toISOString())
        .order('next_attempt_at')
        .limit(Math.min(Math.max(limit, 1), 50))
      if (error) fail()
      const prepared = await Promise.all(
        (data ?? []).map(async (row) => ({
          order: await findOrder(row.order_id as string),
          attempt: await rpc<import('../domain/types').StoreAttempt>('store_attempt_payload', {
            p_id: row.id,
          }),
        })),
      )
      return prepared.flatMap((value) =>
        value.order ? [{ order: value.order, attempt: value.attempt }] : [],
      )
    },
    finishAttemptCheck: (attemptId, error) =>
      rpc('store_finish_attempt_check', { p_attempt_id: attemptId, p_failed: !!error }),
    applyPayment: (payment, eventId, access) =>
      rpc('store_apply_payment', {
        p_payment: payment,
        p_event_id: eventId,
        p_access: access ?? {},
      }),
    async receiveEvent(event: StoreInboxEvent) {
      const { data, error } = await db
        .from('store_stripe_events')
        .upsert({ id: event.id, event }, { onConflict: 'id', ignoreDuplicates: true })
        .select('id')
      if (error) fail()
      return !!data?.length
    },
    claimEvents: (limit) => rpc('store_claim_events', { p_limit: limit }),
    async finishEvent(id, error) {
      const { error: failure } = await db
        .from('store_stripe_events')
        .update({
          status: error ? 'failed' : 'applied',
          last_error: error ? 'processing_failed' : null,
          next_attempt_at: new Date(Date.now() + 300_000).toISOString(),
          applied_at: error ? null : new Date().toISOString(),
        })
        .eq('id', id)
        .eq('status', 'processing')
      if (failure) fail()
    },
    claimNotifications: (limit) => rpc('store_claim_notifications', { p_limit: limit }),
    notificationCurrent: (message: StoreNotification) =>
      rpc('store_notification_current', { p_id: message.id }),
    async cancelNotification(id) {
      const { error } = await db
        .from('store_notification_outbox')
        .update({ status: 'cancelled', payload: {}, last_error: 'superseded' })
        .eq('id', id)
        .in('status', ['pending', 'processing', 'failed'])
      if (error) fail()
    },
    async finishNotification(id, error) {
      const { error: failure } = await db
        .from('store_notification_outbox')
        .update(
          error
            ? {
                status: 'failed',
                last_error: 'sending_failed',
                next_attempt_at: new Date(Date.now() + 600_000).toISOString(),
              }
            : { status: 'sent', sent_at: new Date().toISOString(), last_error: null, payload: {} },
        )
        .eq('id', id)
        .eq('status', 'processing')
      if (failure) fail()
    },
    operations: () => rpc<StoreOperations>('store_operations_overview'),
    saveProduct: (product, actorId) =>
      rpc('store_save_product', { p_product: product, p_actor: actorId }),
    savePolicy: (policy, actorId) =>
      rpc('store_save_policy', { p_policy: policy, p_actor: actorId }),
    listAmazonDestinations,
    saveAmazonDestination: (destination, actorId) =>
      rpc('store_save_amazon_destination', { p_destination: destination, p_actor: actorId }),
    adjustInventory: (sku, delta, reason, operationId, actorId) =>
      rpc('store_adjust_inventory', {
        p_sku: sku,
        p_delta: delta,
        p_reason: reason,
        p_operation_id: operationId,
        p_actor: actorId,
      }),
    prepareShipment: (shipmentId, operationId, actorId) =>
      rpc('store_prepare_shipment', {
        p_shipment_id: shipmentId,
        p_operation_id: operationId,
        p_actor: actorId,
      }),
    dispatchShipment: (input) => rpc('store_dispatch_shipment', { p_input: input }),
    deliverShipment: (shipmentId, operationId, actorId) =>
      rpc('store_deliver_shipment', {
        p_shipment_id: shipmentId,
        p_operation_id: operationId,
        p_actor: actorId,
      }),
    registerAudience: (input, reference) =>
      rpc('store_register_audience', { p_input: input, p_reference: reference }),
    confirmNewsletter: (hash) => rpc('store_confirm_newsletter', { p_hash: hash }),
    unsubscribeNewsletter: (hash) => rpc('store_unsubscribe_newsletter', { p_hash: hash }),
    async queueNewsletter(input) {
      // Pagination avoids a silent subscriber cap. Batches recheck opt-in under SQL locks.
      let queued = 0
      const canonical = { ...input, siteUrl: deps.siteUrl }
      const initial = await rpc<{ queued: number }>('store_queue_newsletter', {
        p_input: canonical,
        p_recipients: [],
      })
      queued = initial.queued
      let cursor: string | null = null
      for (;;) {
        let query = db
          .from('store_subscriptions')
          .select('id,email')
          .eq('state', 'confirmed')
          .eq('locale', input.locale)
          .order('id')
          .limit(500)
        if (cursor) query = query.gt('id', cursor)
        const { data, error } = await query
        if (error) fail()
        const rows = data ?? []
        if (!rows.length) break
        for (let offset = 0; offset < rows.length; offset += 100) {
          const recipients = rows.slice(offset, offset + 100).map((row) => {
            const token = deps.security.newsletterToken(row.email as string, 'unsubscribe')
            return {
              subscriptionId: row.id,
              unsubscribeTokenHash: deps.security.hashAccess(token),
              unsubscribeUrl: `${deps.siteUrl}/${input.locale}/loja/newsletter/cancelar?token=${token}`,
            }
          })
          queued = (
            await rpc<{ queued: number }>('store_queue_newsletter', {
              p_input: canonical,
              p_recipients: recipients,
            })
          ).queued
        }
        cursor = rows.at(-1)?.id as string
        if (rows.length < 500) break
      }
      return { queued }
    },
  }
}

export const createSupabaseStoreRepository = createStoreRepository

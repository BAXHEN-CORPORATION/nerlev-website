import 'server-only'
import { createServiceRoleSupabaseClient } from '@/shared/infrastructure/supabase/client'
import type { CommerceRepository, OrderDraft } from '../application/ports'
import type {
  NormalizedPayment,
  PaymentAttempt,
  StoredOrder,
  StripeInboxEvent,
} from '../domain/types'
import { CommerceError } from '../domain/rules'

function databaseError(message?: string): never {
  const known = [
    'invalid_input',
    'market_unavailable',
    'offer_closed',
    'terms_changed',
    'payment_pending',
  ] as const
  for (const code of known) if (message?.includes('commerce_' + code)) throw new CommerceError(code)
  throw new CommerceError('unavailable')
}
export function createSupabaseCommerceRepository(): CommerceRepository {
  const db = createServiceRoleSupabaseClient()
  async function rpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
    const { data, error } = await db.rpc(name, args)
    if (error) databaseError(error.message)
    return data as T
  }
  async function orderById(id: string): Promise<StoredOrder | null> {
    return rpc<StoredOrder | null>('commerce_order_payload', { p_id: id })
  }
  async function findSingleOrder(column: string, value: string): Promise<StoredOrder | null> {
    const { data, error } = await db.from('orders').select('id').eq(column, value).maybeSingle()
    if (error) databaseError()
    return data ? orderById(data.id as string) : null
  }
  return {
    registerInterest: (input, reference) =>
      rpc('register_launch_interest', { p_input: input, p_reference: reference }),
    createOrder: (draft: OrderDraft) => rpc('create_preorder', { p_draft: draft }),
    findOrderById: orderById,
    async findOrderByAccessHash(hash) {
      const { data, error } = await db
        .from('order_access_tokens')
        .select('order_id')
        .eq('token_hash', hash)
        .is('revoked_at', null)
        .gt('expires_at', new Date().toISOString())
        .maybeSingle()
      if (error) databaseError()
      return data ? orderById(data.order_id as string) : null
    },
    async findOrdersForRecovery(email, reference) {
      const { data, error } = await db
        .from('orders')
        .select('id')
        .eq('email', email)
        .eq('reference', reference)
        .limit(1)
      if (error) databaseError()
      const orders = await Promise.all((data ?? []).map((row) => orderById(row.id as string)))
      return orders.filter((order): order is StoredOrder => order !== null)
    },
    issueAccess: (orderId, hash, expiresAt, payload) =>
      rpc('issue_order_access', {
        p_order_id: orderId,
        p_hash: hash,
        p_expires_at: expiresAt,
        p_payload: payload,
      }),
    beginAttempt: (orderId, operationId, livemode, expiresAtEpoch) =>
      rpc('begin_checkout_attempt_with_expiry', {
        p_order_id: orderId,
        p_operation_id: operationId,
        p_livemode: livemode,
        p_expires_at: expiresAtEpoch,
      }),
    attachCheckout: (attemptId, sessionId, url) =>
      rpc('attach_checkout', { p_attempt_id: attemptId, p_session_id: sessionId, p_url: url }),
    async findAttemptBySession(sessionId) {
      const { data, error } = await db
        .from('payment_attempts')
        .select('id')
        .eq('checkout_session_id', sessionId)
        .maybeSingle()
      if (error) databaseError()
      return data ? rpc<PaymentAttempt>('commerce_attempt_payload', { p_id: data.id }) : null
    },
    applyPayment: (payment: NormalizedPayment, eventId, access) =>
      rpc('apply_stripe_payment', {
        p_payment: payment,
        p_event_id: eventId,
        p_access: access ?? {},
      }),
    async receiveStripeEvent(event: StripeInboxEvent) {
      const { data, error } = await db
        .from('stripe_events')
        .upsert(
          {
            id: event.id,
            event_type: event.type,
            stripe_account: event.account,
            livemode: event.livemode,
            object_id: event.objectId,
            object_kind: event.objectKind,
            metadata: event.metadata,
            payload: event.raw,
          },
          { onConflict: 'id', ignoreDuplicates: true },
        )
        .select('id')
      if (error) databaseError()
      return !!data?.length
    },
    pendingStripeEvents: (limit) => rpc('claim_stripe_events', { p_limit: limit }),
    async finishStripeEvent(id, error) {
      const { error: dbError } = await db
        .from('stripe_events')
        .update({
          status: error ? 'failed' : 'applied',
          last_error: error ? 'processing_failed' : null,
          next_attempt_at: new Date(Date.now() + 300000).toISOString(),
          applied_at: error ? null : new Date().toISOString(),
        })
        .eq('id', id)
      if (dbError) databaseError()
    },
    findOrderByPickupHash: (hash) => findSingleOrder('pickup_code_hash', hash),
    deliverOrder: (orderId, pointKeys, staffId, operationId) =>
      rpc('deliver_order', {
        p_order_id: orderId,
        p_point_keys: [...pointKeys],
        p_actor_id: staffId,
        p_operation_id: operationId,
      }),
    async listOperationalOrders() {
      const { data, error } = await db
        .from('orders')
        .select('id')
        .order('created_at', { ascending: false })
        .limit(500)
      if (error) databaseError()
      const rows = await Promise.all((data ?? []).map((row) => orderById(row.id as string)))
      return rows.filter((row): row is StoredOrder => row !== null)
    },
    async createBatch(input) {
      const { data, error } = await db
        .from('fulfillment_batches')
        .insert({
          point_key: input.pointKey,
          quantity: input.quantity,
          source: input.source,
          created_by: input.actorId,
        })
        .select('id')
        .single()
      if (error || !data) databaseError()
      return { id: data.id as string }
    },
    listBatches: () => rpc('commerce_batches_overview', {}),
    operationsStats: () => rpc('commerce_operations_stats', {}),
    allocateOrder: (orderId, batchId, actorId) =>
      rpc('allocate_order_to_batch', {
        p_order_id: orderId,
        p_batch_id: batchId,
        p_actor_id: actorId,
      }),
    receiveBatch: (batchId, actorId) =>
      rpc('receive_fulfillment_batch', { p_batch_id: batchId, p_actor_id: actorId }),
    markReady: (orderId, batchId, codeHash, actorId, payload) =>
      rpc('mark_order_ready', {
        p_order_id: orderId,
        p_batch_id: batchId,
        p_code_hash: codeHash,
        p_actor_id: actorId,
        p_payload: payload,
      }),
    changePickupPoint: (orderId, point, actorId) =>
      rpc('change_order_pickup', { p_order_id: orderId, p_point: point, p_actor_id: actorId }),
    claimNotifications: (limit) => rpc('claim_commerce_notifications', { p_limit: limit }),
    async finishNotification(id, error) {
      const { error: dbError } = await db
        .from('notification_outbox')
        .update(
          error
            ? {
                status: 'failed',
                last_error: 'sending_failed',
                next_attempt_at: new Date(Date.now() + 600000).toISOString(),
              }
            : { status: 'sent', sent_at: new Date().toISOString(), last_error: null, payload: {} },
        )
        .eq('id', id)
      if (dbError) databaseError()
    },
    async cancelNotification(id) {
      const { error } = await db
        .from('notification_outbox')
        .update({
          status: 'cancelled',
          last_error: 'superseded',
          payload: {},
        })
        .eq('id', id)
        .in('status', ['pending', 'processing', 'failed'])
      if (error) databaseError()
    },
    reopenFailedJobs: () => rpc('reopen_failed_commerce_jobs', {}),
    async pendingAttempts(limit) {
      const { data, error } = await db
        .from('payment_attempts')
        .select('id')
        .in('status', ['open', 'pending'])
        .not('checkout_session_id', 'is', null)
        .order('updated_at')
        .limit(Math.min(limit, 50))
      if (error) databaseError()
      return Promise.all(
        (data ?? []).map((row) =>
          rpc<PaymentAttempt>('commerce_attempt_payload', { p_id: row.id }),
        ),
      )
    },
  }
}

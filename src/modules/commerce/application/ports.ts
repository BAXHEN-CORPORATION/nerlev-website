import type {
  CommerceOperationsStats,
  CreateCheckoutInput,
  FulfillmentBatchView,
  RegisteredInterestInput,
  NormalizedPayment,
  OutboxMessage,
  PaymentAttempt,
  PublicCampaign,
  PublicPickupPoint,
  SalesOffer,
  StaffPrincipal,
  StoredOrder,
  StripeInboxEvent,
} from '../domain/types'

export interface LaunchDirectory {
  getOffer(id?: string): Promise<SalesOffer | null>
  listActivePickupPoints(): Promise<PublicPickupPoint[]>
  getPickupPoint(key: string): Promise<PublicPickupPoint | null>
  getCampaign(slugOrKey: string): Promise<PublicCampaign | null>
}
export interface OrderDraft {
  input: CreateCheckoutInput
  offer: SalesOffer
  point: PublicPickupPoint
  accessHash: string
  accessExpiresAt: string
}
export interface CommerceRepository {
  registerInterest(
    input: RegisteredInterestInput,
    receiptReference: string,
  ): Promise<{ reference: string }>
  createOrder(draft: OrderDraft): Promise<StoredOrder>
  findOrderById(id: string): Promise<StoredOrder | null>
  findOrderByAccessHash(hash: string): Promise<StoredOrder | null>
  findOrdersForRecovery(email: string, reference: string): Promise<StoredOrder[]>
  issueAccess(
    orderId: string,
    tokenHash: string,
    expiresAt: string,
    notificationPayload: Record<string, unknown>,
  ): Promise<void>
  beginAttempt(
    orderId: string,
    operationId: string,
    livemode: boolean,
    expiresAtEpoch: number,
  ): Promise<PaymentAttempt>
  attachCheckout(attemptId: string, sessionId: string, url: string): Promise<void>
  findAttemptBySession(sessionId: string): Promise<PaymentAttempt | null>
  applyPayment(
    payment: NormalizedPayment,
    eventId: string | null,
    access?: { hash: string; expiresAt: string; token: string; siteUrl: string },
  ): Promise<void>
  receiveStripeEvent(event: StripeInboxEvent): Promise<boolean>
  pendingStripeEvents(limit: number): Promise<StripeInboxEvent[]>
  finishStripeEvent(id: string, error?: string): Promise<void>
  findOrderByPickupHash(hash: string): Promise<StoredOrder | null>
  deliverOrder(
    orderId: string,
    pointKeys: readonly string[],
    staffId: string,
    operationId: string,
  ): Promise<{
    kind: 'delivered' | 'already_delivered' | 'not_ready' | 'not_allowed'
    deliveredAt: string | null
  }>
  listOperationalOrders(): Promise<StoredOrder[]>
  listBatches(): Promise<FulfillmentBatchView[]>
  operationsStats(): Promise<CommerceOperationsStats>
  createBatch(input: {
    pointKey: string
    quantity: number
    source: 'local_print' | 'alternative_procurement'
    actorId: string
  }): Promise<{ id: string }>
  allocateOrder(orderId: string, batchId: string, actorId: string): Promise<void>
  receiveBatch(batchId: string, actorId: string): Promise<StoredOrder[]>
  markReady(
    orderId: string,
    batchId: string,
    codeHash: string,
    actorId: string,
    notificationPayload: Record<string, unknown>,
  ): Promise<void>
  changePickupPoint(orderId: string, point: PublicPickupPoint, actorId: string): Promise<void>
  claimNotifications(limit: number): Promise<OutboxMessage[]>
  finishNotification(id: string, error?: string): Promise<void>
  cancelNotification(id: string): Promise<void>
  reopenFailedJobs(): Promise<{ stripeEventsReopened: number; notificationsReopened: number }>
  pendingAttempts(limit: number): Promise<PaymentAttempt[]>
}
export interface PaymentGateway {
  readonly livemode: boolean
  createCheckout(
    order: StoredOrder,
    attempt: PaymentAttempt,
    returnUrl: string,
    cancelUrl: string,
    expiresAtEpoch: number,
  ): Promise<{ id: string; url: string }>
  getCheckout(sessionId: string): Promise<NormalizedPayment>
  verifyEvent(rawBody: string, signature: string): StripeInboxEvent
  resolveEvent(event: StripeInboxEvent): Promise<NormalizedPayment | null>
}
export interface CommerceSecurity {
  newToken(): string
  hashAccess(token: string): string
  pickupCode(orderId: string, version: number): string
  hashPickup(code: string): string
}
export interface CommerceServices {
  directory: LaunchDirectory
  repository: CommerceRepository
  gateway: PaymentGateway | null
  security: CommerceSecurity
  siteUrl: string
  paymentsEnabled: boolean
  livePaymentsEnabled: boolean
  now(): Date
}
export interface StaffIdentityProvider {
  resolveStaffPrincipal(): Promise<StaffPrincipal | null>
}

import type {
  AmazonDestination,
  AudienceRegistration,
  PreparedStoreCheckout,
  StoreAttempt,
  StoreCheckoutInput,
  StoreInboxEvent,
  StoreNotification,
  StoreOperations,
  StoreOrder,
  StorePayment,
  StorePolicy,
  StoreProduct,
  StoreQuote,
  StoreQuoteInput,
} from '../domain/types'

export interface StoreAccess {
  hash: string
  token: string
  expiresAt: string
  siteUrl: string
}
export interface StoreRepository {
  getPolicy(): Promise<StorePolicy>
  listProducts(): Promise<StoreProduct[]>
  createQuote(input: StoreQuoteInput, quote: StoreQuote): Promise<StoreQuote>
  prepareCheckout(
    input: StoreCheckoutInput,
    access: StoreAccess,
    livemode: boolean,
    expiresAtEpoch: number,
    fingerprint: string,
  ): Promise<PreparedStoreCheckout>
  attachCheckout(attemptId: string, sessionId: string, url: string): Promise<void>
  findOrder(id: string): Promise<StoreOrder | null>
  findOrderByAccessHash(hash: string): Promise<StoreOrder | null>
  recoverAccess(email: string, reference: string, access: StoreAccess): Promise<void>
  pendingAttempts(limit: number): Promise<PreparedStoreCheckout[]>
  finishAttemptCheck(attemptId: string, error?: string): Promise<void>
  applyPayment(payment: StorePayment, eventId: string | null, access?: StoreAccess): Promise<void>
  receiveEvent(event: StoreInboxEvent): Promise<boolean>
  claimEvents(limit: number): Promise<StoreInboxEvent[]>
  finishEvent(id: string, error?: string): Promise<void>
  claimNotifications(limit: number): Promise<StoreNotification[]>
  notificationCurrent(message: StoreNotification): Promise<boolean>
  cancelNotification(id: string): Promise<void>
  finishNotification(id: string, error?: string): Promise<void>
  operations(): Promise<StoreOperations>
  saveProduct(product: StoreProduct, actorId: string): Promise<void>
  savePolicy(policy: StorePolicy, actorId: string): Promise<void>
  listAmazonDestinations(): Promise<AmazonDestination[]>
  saveAmazonDestination(destination: AmazonDestination, actorId: string): Promise<void>
  adjustInventory(
    sku: string,
    delta: number,
    reason: string,
    operationId: string,
    actorId: string,
  ): Promise<void>
  prepareShipment(shipmentId: string, operationId: string, actorId: string): Promise<void>
  dispatchShipment(input: {
    shipmentId: string
    trackingCode: string | null
    trackingUrl: string | null
    actualPostageMinor: number
    actualPackagingMinor: number
    operationId: string
    actorId: string
  }): Promise<void>
  deliverShipment(shipmentId: string, operationId: string, actorId: string): Promise<void>
  registerAudience(input: AudienceRegistration, reference: string): Promise<{ reference: string }>
  confirmNewsletter(hash: string): Promise<boolean>
  unsubscribeNewsletter(hash: string): Promise<void>
  queueNewsletter(input: {
    subject: string
    message: string
    locale: string
    operationId: string
    actorId: string
  }): Promise<{ queued: number }>
}
export interface StoreGateway {
  readonly livemode: boolean
  createCheckout(
    order: StoreOrder,
    attempt: StoreAttempt,
    returnUrl: string,
    cancelUrl: string,
  ): Promise<{ id: string; url: string }>
  getCheckout(sessionId: string): Promise<StorePayment>
  verifyEvent(raw: string, signature: string): StoreInboxEvent
  resolveEvent(event: StoreInboxEvent): Promise<StorePayment | null>
}
export interface StoreSecurity {
  newToken(): string
  hashAccess(token: string): string
  fingerprint(value: unknown): string
  orderToken(operationId: string): string
  newsletterToken(source: string, purpose: 'confirm' | 'unsubscribe'): string
}
export interface StoreServices {
  repository: StoreRepository
  gateway: StoreGateway | null
  security: StoreSecurity
  siteUrl: string
  paymentsEnabled: boolean
  livePaymentsEnabled: boolean
  now(): Date
}

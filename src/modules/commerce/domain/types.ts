export type CommerceLocale = 'pt' | 'en' | 'es' | 'fr'
export type CountryCode = string
export type PaymentStatus =
  'unpaid' | 'pending' | 'paid' | 'refund_pending' | 'partially_refunded' | 'refunded' | 'exception'
export type FulfillmentStatus =
  | 'awaiting_payment'
  | 'awaiting_supply'
  | 'preparing'
  | 'in_transit'
  | 'ready'
  | 'delivered'
  | 'on_hold'
  | 'cancelled'

export interface PublicPickupPoint {
  key: string
  churchKey: string
  name: string
  city: string
  country: 'PT'
  address: { line1: string; line2?: string; postalCode: string | null; city: string; country: 'PT' }
  instructions: string
  appointmentMode: 'after_ready_notice'
  contact: { email: string; whatsappUrl: string }
  status: 'active' | 'suspended'
}

export interface SalesOffer {
  id: string
  revision: number
  bookCode: 'S01'
  bookTitle: string
  editionLanguage: 'pt'
  unitAmountMinor: number
  currency: 'EUR'
  marketCountry: 'PT'
  closesOn: string
  closingAt: string | null
  opensAt?: string | null
  termsVersion: string | null
  privacyVersion: string | null
  status: 'draft' | 'active' | 'closed'
  legalReady: boolean
  paymentEnabled: boolean
}

export interface PublicCampaign {
  key: string
  slug: string
  churchName: string
  suggestedPickupPointKey: string | null
  status: 'active' | 'closed' | 'suspended'
}

export type LaunchContext =
  | { kind: 'country_required'; locale: CommerceLocale; country: null }
  | {
      kind: 'portugal'
      locale: CommerceLocale
      country: 'PT'
      offer: SalesOffer
      points: PublicPickupPoint[]
      campaign: PublicCampaign | null
      checkoutAvailable: boolean
    }
  | {
      kind: 'international'
      locale: CommerceLocale
      country: CountryCode
      campaignOrigin: string | null
      purchase: { url: string; editionLanguage: string; editionTitle: string } | null
    }

interface InterestCommon {
  locale: CommerceLocale
  email: string
  marketingConsent: boolean
  operationId: string
  website?: string
}
export type InterestInput = InterestCommon &
  (
    | {
        kind: 'portugal_interest'
        country: 'PT'
        name?: string
        quantity: number
        preferredPickupPointKey?: string
        requestedChurch?: string
        campaignKey?: string
      }
    | { kind: 'country_news'; country: CountryCode }
  )

/** Server-owned evidence stored in interest_receipts.submission; marketingConsent remains the validated boolean. */
export interface InterestConsentSnapshot {
  textVersion: string
  locale: CommerceLocale
  purpose: InterestInput['kind']
  notice: string
  submitLabel: string
  marketing: { label: string; hint: string }
}
export type RegisteredInterestInput = InterestInput & {
  privacyVersion: string
  consent: InterestConsentSnapshot
}

export interface CreateCheckoutInput {
  offerId: string
  quantity: number
  pickupPointKey: string
  collectorName: string
  email: string
  locale: CommerceLocale
  country: 'PT'
  acceptedTermsVersion: string
  marketingConsent: boolean
  campaignKey?: string
  interestAccessToken?: string
  operationId: string
  website?: string
}

export type CommerceErrorCode =
  | 'invalid_input'
  | 'market_unavailable'
  | 'offer_closed'
  | 'pickup_unavailable'
  | 'terms_changed'
  | 'payment_pending'
  | 'unauthorized'
  | 'unavailable'
  | 'rate_limited'
export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: CommerceErrorCode; fieldErrors?: Record<string, string> }

export interface StaffPrincipal {
  userId: string
  role: 'admin' | 'pickup_operator'
  pickupPointKeys: readonly string[]
}
export interface OrderView {
  reference: string
  collectorName: string
  bookTitle: string
  editionLanguage: string
  quantity: number
  unitAmountMinor: number
  totalAmountMinor: number
  currency: 'EUR'
  paymentStatus: PaymentStatus
  fulfillmentStatus: FulfillmentStatus
  pickupPoint: PublicPickupPoint
  pickupCode: string | null
  deliveredAt: string | null
  createdAt: string
  trackingPath: string | null
}
export interface PickupOrderView {
  reference: string
  collectorName: string
  bookTitle: string
  quantity: number
  pickupPointName: string
}
export type PickupLookupResult =
  | { kind: 'found'; order: PickupOrderView }
  | {
      kind: 'not_found' | 'other_point' | 'unpaid' | 'not_ready' | 'cancelled' | 'already_delivered'
    }
export type DeliveryResult =
  | { kind: 'delivered' | 'already_delivered'; deliveredAt: string }
  | { kind: 'not_allowed' | 'not_ready' | 'unavailable' }

export interface StoredOrder {
  id: string
  reference: string
  email: string
  locale: CommerceLocale
  collectorName: string
  offerId: string
  offerRevision: number
  bookCode: 'S01'
  bookTitle: string
  editionLanguage: 'pt'
  quantity: number
  unitAmountMinor: number
  totalAmountMinor: number
  currency: 'EUR'
  pickupPointKey: string
  pickupPoint: PublicPickupPoint
  campaignKey: string | null
  termsVersion: string
  paymentStatus: PaymentStatus
  fulfillmentStatus: FulfillmentStatus
  pickupCodeVersion: number
  deliveredAt: string | null
  createdAt: string
}
export interface PaymentAttempt {
  id: string
  orderId: string
  operationId: string
  checkoutSessionId: string | null
  expiresAtEpoch: number | null
  checkoutUrl: string | null
  status: 'created' | 'open' | 'pending' | 'paid' | 'failed' | 'expired'
  amountMinor: number
  currency: 'EUR'
  livemode: boolean
}
export interface NormalizedPayment {
  sessionId: string
  paymentIntentId: string | null
  orderId: string
  attemptId: string
  product: string
  amountMinor: number
  currency: string
  livemode: boolean
  state: 'paid' | 'pending' | 'failed' | 'expired' | 'exception'
  refundedMinor?: number
  refundPending?: boolean
  /** True only after current Stripe disputes were all confirmed won or warning_closed. */
  disputeResolved?: boolean
}
export interface StripeInboxEvent {
  id: string
  type: string
  account: string
  livemode: boolean
  objectId: string
  objectKind: 'checkout' | 'refund' | 'payment_intent' | 'charge' | 'dispute' | 'other'
  metadata: Record<string, string>
  raw: Record<string, unknown>
}
export interface OutboxMessage {
  id: string
  kind: 'interest' | 'order_confirmed' | 'order_ready' | 'order_access' | 'point_changed'
  email: string
  locale: CommerceLocale
  payload: Record<string, unknown>
  attempts: number
}
export interface FulfillmentBatchView {
  id: string
  pointKey: string
  quantity: number
  source: 'local_print' | 'alternative_procurement'
  status: 'preparing' | 'in_transit' | 'received' | 'cancelled'
  allocatedQuantity: number
  orderIds: string[]
  receivedAt: string | null
  createdAt: string
}
export interface CommerceOperationsStats {
  totalOrders: number
  paidOrders: number
  pendingOrders: number
  readyOrders: number
  deliveredOrders: number
  paidCopies: number
  confirmedGrossMinor: number
  refundedAmountMinor: number
  openStripeEvents: number
  failedNotifications: number
  exhaustedStripeEvents: number
  exhaustedNotifications: number
}
export interface AdminCommerceOverview {
  stats: CommerceOperationsStats
  orders: StoredOrder[]
  batches: FulfillmentBatchView[]
  recentLimit: number
}

export type StoreLocale = 'pt' | 'en' | 'es' | 'fr'
export type SaleKind = 'stock' | 'preorder'
export type StoreErrorCode =
  | 'invalid_input'
  | 'unavailable'
  | 'out_of_stock'
  | 'quote_changed'
  | 'quote_expired'
  | 'terms_changed'
  | 'unauthorized'
  | 'rate_limited'
  | 'market_unavailable'
export type StoreResult<T> =
  { ok: true; data: T } | { ok: false; code: StoreErrorCode; fieldErrors?: Record<string, string> }

/** An edition is independent of the language used to browse the site. */
export interface StoreProduct {
  sku: string
  bookCode: string
  slug: string
  title: string
  subtitle: string
  editionLanguage: StoreLocale
  coverSrc: string
  unitAmountMinor: number
  currency: 'EUR'
  saleKind: SaleKind
  status: 'draft' | 'active' | 'paused'
  listed: boolean
  /** False for published Amazon editions that are not supplied by the Portugal store. */
  domesticEnabled?: boolean
  revision: number
  weightGrams: number | null
  inventoryConfirmed: boolean
  availableQuantity: number
  dispatchBusinessDays: number
  preorderReleaseAt: string | null
  preorderGroup: string | null
}

export interface DeliveryAddress {
  recipientName: string
  line1: string
  line2?: string
  postalCode: string
  city: string
  country: 'PT'
  phone?: string
}

export interface ShippingPolicy {
  confirmed: boolean
  tariffCode: 'ctt-editorial-livros-2026'
  tariffValidUntil: string
  packagingCostMinor: number
  packagingWeightGrams: number | null
  maxBooksPerParcel: number | null
  maxParcelWeightGrams: 2000
  marginMinor: number
  freeShippingThresholdMinor: number
  registered: boolean
  registeredSupplementMinor: number
}

export interface StorePolicy {
  revision: number
  publicationStatus: 'draft' | 'published'
  checkoutEnabled: boolean
  legalReady: boolean
  termsVersion: string | null
  privacyVersion: string | null
  acceptsAudience: boolean
  senderAddress: DeliveryAddress | null
  shipping: ShippingPolicy
}

export interface CartLineInput {
  sku: string
  quantity: number
}
export interface StoreQuoteInput {
  lines: CartLineInput[]
  country: 'PT'
  locale: StoreLocale
}
export interface QuoteLine {
  sku: string
  bookCode: string
  title: string
  editionLanguage: StoreLocale
  revision: number
  quantity: number
  unitAmountMinor: number
  saleKind: SaleKind
  weightGrams: number
  dispatchBusinessDays: number
  preorderReleaseAt: string | null
  dispatchGroup: string
}
/** Cost components are server/admin data and must not reach public projections. */
export interface ShipmentQuote {
  key: string
  dispatchGroup: string
  allocations: CartLineInput[]
  saleKind: SaleKind
  dispatchBusinessDays: number
  preorderReleaseAt: string | null
  weightGrams: number
  postageMinor: number
  packagingMinor: number
  marginMinor: number
  customerChargeMinor: number
  service: 'editorial_normal' | 'editorial_registered'
}
export interface StoreContractDocument {
  kind: 'terms' | 'privacy' | 'withdrawal'
  locale: StoreLocale
  version: string
  title: string
  text: string
  sha256: string
}
export interface StoreQuote {
  id: string
  policyRevision: number
  locale: StoreLocale
  country: 'PT'
  expiresAt: string
  booksSubtotalMinor: number
  shippingTotalMinor: number
  totalMinor: number
  currency: 'EUR'
  lines: QuoteLine[]
  shipments: ShipmentQuote[]
  termsVersion: string
  privacyVersion: string
  /** Exact public texts presented with the quote; retained in the order JSON. */
  legalDocuments?: StoreContractDocument[]
}
export interface PublicStoreQuote extends Omit<StoreQuote, 'shipments'> {
  shipments: Omit<ShipmentQuote, 'postageMinor' | 'packagingMinor' | 'marginMinor'>[]
}
export interface StoreCheckoutInput {
  quoteId: string
  name: string
  email: string
  address: DeliveryAddress
  locale: StoreLocale
  acceptedTermsVersion: string
  marketingConsent: boolean
  operationId: string
  website?: string
}
export interface StoreAttempt {
  id: string
  orderId: string
  operationId: string
  expiresAtEpoch: number
  status: 'creation_pending' | 'open' | 'pending' | 'paid' | 'failed' | 'expired'
  checkoutSessionId: string | null
  checkoutUrl: string | null
  livemode: boolean
  returnUrl?: string
  cancelUrl?: string
}
export type StorePaymentStatus =
  'unpaid' | 'pending' | 'paid' | 'refund_pending' | 'partially_refunded' | 'refunded' | 'exception'
export interface StoreShipment extends ShipmentQuote {
  id: string
  status:
    | 'awaiting_payment'
    | 'awaiting_supply'
    | 'preparing'
    | 'shipped'
    | 'delivered'
    | 'on_hold'
    | 'cancelled'
  trackingCode: string | null
  trackingUrl: string | null
  actualPostageMinor: number | null
  actualPackagingMinor: number | null
  shippedAt: string | null
  deliveredAt: string | null
}
export interface StoreOrder {
  id: string
  reference: string
  name: string
  email: string
  address: DeliveryAddress
  locale: StoreLocale
  quote: StoreQuote
  paymentStatus: StorePaymentStatus
  fulfillmentStatus:
    | 'awaiting_payment'
    | 'awaiting_supply'
    | 'preparing'
    | 'partially_shipped'
    | 'shipped'
    | 'delivered'
    | 'on_hold'
    | 'cancelled'
  livemode: boolean
  refundedMinor: number
  createdAt: string
  shipments: StoreShipment[]
}
export interface PreparedStoreCheckout {
  order: StoreOrder
  attempt: StoreAttempt
}
export interface StorePayment {
  sessionId: string
  paymentIntentId: string | null
  orderId: string
  attemptId: string
  product: string
  amountMinor: number
  currency: string
  livemode: boolean
  state: 'paid' | 'pending' | 'failed' | 'expired' | 'exception'
  refundedMinor: number
  refundPending: boolean
  disputeResolved: boolean
}
export interface StoreInboxEvent {
  id: string
  type: string
  account: string
  livemode: boolean
  objectId: string
  objectKind: 'checkout' | 'refund' | 'payment_intent' | 'charge' | 'dispute' | 'other'
  metadata: Record<string, string>
  raw: Record<string, unknown>
}
export interface StoreNotification {
  id: string
  kind:
    | 'order_confirmed'
    | 'shipment_sent'
    | 'order_access'
    | 'payment_updated'
    | 'newsletter_confirmation'
    | 'newsletter'
  email: string
  locale: StoreLocale
  orderId: string | null
  payload: Record<string, unknown>
  attempts: number
}
export interface StoreOperations {
  products: StoreProduct[]
  orders: StoreOrder[]
  policy: StorePolicy
  recentLimit: number
  failedNotifications: number
  audience?: { subscribers: number; pending: number; suggestions: number; amazonLeads: number }
  amazonDestinations?: AmazonDestination[]
}
export interface AmazonDestination {
  id: string
  sku: string
  country: string
  url: string
  editionTitle: string
  verified: boolean
}
export interface PublicStoreSettings {
  publicationStatus: StorePolicy['publicationStatus']
  checkoutAvailable: boolean
  audienceAvailable: boolean
  termsVersion: string | null
  privacyVersion: string | null
  freeShippingThresholdMinor: number
  dispatchBusinessDays: number
  registered: boolean
}
export interface StorefrontData {
  locale: StoreLocale
  country: string | null
  products: StoreProduct[]
  settings: PublicStoreSettings
  amazonAvailableSkus?: string[]
  amazonPurchases?: { sku: string; country: string; url: string; editionTitle: string }[]
}
export interface PublicStoreOrder extends Omit<StoreOrder, 'quote' | 'shipments' | 'livemode'> {
  quote: PublicStoreQuote
  shipments: Omit<
    StoreShipment,
    | 'postageMinor'
    | 'packagingMinor'
    | 'marginMinor'
    | 'actualPostageMinor'
    | 'actualPackagingMinor'
  >[]
}

export type ChildAgeBand = '0-2' | '3-5' | '6-8' | '9-12' | '13-17'
export interface AudienceInput {
  kind: 'amazon' | 'newsletter' | 'suggestion'
  name: string
  email: string
  locale: StoreLocale
  marketingConsent: boolean
  operationId: string
  country?: string
  sku?: string
  childrenCount?: number
  childrenAgeBands?: ChildAgeBand[]
  suggestionType?: 'emotion' | 'book' | 'feedback'
  message?: string
  website?: string
}
export interface AudienceRegistration extends AudienceInput {
  privacyVersion: string
  consentTextVersion: string
  consentTextSnapshot: Record<string, string>
  newsletterTokenHash?: string
  newsletterToken?: string
  unsubscribeTokenHash?: string
  unsubscribeToken?: string
  siteUrl: string
}

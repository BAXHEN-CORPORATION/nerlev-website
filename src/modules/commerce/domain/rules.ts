import type {
  CommerceErrorCode,
  PublicPickupPoint,
  SalesOffer,
  StaffPrincipal,
  StoredOrder,
} from './types'

export class CommerceError extends Error {
  constructor(readonly code: CommerceErrorCode) {
    super(code)
    this.name = 'CommerceError'
  }
}
export function calculateTotal(unitAmountMinor: number, quantity: number): number {
  if (
    !Number.isSafeInteger(unitAmountMinor) ||
    unitAmountMinor < 1 ||
    !Number.isSafeInteger(quantity) ||
    quantity < 1 ||
    quantity > 1000
  )
    throw new CommerceError('invalid_input')
  const total = unitAmountMinor * quantity
  if (!Number.isSafeInteger(total)) throw new CommerceError('invalid_input')
  return total
}
export function assertOfferPurchasable(
  offer: SalesOffer | null,
  termsVersion: string,
  now: Date,
): asserts offer is SalesOffer {
  if (
    !offer ||
    offer.status !== 'active' ||
    !offer.paymentEnabled ||
    !offer.legalReady ||
    !offer.termsVersion ||
    !offer.privacyVersion ||
    !offer.closingAt
  )
    throw new CommerceError('offer_closed')
  if (
    offer.marketCountry !== 'PT' ||
    offer.currency !== 'EUR' ||
    offer.bookCode !== 'S01' ||
    offer.editionLanguage !== 'pt' ||
    offer.unitAmountMinor !== 1000
  )
    throw new CommerceError('market_unavailable')
  const closes = Date.parse(offer.closingAt)
  const opens = offer.opensAt ? Date.parse(offer.opensAt) : -Infinity
  if (
    !Number.isFinite(closes) ||
    (offer.opensAt && !Number.isFinite(opens)) ||
    now.getTime() >= closes ||
    now.getTime() < opens
  )
    throw new CommerceError('offer_closed')
  if (termsVersion !== offer.termsVersion) throw new CommerceError('terms_changed')
}
export function assertPickupAvailable(
  point: PublicPickupPoint | null,
): asserts point is PublicPickupPoint {
  if (
    !point ||
    point.country !== 'PT' ||
    point.status !== 'active' ||
    !point.address.line1 ||
    !point.contact.email
  )
    throw new CommerceError('pickup_unavailable')
}
export function canDisplayPickupCode(order: StoredOrder): boolean {
  return order.paymentStatus === 'paid' && order.fulfillmentStatus === 'ready'
}
export function canManagePoint(principal: StaffPrincipal, pointKey: string): boolean {
  return principal.role === 'admin' || principal.pickupPointKeys.includes(pointKey)
}
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

import type {
  CommerceLocale,
  PublicCampaign,
  PublicPickupPoint,
  SalesOffer,
} from '@/modules/commerce/domain/types'
import { confirmedPreviewOffer, confirmedSeller, confirmedSupport } from './seed-data'

export type PublicBookPurchase = { url: string; editionLanguage: string; editionTitle: string }
export type PublicLaunchSettings = {
  seller: typeof confirmedSeller
  support: typeof confirmedSupport
  publicationStatus: 'draft' | 'published'
  privacyVersion: string | null
  acceptsPublicRequests: boolean
}

export const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
const string = (value: unknown): string => (typeof value === 'string' ? value.trim() : '')
const integer = (value: unknown): number =>
  typeof value === 'number' && Number.isSafeInteger(value) ? value : 0
const isoDate = (value: unknown): string | null => {
  const input = string(value)
  return input && Number.isFinite(Date.parse(input)) ? new Date(input).toISOString() : null
}
const email = (value: unknown): string => {
  const input = string(value)
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input) ? input : ''
}

export function publicWhatsappUrl(value: unknown): string {
  try {
    const url = new URL(string(value))
    return url.protocol === 'https:' &&
      url.hostname === 'wa.me' &&
      /^\/\d{8,15}$/.test(url.pathname)
      ? `${url.origin}${url.pathname}`
      : ''
  } catch {
    return ''
  }
}

export function publicAmazonUrl(value: unknown): string | null {
  const hosts = [
    'amazon.com',
    'amazon.com.br',
    'amazon.es',
    'amazon.fr',
    'amazon.de',
    'amazon.co.uk',
    'amazon.it',
    'amazon.nl',
    'amazon.com.be',
    'amazon.se',
    'amazon.pl',
    'amazon.ie',
    'amazon.ca',
    'amazon.com.au',
  ]
  try {
    const url = new URL(string(value))
    const host = url.hostname.replace(/^www\./, '')
    const asin = url.pathname.match(/\/dp\/([A-Z0-9]{10})(?:\/|$)/)?.[1]
    return url.protocol === 'https:' &&
      !url.username &&
      !url.password &&
      hosts.includes(host) &&
      asin
      ? `${url.origin}/dp/${asin}`
      : null
  } catch {
    return null
  }
}

export function toPublicPickupPoint(value: unknown): PublicPickupPoint | null {
  const doc = asRecord(value),
    church = asRecord(doc.church)
  if (doc.status !== 'active' || church.status !== 'active' || doc.country !== 'PT') return null
  const key = string(doc.externalKey),
    churchKey = string(church.externalKey)
  const name = string(doc.name),
    city = string(doc.city),
    line1 = string(doc.addressLine1)
  const contactEmail = email(doc.publicEmail),
    whatsappUrl = publicWhatsappUrl(doc.publicWhatsappUrl)
  if (!key || !churchKey || !name || !city || !line1 || !contactEmail || !whatsappUrl) return null
  return {
    key,
    churchKey,
    name,
    city,
    country: 'PT',
    address: {
      line1,
      ...(string(doc.addressLine2) ? { line2: string(doc.addressLine2) } : {}),
      postalCode: string(doc.postalCode) || null,
      city,
      country: 'PT',
    },
    instructions: string(doc.instructions),
    appointmentMode: 'after_ready_notice',
    contact: { email: contactEmail, whatsappUrl },
    status: 'active',
  }
}

export function toPublicCampaign(value: unknown): PublicCampaign | null {
  const doc = asRecord(value),
    church = asRecord(doc.church),
    point = asRecord(doc.pickupPoint)
  if (
    !['active', 'closed', 'suspended'].includes(string(doc.status)) ||
    !doc.publishedAt ||
    church.status !== 'active'
  )
    return null
  const key = string(doc.externalKey),
    slug = string(doc.slug),
    churchName = string(church.name)
  if (!key || !slug || !churchName) return null
  return {
    key,
    slug,
    churchName,
    suggestedPickupPointKey:
      point.status === 'active' && point.country === 'PT'
        ? string(point.externalKey) || null
        : null,
    status: doc.status as PublicCampaign['status'],
  }
}

export function toSalesOffer(value: unknown): SalesOffer | null {
  const settings = asRecord(value),
    offer = asRecord(settings.offer)
  if (settings.publicationStatus !== 'published') return null
  const id = string(offer.externalKey),
    revision = integer(offer.revision),
    amount = integer(offer.unitAmountMinor)
  const bookTitle = string(offer.bookTitle),
    closesOn = string(offer.closesOn)
  if (!id || revision < 1 || amount !== 1000 || !bookTitle || !/^\d{4}-\d{2}-\d{2}$/.test(closesOn))
    return null
  const status = ['draft', 'active', 'closed'].includes(string(offer.status))
    ? (offer.status as SalesOffer['status'])
    : 'draft'
  const legalReady = offer.legalReady === true
  const termsVersion = string(offer.termsVersion) || null,
    privacyVersion = string(offer.privacyVersion) || null
  const closingAt = isoDate(offer.closingAt)
  return {
    id,
    revision,
    bookCode: 'S01',
    bookTitle,
    editionLanguage: 'pt',
    unitAmountMinor: amount,
    currency: 'EUR',
    marketCountry: 'PT',
    closesOn,
    closingAt,
    opensAt: isoDate(offer.opensAt),
    termsVersion,
    privacyVersion,
    status,
    legalReady,
    paymentEnabled:
      offer.paymentEnabled === true &&
      legalReady &&
      !!termsVersion &&
      !!privacyVersion &&
      !!closingAt &&
      status === 'active',
  }
}

export function publicLaunchSettings(value: unknown): PublicLaunchSettings {
  const settings = asRecord(value),
    seller = asRecord(settings.seller),
    support = asRecord(settings.support)
  if (settings.publicationStatus !== 'published')
    return {
      seller: { ...confirmedSeller },
      support: { ...confirmedSupport },
      publicationStatus: 'draft',
      privacyVersion: null,
      acceptsPublicRequests: false,
    }
  const privacyVersion = string(asRecord(settings.offer).privacyVersion) || null
  return {
    seller: {
      brand: string(seller.brand),
      legalName: string(seller.legalName),
      taxIdType: string(seller.taxIdType),
      taxId: string(seller.taxId),
      address: string(seller.address),
      country: string(seller.country),
    },
    support: { email: email(support.email), whatsappUrl: publicWhatsappUrl(support.whatsappUrl) },
    publicationStatus: 'published',
    privacyVersion,
    acceptsPublicRequests: !!privacyVersion,
  }
}

export function selectBookPurchase(
  value: unknown,
  input: { bookCode: 'B01' | 'S01'; locale: CommerceLocale; country: string | null },
): PublicBookPurchase | null {
  if (!input.country || input.country === 'PT') return null
  const settings = asRecord(value)
  if (
    settings.publicationStatus !== 'published' ||
    !Array.isArray(settings.internationalDestinations)
  )
    return null
  const candidates = settings.internationalDestinations
    .map(asRecord)
    .filter(
      (doc) =>
        doc.bookCode === input.bookCode &&
        string(doc.country).toUpperCase() === input.country &&
        doc.verified === true &&
        !!doc.verifiedAt &&
        ['pt', 'en', 'es', 'fr'].includes(string(doc.editionLanguage)) &&
        !!string(doc.editionTitle) &&
        !!publicAmazonUrl(doc.url),
    )
  const choice =
    candidates.find((doc) => doc.editionLanguage === input.locale) ||
    candidates.find((doc) => doc.editionLanguage === 'pt') ||
    candidates[0]
  return choice
    ? {
        url: publicAmazonUrl(choice.url)!,
        editionLanguage: string(choice.editionLanguage),
        editionTitle: string(choice.editionTitle),
      }
    : null
}

export function previewOffer(id?: string): SalesOffer | null {
  return !id || id === confirmedPreviewOffer.id ? { ...confirmedPreviewOffer } : null
}

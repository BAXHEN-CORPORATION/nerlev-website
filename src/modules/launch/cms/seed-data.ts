import type { PublicCampaign, PublicPickupPoint, SalesOffer } from '@/modules/commerce/domain/types'

export const CONFIRMED_CHURCH_KEY = 'nerlev-church-unanimis-setubal'
export const CONFIRMED_POINT_KEY = 'nerlev-pickup-unanimis-setubal'
export const CONFIRMED_OFFER_ID = 'nerlev-s01-pt-2026'

export const confirmedSeller = {
  brand: 'Baxhen',
  legalName: 'LEONARDO REBOUCAS BATISTA & CIA LTDA',
  taxIdType: 'CNPJ',
  taxId: '44.388.658/0001-98',
  address: 'Avenida Paulista, 1636, Conj. 4, Bela Vista, São Paulo — SP, CEP 01310-200, Brasil',
  country: 'BR',
}
export const confirmedSupport = {
  email: 'baxhentech@gmail.com',
  whatsappUrl: 'https://wa.me/351932529986',
}

// Preview data is deliberately not an active offer or an available pickup allocation.
export const confirmedPreviewOffer: SalesOffer = {
  id: CONFIRMED_OFFER_ID,
  revision: 1,
  bookCode: 'S01',
  bookTitle: 'Ele tomou o meu lugar — Uma história de Davi',
  editionLanguage: 'pt',
  unitAmountMinor: 1000,
  currency: 'EUR',
  marketCountry: 'PT',
  closesOn: '2026-12-25',
  closingAt: null,
  opensAt: null,
  termsVersion: null,
  privacyVersion: null,
  status: 'draft',
  legalReady: false,
  paymentEnabled: false,
}
export const confirmedPreviewPoint: PublicPickupPoint = {
  key: CONFIRMED_POINT_KEY,
  churchKey: CONFIRMED_CHURCH_KEY,
  name: 'Unanimis Setúbal',
  city: 'Setúbal',
  country: 'PT',
  address: { line1: 'Estrada da Graça, 192', postalCode: null, city: 'Setúbal', country: 'PT' },
  instructions:
    'Após o aviso de disponibilidade, combine o horário com Leonardo / NerLev por email ou WhatsApp e apresente o código do pedido.',
  appointmentMode: 'after_ready_notice',
  contact: { ...confirmedSupport },
  status: 'suspended',
}
export const confirmedPreviewCampaign: PublicCampaign = {
  key: 'nerlev-campaign-unanimis-setubal-s01-2026',
  slug: 'unanimis-setubal',
  churchName: 'Unanimis Setúbal',
  suggestedPickupPointKey: CONFIRMED_POINT_KEY,
  status: 'suspended',
}

export const initialChurchData = {
  externalKey: CONFIRMED_CHURCH_KEY,
  name: 'Unanimis Setúbal',
  slug: 'unanimis-setubal',
  country: 'PT',
  city: 'Setúbal',
  promotesCampaign: true,
  providesPickup: true,
  participationConfirmed: true,
  status: 'draft' as const,
}
export const initialPointData = {
  externalKey: CONFIRMED_POINT_KEY,
  name: confirmedPreviewPoint.name,
  country: 'PT',
  city: confirmedPreviewPoint.city,
  addressLine1: confirmedPreviewPoint.address.line1,
  postalCode: null,
  instructions: confirmedPreviewPoint.instructions,
  appointmentMode: 'after_ready_notice' as const,
  publicEmail: confirmedSupport.email,
  publicWhatsappUrl: confirmedSupport.whatsappUrl,
  addressConfirmed: true,
  status: 'draft' as const,
}
export const initialLaunchSettings = {
  publicationStatus: 'draft' as const,
  seller: confirmedSeller,
  support: confirmedSupport,
  offer: {
    externalKey: CONFIRMED_OFFER_ID,
    revision: 1,
    bookTitle: confirmedPreviewOffer.bookTitle,
    unitAmountMinor: 1000,
    closesOn: '2026-12-25',
    closingAt: null,
    opensAt: null,
    status: 'draft' as const,
    termsVersion: null,
    privacyVersion: null,
    legalReady: false,
    paymentEnabled: false,
  },
  internationalDestinations: [],
}

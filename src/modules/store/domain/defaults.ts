import type { StorePolicy, StoreProduct } from './types'

/** Price/dispatch confirmed by the owner; stock and packaged weights are deliberately unconfirmed. */
export const initialB01Product: StoreProduct = {
  sku: 'B01-pt',
  bookCode: 'B01',
  slug: 'when-i-am-afraid-davi',
  title: 'Quando tenho medo',
  subtitle: 'Uma história de Davi',
  editionLanguage: 'pt',
  coverSrc: '/books/b01/cover.webp',
  unitAmountMinor: 1000,
  currency: 'EUR',
  saleKind: 'stock',
  status: 'active',
  listed: true,
  domesticEnabled: true,
  revision: 1,
  weightGrams: null,
  inventoryConfirmed: false,
  availableQuantity: 0,
  dispatchBusinessDays: 5,
  preorderReleaseAt: null,
  preorderGroup: null,
}

/** Published editions can have an Amazon channel without Portuguese warehouse stock. */
export const initialB01Editions: StoreProduct[] = [
  initialB01Product,
  ...(
    [
      ['en', "When I'm Afraid", 'A Story of David', '/books/b01/cover.en.webp'],
      ['es', 'Cuando tengo miedo', 'Una historia de David', '/brand/nerlev-launch-icon.png'],
      ['fr', "Quand j'ai peur", 'Une histoire de David', '/brand/nerlev-launch-icon.png'],
    ] as const
  ).map(([editionLanguage, title, subtitle, coverSrc]) => ({
    ...initialB01Product,
    sku: `B01-${editionLanguage}`,
    editionLanguage,
    title,
    subtitle,
    coverSrc,
    domesticEnabled: false,
  })),
]

export const initialStorePolicy: StorePolicy = {
  revision: 1,
  publicationStatus: 'draft',
  checkoutEnabled: false,
  legalReady: false,
  termsVersion: null,
  privacyVersion: null,
  acceptsAudience: false,
  senderAddress: null,
  shipping: {
    confirmed: false,
    tariffCode: 'ctt-editorial-livros-2026',
    tariffValidUntil: '2026-12-31',
    // Planning allowance, not a confirmed supplier quote or a chargeable public rate.
    packagingCostMinor: 80,
    packagingWeightGrams: null,
    maxBooksPerParcel: null,
    maxParcelWeightGrams: 2000,
    marginMinor: 200,
    freeShippingThresholdMinor: 4000,
    registered: false,
    registeredSupplementMinor: 276,
  },
}

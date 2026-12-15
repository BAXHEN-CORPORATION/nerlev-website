import type { PublicStoreQuote, StoreQuote } from './types'

export function publicStoreQuote(quote: StoreQuote): PublicStoreQuote {
  return {
    ...quote,
    shipments: quote.shipments.map(
      ({ postageMinor, packagingMinor, marginMinor, ...publicShipment }) => {
        void postageMinor
        void packagingMinor
        void marginMinor
        return publicShipment
      },
    ),
  }
}

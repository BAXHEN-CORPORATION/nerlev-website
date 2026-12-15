import type { Locale } from '@/lib/i18n/routing'

/** Old public links select an entry page, never an external destination or a private order. */
export function legacyPurchaseEntry(bookCode: string, locale: Locale): string | null {
  if (bookCode.toUpperCase() === 'B01') return `/${locale}/comprar/B01-${locale}`
  if (bookCode.toUpperCase() === 'S01') return `/${locale}/livros`
  return null
}

import Image from 'next/image'
import type { ReactNode } from 'react'
import type { DeliveryAddress, StoreErrorCode, StoreLocale, StoreProduct } from '../domain/types'
import { editionName, storeCopy, storeMoney, type StoreCopy } from '../content/copy'

export function StorePage({ children }: { children: ReactNode }) {
  return (
    <main id="conteudo" className="nl-store">
      <div className="store-wrap store-page">{children}</div>
    </main>
  )
}
export function ProductCover({
  product,
  priority = false,
}: {
  product: StoreProduct
  priority?: boolean
}) {
  return (
    <Image
      className="store-cover"
      src={product.coverSrc}
      alt={product.title}
      width={600}
      height={609}
      sizes="(max-width: 700px) 85vw, 420px"
      priority={priority}
    />
  )
}
export function ProductIdentity({
  product,
  locale,
  country,
}: {
  product: StoreProduct
  locale: StoreLocale
  country?: string | null
}) {
  const c = storeCopy(locale)
  return (
    <div className="store-stack">
      <p className="store-eyebrow">
        {c.edition}: {editionName(product.editionLanguage, locale)}
      </p>
      <h1 lang={product.editionLanguage}>{product.title}</h1>
      <p lang={product.editionLanguage}>{product.subtitle}</p>
      {country === 'PT' && product.domesticEnabled !== false && (
        <p className="store-price">{storeMoney(product.unitAmountMinor, locale)}</p>
      )}
      <p className="store-muted">{c.editionHint}</p>
    </div>
  )
}
export function canAddProduct(product: StoreProduct) {
  return (
    product.domesticEnabled !== false &&
    product.status === 'active' &&
    product.listed &&
    (product.saleKind === 'preorder'
      ? !!product.preorderGroup
      : product.inventoryConfirmed && product.availableQuantity > 0)
  )
}
export function availabilityText(product: StoreProduct, c: StoreCopy) {
  if (!product.inventoryConfirmed && product.saleKind === 'stock') return c.preparing
  if (product.status !== 'active') return c.preparing
  if (product.saleKind === 'preorder') return product.preorderGroup ? c.preorder : c.preparing
  return product.availableQuantity > 0 ? c.available : c.noStock
}
export function DispatchNotice({
  product,
  locale,
}: {
  product: StoreProduct
  locale: StoreLocale
}) {
  const c = storeCopy(locale)
  return (
    <p className="store-muted">
      {product.saleKind === 'preorder'
        ? c.preorderHint
        : c.dispatch.replace('{days}', String(product.dispatchBusinessDays))}
    </p>
  )
}
export function StoreNotice({ children, error = false }: { children: ReactNode; error?: boolean }) {
  return (
    <div
      className={`store-notice ${error ? 'store-notice--error' : ''}`}
      role={error ? 'alert' : 'status'}
    >
      {children}
    </div>
  )
}
export function storeError(code: StoreErrorCode, c: StoreCopy) {
  if (code === 'out_of_stock') return c.noStock
  if (code === 'quote_expired') return c.quoteExpired
  if (code === 'quote_changed' || code === 'terms_changed') return c.quoteReview
  if (code === 'invalid_input') return c.error
  return c.unavailable
}
export function Field({
  label,
  children,
  wide = false,
}: {
  label: string
  children: ReactNode
  wide?: boolean
}) {
  return (
    <label className={`store-field ${wide ? 'store-field--wide' : ''}`}>
      <span>{label}</span>
      {children}
    </label>
  )
}
export function Honey() {
  return (
    <div className="store-honey" aria-hidden="true">
      <label>
        Website
        <input name="website" autoComplete="off" tabIndex={-1} />
      </label>
    </div>
  )
}
export function AddressBlock({ address }: { address: DeliveryAddress }) {
  return (
    <address className="store-address">
      {address.recipientName}
      <br />
      {address.line1}
      {address.line2 && (
        <>
          <br />
          {address.line2}
        </>
      )}
      <br />
      {address.postalCode} {address.city}
      <br />
      Portugal
      {address.phone && (
        <>
          <br />
          {address.phone}
        </>
      )}
    </address>
  )
}
export function safeTrackingUrl(url: string | null) {
  if (!url) return null
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' && !parsed.username && !parsed.password ? parsed.href : null
  } catch {
    return null
  }
}

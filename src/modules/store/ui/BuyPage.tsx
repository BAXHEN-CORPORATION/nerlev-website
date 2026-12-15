'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { StorefrontData, StoreProduct } from '../domain/types'
import { CountryChooser } from '@/modules/launch/ui/SiteHeader'
import { storeCopy } from '../content/copy'
import { addStoreCart } from './cart-state'
import {
  availabilityText,
  canAddProduct,
  DispatchNotice,
  Field,
  ProductCover,
  ProductIdentity,
  StoreNotice,
  StorePage,
} from './shared'

function AddToCart({ data, product }: { data: StorefrontData; product: StoreProduct }) {
  const c = storeCopy(data.locale),
    [quantity, setQuantity] = useState(1),
    [status, setStatus] = useState('')
  const enabled = canAddProduct(product) && data.settings.checkoutAvailable
  return (
    <form
      className="store-stack"
      onSubmit={(event) => {
        event.preventDefault()
        const result = addStoreCart(product.sku, quantity)
        setStatus(result === 'saved' ? 'saved' : result)
      }}
    >
      {!enabled && (
        <StoreNotice>
          {product.domesticEnabled === false
            ? c.noDomestic
            : !canAddProduct(product)
              ? availabilityText(product, c)
              : c.unavailable}
        </StoreNotice>
      )}
      <Field label={c.quantity}>
        <input
          type="number"
          min={1}
          max={Math.min(
            20,
            product.saleKind === 'stock' ? Math.max(1, product.availableQuantity) : 20,
          )}
          step={1}
          value={quantity}
          disabled={!enabled}
          onChange={(event) => {
            const next = Number(event.target.value)
            if (Number.isInteger(next) && next >= 1 && next <= 20) {
              setQuantity(next)
              setStatus('')
            }
          }}
        />
      </Field>
      <button className="btn btn--primary" type="submit" disabled={!enabled}>
        {c.add}
      </button>
      {status && (
        <StoreNotice error={status !== 'saved'}>
          {status === 'saved' ? (
            <div className="store-stack">
              <p>{c.added}</p>
              <Link href={`/${data.locale}/loja/carrinho`}>{c.cart} →</Link>
            </div>
          ) : status === 'limit' ? (
            c.cartLimit
          ) : (
            c.storage
          )}
        </StoreNotice>
      )}
    </form>
  )
}
export function StoreBuyPage({ data, product }: { data: StorefrontData; product: StoreProduct }) {
  const c = storeCopy(data.locale)
  const purchase =
    data.country && data.country !== 'PT'
      ? data.amazonPurchases?.find(
          (destination) => destination.sku === product.sku && destination.country === data.country,
        )
      : undefined
  return (
    <StorePage>
      <Link className="store-back" href={`/${data.locale}/livros/${product.slug}`}>
        ← {c.detail}
      </Link>
      <section className="store-hero">
        <ProductCover product={product} priority />
        <div className="store-stack store-stack--lg">
          <ProductIdentity product={product} locale={data.locale} country={data.country} />
          {!data.country ? (
            <>
              <p>{c.countryHint}</p>
              <CountryChooser locale={data.locale} country={null} />
            </>
          ) : data.country === 'PT' ? (
            <>
              <p>{c.portugal}</p>
              <CountryChooser locale={data.locale} country="PT" compact />
              <AddToCart data={data} product={product} />
              {product.domesticEnabled !== false && (
                <DispatchNotice product={product} locale={data.locale} />
              )}
              <Link href={`/${data.locale}/loja/novidades`}>{c.news}</Link>
            </>
          ) : (
            <>
              <h2>{c.amazonTitle}</h2>
              <CountryChooser locale={data.locale} country={data.country} compact />
              {purchase ? (
                <div className="store-stack">
                  <a
                    className="btn btn--primary"
                    href={purchase.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {c.amazonContinue} ↗
                  </a>
                  <p>{c.external}</p>
                </div>
              ) : (
                <StoreNotice>{c.noDestination}</StoreNotice>
              )}
              <section className="store-panel store-stack">
                <h3>{c.news}</h3>
                <p>{c.newsLead}</p>
                {!data.settings.audienceAvailable && <StoreNotice>{c.unavailable}</StoreNotice>}
                <Link href={`/${data.locale}/loja/novidades`}>{c.news}</Link>
              </section>
            </>
          )}
        </div>
      </section>
    </StorePage>
  )
}

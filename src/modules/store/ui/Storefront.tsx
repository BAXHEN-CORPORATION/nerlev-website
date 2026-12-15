import Link from 'next/link'
import Image from 'next/image'
import type { Book } from '@/modules/catalog/domain'
import { coverFor } from '@/modules/catalog/domain'
import type { StorefrontData, StoreProduct } from '../domain/types'
import { editionName, storeCopy, storeMoney } from '../content/copy'
import {
  availabilityText,
  DispatchNotice,
  ProductCover,
  ProductIdentity,
  StoreNotice,
  StorePage,
} from './shared'

function Editions({ data, products }: { data: StorefrontData; products: StoreProduct[] }) {
  const c = storeCopy(data.locale)
  return (
    <div className="store-cards">
      {products.map((product) => (
        <article className="store-card" key={product.sku}>
          <Link
            href={`/${data.locale}/comprar/${encodeURIComponent(product.sku)}`}
            className="store-card__cover"
          >
            <ProductCover product={product} />
          </Link>
          <div className="store-stack">
            <p className="store-eyebrow">{editionName(product.editionLanguage, data.locale)}</p>
            <h2 lang={product.editionLanguage}>{product.title}</h2>
            <p>
              {data.country === 'PT'
                ? product.domesticEnabled === false
                  ? c.noDomestic
                  : availabilityText(product, c)
                : c.editionHint}
            </p>
            {data.country === 'PT' && product.domesticEnabled !== false && (
              <p className="store-price">{storeMoney(product.unitAmountMinor, data.locale)}</p>
            )}
            <Link
              className="btn btn--primary"
              href={`/${data.locale}/comprar/${encodeURIComponent(product.sku)}`}
            >
              {c.choose}
            </Link>
          </div>
        </article>
      ))}
    </div>
  )
}
export function StorefrontHome({ data }: { data: StorefrontData }) {
  const c = storeCopy(data.locale),
    products = data.products.filter((p) => p.listed && p.status !== 'draft'),
    featured =
      (data.country === 'PT'
        ? products.find((p) => p.domesticEnabled !== false)
        : products.find((p) => p.editionLanguage === data.locale)) ??
      products.find((p) => p.editionLanguage === 'pt') ??
      products[0]
  return (
    <StorePage>
      <section className="store-hero">
        <div className="store-stack store-stack--lg">
          <p className="store-eyebrow">NerLev · {c.collection}</p>
          <h1 lang={featured?.editionLanguage}>{featured?.title ?? c.title}</h1>
          <p className="store-lead">{c.lead}</p>
          <p className="store-muted">{c.readTogether}</p>
          <div className="store-row">
            <Link
              className="btn btn--primary"
              href={featured ? `/${data.locale}/livros/${featured.slug}` : `/${data.locale}/livros`}
            >
              {c.detail}
            </Link>
            <Link className="btn btn--secondary" href={`/${data.locale}/loja/novidades`}>
              {c.news}
            </Link>
          </div>
          {data.country === 'PT' && (
            <p>
              {c.freeShipping.replace(
                '{amount}',
                storeMoney(data.settings.freeShippingThresholdMinor, data.locale),
              )}
            </p>
          )}
          <p className="store-muted">{data.country === 'PT' ? c.portugal : c.countryHint}</p>
        </div>
        {featured && (
          <Link href={`/${data.locale}/livros/${featured.slug}`} className="store-hero__cover">
            <ProductCover product={featured} priority />
          </Link>
        )}
      </section>
      <section className="store-section store-stack store-stack--lg">
        <h2>{c.books}</h2>
        {products.length ? (
          <Editions data={data} products={products} />
        ) : (
          <StoreNotice>{c.preparing}</StoreNotice>
        )}
      </section>
      <section className="store-panel store-stack">
        <h2>{c.suggestions}</h2>
        <p>{c.suggestionsLead}</p>
        <div className="store-row">
          <Link className="btn btn--secondary" href={`/${data.locale}/loja/sugestoes`}>
            {c.suggestions}
          </Link>
          <Link className="btn btn--secondary" href={`/${data.locale}/descobrir`}>
            {c.discover}
          </Link>
        </div>
      </section>
    </StorePage>
  )
}
export function StorefrontCatalog({ data }: { data: StorefrontData }) {
  const c = storeCopy(data.locale),
    products = data.products.filter((p) => p.listed && p.status !== 'draft')
  return (
    <StorePage>
      <div className="store-heading">
        <p className="store-eyebrow">NerLev</p>
        <h1>{c.books}</h1>
        <p className="store-lead">{c.readTogether}</p>
        <p>{c.editionHint}</p>
      </div>
      {products.length ? (
        <Editions data={data} products={products} />
      ) : (
        <StoreNotice>{c.preparing}</StoreNotice>
      )}
    </StorePage>
  )
}
export function StoreProductPage({
  data,
  book,
  product,
}: {
  data: StorefrontData
  book: Book
  product: StoreProduct | null
}) {
  const c = storeCopy(data.locale),
    editions = data.products.filter(
      (p) => p.bookCode === book.code && p.listed && p.status !== 'draft',
    )
  return (
    <StorePage>
      <Link href={`/${data.locale}/livros`} className="store-back">
        ← {c.back}
      </Link>
      <section className="store-hero">
        <div>
          {product ? (
            <ProductCover product={product} priority />
          ) : (
            <Image
              className="store-cover"
              src={coverFor(book, data.locale).src}
              alt={book.title[data.locale]}
              width={600}
              height={609}
              priority
            />
          )}
        </div>
        <div className="store-stack store-stack--lg">
          {product ? (
            <ProductIdentity product={product} locale={data.locale} country={data.country} />
          ) : (
            <h1>{book.title[data.locale]}</h1>
          )}
          <p className="store-lead">{c.lead}</p>
          <p>{c.readTogether}</p>
          {product && data.country === 'PT' && (
            <>
              <p className="store-stock">
                {product.domesticEnabled === false ? c.noDomestic : availabilityText(product, c)}
              </p>
              {product.domesticEnabled !== false && (
                <DispatchNotice product={product} locale={data.locale} />
              )}
            </>
          )}
          <p>{c.editionHint}</p>
          <div className="store-stack">
            {editions.map((edition) => (
              <Link
                className="btn btn--primary"
                href={`/${data.locale}/comprar/${encodeURIComponent(edition.sku)}`}
                key={edition.sku}
              >
                {c.choose} · {editionName(edition.editionLanguage, data.locale)}
                {data.country === 'PT' && edition.domesticEnabled !== false
                  ? ` · ${storeMoney(edition.unitAmountMinor, data.locale)}`
                  : ''}
              </Link>
            ))}
          </div>
          {!editions.length && <StoreNotice>{c.preparing}</StoreNotice>}
          {data.country === 'PT' && (
            <p>
              {c.freeShipping.replace(
                '{amount}',
                storeMoney(data.settings.freeShippingThresholdMinor, data.locale),
              )}
            </p>
          )}
        </div>
      </section>
    </StorePage>
  )
}

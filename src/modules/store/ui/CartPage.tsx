'use client'

import Link from 'next/link'
import { useRef, useState, useSyncExternalStore, useTransition } from 'react'
import { CountryChooser } from '@/modules/launch/ui/SiteHeader'
import type { PublicStoreQuote, StoreCheckoutInput, StorefrontData } from '../domain/types'
import { beginStoreCheckout, quoteCart } from '../actions'
import { storeAudienceConsent } from '../content/audience-consent'
import { editionName, storeCopy, storeDate, storeMoney } from '../content/copy'
import { useStoreCart } from './cart-state'
import { Field, Honey, StoreNotice, StorePage, storeError } from './shared'

function subscribeClock(callback: () => void) {
  const timer = window.setInterval(callback, 1000)
  return () => window.clearInterval(timer)
}
function currentSecond() {
  return Math.floor(Date.now() / 1000)
}
function QuoteDocuments({ quote }: { quote: PublicStoreQuote }) {
  if (!quote.legalDocuments?.length) return null
  const c = {
    pt: {
      title: 'Documentos desta cotação',
      version: 'Versão',
      language: 'Idioma',
      download: 'Guardar documento (.txt)',
    },
    en: {
      title: 'Documents for this quote',
      version: 'Version',
      language: 'Language',
      download: 'Save document (.txt)',
    },
    es: {
      title: 'Documentos de esta cotización',
      version: 'Versión',
      language: 'Idioma',
      download: 'Guardar documento (.txt)',
    },
    fr: {
      title: 'Documents de ce devis',
      version: 'Version',
      language: 'Langue',
      download: 'Enregistrer le document (.txt)',
    },
  }[quote.locale]
  return (
    <details className="store-details" style={{ minWidth: 0 }}>
      <summary>{c.title}</summary>
      <div className="store-stack">
        {quote.legalDocuments.map((document) => (
          <section
            className="store-stack"
            key={`${document.kind}-${document.locale}-${document.version}`}
          >
            <h3 lang={document.locale}>{document.title}</h3>
            <p>
              {c.version}: {document.version} · {c.language}: {document.locale.toUpperCase()}
            </p>
            <a
              className="link-btn"
              href={`data:text/plain;charset=utf-8,${encodeURIComponent(document.text)}`}
              download={`nerlev-${document.kind}-${document.locale}-${document.version.replace(/[^A-Za-z0-9._-]/g, '_')}.txt`}
            >
              {c.download}
            </a>
            <p lang={document.locale} style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
              {document.text}
            </p>
          </section>
        ))}
      </div>
    </details>
  )
}
function QuoteSummary({
  quote,
  locale,
}: {
  quote: PublicStoreQuote
  locale: StorefrontData['locale']
}) {
  const c = storeCopy(locale)
  return (
    <section className="store-panel store-stack">
      <h2>{c.summary}</h2>
      <dl className="store-totals">
        <div>
          <dt>{c.subtotal}</dt>
          <dd>{storeMoney(quote.booksSubtotalMinor, locale)}</dd>
        </div>
        <div>
          <dt>{c.shipping}</dt>
          <dd>{storeMoney(quote.shippingTotalMinor, locale)}</dd>
        </div>
        <div className="store-total">
          <dt>{c.total}</dt>
          <dd>{storeMoney(quote.totalMinor, locale)}</dd>
        </div>
      </dl>
      <p className="store-muted">
        {c.quoteUntil} {storeDate(quote.expiresAt, locale)}
      </p>
      {quote.shipments.map((shipment, index) => (
        <div className="store-shipment" key={shipment.key}>
          <h3>
            {c.shipment} {index + 1} · {storeMoney(shipment.customerChargeMinor, locale)}
          </h3>
          <ul>
            {shipment.allocations.map((line) => {
              const edition = quote.lines.find((item) => item.sku === line.sku)
              return (
                <li key={line.sku}>
                  {edition?.title ?? line.sku} ·{' '}
                  {edition ? editionName(edition.editionLanguage, locale) : ''} × {line.quantity}
                </li>
              )
            })}
          </ul>
          <p className="store-muted">
            {shipment.saleKind === 'preorder'
              ? c.preorderHint
              : c.dispatch.replace('{days}', String(shipment.dispatchBusinessDays))}
          </p>
        </div>
      ))}
    </section>
  )
}
function CheckoutForm({
  data,
  quote,
  requote,
  quoting,
  onBusyChange,
}: {
  data: StorefrontData
  quote: PublicStoreQuote
  requote: () => void
  quoting: boolean
  onBusyChange: (value: boolean) => void
}) {
  const c = storeCopy(data.locale),
    consent = storeAudienceConsent(data.locale, 'newsletter')
  const [pending, start] = useTransition(),
    [error, setError] = useState(''),
    [invalidQuoteId, setInvalidQuoteId] = useState<string | null>(null),
    [acceptedQuote, setAcceptedQuote] = useState<string | null>(null)
  const operation = useRef<string | null>(null)
  const now = useSyncExternalStore(subscribeClock, currentSecond, () => 0)
  const expired = now > 0 && Date.parse(quote.expiresAt) <= now * 1000
  const blocked = expired || invalidQuoteId === quote.id
  return (
    <form
      className="store-stack"
      onChange={() => {
        operation.current = null
      }}
      onSubmit={(event) => {
        event.preventDefault()
        if (blocked || acceptedQuote !== quote.id || Date.parse(quote.expiresAt) <= Date.now()) {
          setError(c.quoteExpired)
          return
        }
        const form = new FormData(event.currentTarget)
        const value = (name: string) => String(form.get(name) ?? '').trim()
        const input: StoreCheckoutInput = {
          quoteId: quote.id,
          name: value('name'),
          email: value('email'),
          locale: data.locale,
          address: {
            recipientName: value('recipientName'),
            line1: value('line1'),
            line2: value('line2'),
            postalCode: value('postalCode'),
            city: value('city'),
            country: 'PT',
            ...(value('phone') ? { phone: value('phone') } : {}),
          },
          acceptedTermsVersion: quote.termsVersion,
          marketingConsent: form.get('marketing') === 'on',
          operationId: operation.current ?? (operation.current = crypto.randomUUID()),
          website: value('website'),
        }
        setError('')
        onBusyChange(true)
        start(async () => {
          try {
            const result = await beginStoreCheckout(input)
            if (result.ok) {
              window.location.assign(result.data.url)
              return
            }
            if (['quote_changed', 'quote_expired', 'terms_changed'].includes(result.code))
              setInvalidQuoteId(quote.id)
            setError(storeError(result.code, c))
          } catch {
            setError(c.unavailable)
          } finally {
            onBusyChange(false)
          }
        })
      }}
    >
      {error && <StoreNotice error>{error}</StoreNotice>}
      {blocked && (
        <StoreNotice>
          <div className="store-stack">
            <p>{expired ? c.quoteExpired : c.quoteReview}</p>
            <button
              className="btn btn--secondary"
              type="button"
              onClick={requote}
              disabled={pending || quoting}
            >
              {quoting ? c.quoting : c.quote}
            </button>
          </div>
        </StoreNotice>
      )}
      <fieldset className="store-panel store-stack store-fieldset" disabled={pending || quoting}>
        <h2>{c.address}</h2>
        <p>{c.portugal}</p>
        <div className="store-grid">
          <Field label={c.name}>
            <input name="name" autoComplete="name" required maxLength={120} />
          </Field>
          <Field label={c.email}>
            <input name="email" type="email" autoComplete="email" required maxLength={254} />
          </Field>
          <Field label={c.recipient} wide>
            <input name="recipientName" autoComplete="shipping name" required maxLength={120} />
          </Field>
          <Field label={c.line1} wide>
            <input name="line1" autoComplete="shipping address-line1" required maxLength={200} />
          </Field>
          <Field label={`${c.line2} (${c.optional})`} wide>
            <input name="line2" autoComplete="shipping address-line2" maxLength={200} />
          </Field>
          <Field label={c.postal}>
            <input
              name="postalCode"
              autoComplete="shipping postal-code"
              inputMode="numeric"
              placeholder="0000-000"
              pattern="[0-9]{4}-[0-9]{3}"
              required
            />
          </Field>
          <Field label={c.city}>
            <input name="city" autoComplete="shipping address-level2" required maxLength={120} />
          </Field>
          <Field label={`${c.phone} (${c.optional})`} wide>
            <input name="phone" type="tel" autoComplete="shipping tel" maxLength={30} />
          </Field>
        </div>
        <QuoteDocuments quote={quote} />
        <label className="store-check">
          <input
            type="checkbox"
            required
            checked={acceptedQuote === quote.id}
            onChange={(event) => setAcceptedQuote(event.target.checked ? quote.id : null)}
          />
          <span>
            {c.accept}{' '}
            <Link href={`/${data.locale}/termos`} target="_blank" rel="noopener noreferrer">
              {c.terms} ↗
            </Link>
          </span>
        </label>
        {data.settings.audienceAvailable && (
          <label className="store-check">
            <input type="checkbox" name="marketing" />
            <span>
              {consent.marketingLabel}
              <small>{consent.marketingHint}</small>
            </span>
          </label>
        )}
        <Honey />
        <button
          className="btn btn--primary"
          type="submit"
          disabled={pending || quoting || blocked || acceptedQuote !== quote.id}
        >
          {pending ? c.busy : c.checkout}
        </button>
        <p className="store-muted">{c.stripe}</p>
        <Link href={`/${data.locale}/privacidade`}>{c.privacy}</Link>
      </fieldset>
    </form>
  )
}
export function StoreCartPage({ data }: { data: StorefrontData }) {
  const c = storeCopy(data.locale),
    cart = useStoreCart(),
    [quoting, start] = useTransition(),
    [error, setError] = useState(''),
    [checkoutBusy, setCheckoutBusy] = useState(false)
  const [quoted, setQuoted] = useState<{ fingerprint: string; value: PublicStoreQuote } | null>(
    null,
  )
  const quote = quoted?.fingerprint === cart.fingerprint ? quoted.value : null
  const known = cart.lines.every((line) =>
    data.products.some((product) => product.sku === line.sku && product.domesticEnabled !== false),
  )
  const calculate = () => {
    setError('')
    const fingerprint = cart.fingerprint
    start(async () => {
      try {
        const result = await quoteCart({ lines: cart.lines, country: 'PT', locale: data.locale })
        if (result.ok) setQuoted({ fingerprint, value: result.data })
        else setError(storeError(result.code, c))
      } catch {
        setError(c.unavailable)
      }
    })
  }
  const update = (sku: string, quantity: number) => {
    const result = cart.write(
      quantity === 0
        ? cart.lines.filter((line) => line.sku !== sku)
        : cart.lines.map((line) => (line.sku === sku ? { sku, quantity } : line)),
    )
    setError(result === 'limit' ? c.cartLimit : result === 'storage' ? c.storage : '')
  }
  return (
    <StorePage>
      <div className="store-heading">
        <h1>{c.cart}</h1>
        <p>
          {c.freeShipping.replace(
            '{amount}',
            storeMoney(data.settings.freeShippingThresholdMinor, data.locale),
          )}
        </p>
      </div>
      <div className="store-stack store-stack--lg">
        <CountryChooser locale={data.locale} country={data.country} compact={!!data.country} />
        {error && <StoreNotice error>{error}</StoreNotice>}
        {cart.lines.length ? (
          <>
            <div className="store-panel store-stack">
              {cart.lines.map((line) => {
                const product = data.products.find((p) => p.sku === line.sku)
                return (
                  <article className="store-cart-line" key={line.sku}>
                    <div className="store-stack">
                      <h2>{product?.title ?? line.sku}</h2>
                      <p>
                        {product ? editionName(product.editionLanguage, data.locale) : c.unknown}
                      </p>
                      {product && data.country === 'PT' && product.domesticEnabled !== false && (
                        <p>{storeMoney(product.unitAmountMinor, data.locale)}</p>
                      )}
                      {product?.domesticEnabled === false && data.country === 'PT' && (
                        <p>{c.noDomestic}</p>
                      )}
                    </div>
                    <Field label={c.quantity}>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        step={1}
                        value={line.quantity}
                        disabled={quoting || checkoutBusy}
                        onChange={(event) => {
                          const next = Number(event.target.value)
                          if (Number.isInteger(next) && next >= 1 && next <= 20)
                            update(line.sku, next)
                        }}
                      />
                    </Field>
                    <button
                      className="btn btn--secondary"
                      type="button"
                      onClick={() => update(line.sku, 0)}
                      disabled={quoting}
                    >
                      {c.remove}
                    </button>
                  </article>
                )
              })}
            </div>
            {data.country === 'PT' ? (
              <>
                {!data.settings.checkoutAvailable && <StoreNotice>{c.unavailable}</StoreNotice>}
                <p className="store-muted">{c.split}</p>
                {quote && quote.booksSubtotalMinor >= data.settings.freeShippingThresholdMinor && (
                  <StoreNotice>{c.freeAll}</StoreNotice>
                )}
                <button
                  className="btn btn--primary store-self-start"
                  type="button"
                  onClick={calculate}
                  disabled={quoting || checkoutBusy || !known || !data.settings.checkoutAvailable}
                >
                  {quoting ? c.quoting : c.quote}
                </button>
                {quote && (
                  <div className="store-checkout-grid store-checkout-grid--cart">
                    <CheckoutForm
                      data={data}
                      quote={quote}
                      requote={calculate}
                      quoting={quoting}
                      onBusyChange={setCheckoutBusy}
                    />
                    <QuoteSummary quote={quote} locale={data.locale} />
                  </div>
                )}
              </>
            ) : (
              data.country && (
                <StoreNotice>
                  <p>{c.amazonTitle}</p>
                  <Link href={`/${data.locale}/livros`}>{c.choose}</Link>
                </StoreNotice>
              )
            )}
          </>
        ) : (
          <StoreNotice>
            <p>{c.empty}</p>
            <Link href={`/${data.locale}/livros`}>{c.back}</Link>
          </StoreNotice>
        )}
      </div>
    </StorePage>
  )
}

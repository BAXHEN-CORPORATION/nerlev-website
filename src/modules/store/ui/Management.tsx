'use client'

import { useRef, useState, useTransition, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import type {
  AmazonDestination,
  StoreLocale,
  StoreOperations,
  StoreOrder,
  StorePolicy,
  StoreProduct,
  StoreResult,
  StoreShipment,
} from '../domain/types'
import {
  adminAdjustInventory,
  adminDeliverShipment,
  adminDispatchShipment,
  adminPrepareShipment,
  adminQueueNewsletter,
  adminSaveAmazonDestination,
  adminSavePolicy,
  adminSaveProduct,
} from '../actions'
import { editionName, storeCopy, storeDate, storeMoney, type StoreCopy } from '../content/copy'
import { AddressBlock, Field, StoreNotice, StorePage, storeError } from './shared'
import { fulfillmentLabel } from './OrderPage'

type Run = (
  action: () => Promise<StoreResult<unknown>>,
  success?: string,
  after?: () => void,
) => void
type EditorProps = { c: StoreCopy; busy: boolean; run: Run }
const value = (form: FormData, key: string) => String(form.get(key) ?? '').trim()
const checked = (form: FormData, key: string) => form.get(key) === 'on'
const number = (form: FormData, key: string) => Number(value(form, key))
const minor = (form: FormData, key: string) => Math.round(number(form, key) * 100)
const nullableNumber = (form: FormData, key: string) =>
  value(form, key) === '' ? null : number(form, key)
function OperationForm({
  children,
  action,
  busy,
  run,
  success,
  reset = false,
}: {
  children: ReactNode
  action: (form: FormData, operationId: string) => Promise<StoreResult<unknown>>
  busy: boolean
  run: Run
  success?: string
  reset?: boolean
}) {
  const operation = useRef<string | null>(null)
  return (
    <form
      className="store-stack"
      onChange={() => {
        operation.current = null
      }}
      onSubmit={(event) => {
        event.preventDefault()
        const form = event.currentTarget,
          data = new FormData(form),
          id = operation.current ?? (operation.current = crypto.randomUUID())
        run(
          () => action(data, id),
          success,
          reset
            ? () => {
                form.reset()
                operation.current = null
              }
            : undefined,
        )
      }}
    >
      <fieldset className="store-stack store-fieldset" disabled={busy}>
        {children}
      </fieldset>
    </form>
  )
}
function ProductEditor({ product, c, busy, run }: EditorProps & { product: StoreProduct }) {
  return (
    <OperationForm
      busy={busy}
      run={run}
      action={(form) =>
        adminSaveProduct({
          ...product,
          sku: value(form, 'sku'),
          bookCode: value(form, 'bookCode'),
          slug: value(form, 'slug'),
          title: value(form, 'title'),
          subtitle: value(form, 'subtitle'),
          editionLanguage: value(form, 'editionLanguage') as StoreLocale,
          coverSrc: value(form, 'coverSrc'),
          unitAmountMinor: minor(form, 'price'),
          weightGrams: nullableNumber(form, 'weight'),
          status: value(form, 'status') as StoreProduct['status'],
          listed: checked(form, 'listed'),
          domesticEnabled: checked(form, 'domestic'),
          inventoryConfirmed: checked(form, 'inventoryConfirmed'),
          dispatchBusinessDays: number(form, 'days'),
          saleKind: value(form, 'saleKind') as StoreProduct['saleKind'],
          preorderReleaseAt: value(form, 'release') || null,
          preorderGroup: value(form, 'group') || null,
        })
      }
    >
      <div className="store-grid">
        <Field label="SKU">
          <input
            name="sku"
            defaultValue={product.sku}
            required
            readOnly={!!product.sku}
            maxLength={64}
            pattern="[A-Za-z0-9][A-Za-z0-9-]{0,63}"
          />
        </Field>
        <Field label={c.bookCode}>
          <input name="bookCode" defaultValue={product.bookCode} required maxLength={30} />
        </Field>
        <Field label={c.slug}>
          <input
            name="slug"
            defaultValue={product.slug}
            required
            maxLength={120}
            pattern="[a-z0-9-]+"
          />
        </Field>
        <Field label={c.edition}>
          <select name="editionLanguage" defaultValue={product.editionLanguage}>
            {(['pt', 'en', 'es', 'fr'] as StoreLocale[]).map((lang) => (
              <option value={lang} key={lang}>
                {editionName(lang, lang)}
              </option>
            ))}
          </select>
        </Field>
        <Field label={c.titleLabel}>
          <input name="title" defaultValue={product.title} required maxLength={200} />
        </Field>
        <Field label={c.subtitle}>
          <input name="subtitle" defaultValue={product.subtitle} maxLength={240} />
        </Field>
        <Field label={c.cover} wide>
          <input name="coverSrc" defaultValue={product.coverSrc} required maxLength={300} />
        </Field>
        <Field label={c.price}>
          <input
            type="number"
            name="price"
            defaultValue={product.unitAmountMinor / 100}
            min={0.01}
            step={0.01}
            required
          />
        </Field>
        <Field label={c.weight}>
          <input
            type="number"
            name="weight"
            defaultValue={product.weightGrams ?? ''}
            min={1}
            max={1950}
            step={1}
          />
        </Field>
        <Field label={c.status}>
          <select name="status" defaultValue={product.status}>
            <option value="draft">{c.draft}</option>
            <option value="active">{c.active}</option>
            <option value="paused">{c.paused}</option>
          </select>
        </Field>
        <Field label={c.saleKind}>
          <select name="saleKind" defaultValue={product.saleKind}>
            <option value="stock">{c.stockType}</option>
            <option value="preorder">{c.preorder}</option>
          </select>
        </Field>
        <Field label={c.dispatchDays}>
          <input
            type="number"
            name="days"
            min={1}
            max={30}
            step={1}
            required
            defaultValue={product.dispatchBusinessDays}
          />
        </Field>
        <Field label={`${c.release} (ISO 8601)`}>
          <input name="release" defaultValue={product.preorderReleaseAt ?? ''} />
        </Field>
        <Field label={c.group}>
          <input name="group" defaultValue={product.preorderGroup ?? ''} maxLength={100} />
        </Field>
      </div>
      <label className="store-check">
        <input name="listed" type="checkbox" defaultChecked={product.listed} />
        <span>{c.listed}</span>
      </label>
      <label className="store-check">
        <input name="domestic" type="checkbox" defaultChecked={product.domesticEnabled !== false} />
        <span>{c.domestic}</span>
      </label>
      <label className="store-check">
        <input
          name="inventoryConfirmed"
          type="checkbox"
          defaultChecked={product.inventoryConfirmed}
        />
        <span>{c.stockConfirmed}</span>
      </label>
      <p>
        {c.stock}: <strong>{product.availableQuantity}</strong>
      </p>
      <button className="btn btn--primary store-self-start" type="submit">
        {c.save}
      </button>
    </OperationForm>
  )
}
function InventoryEditor({ product, c, busy, run }: EditorProps & { product: StoreProduct }) {
  return (
    <OperationForm
      busy={busy}
      run={run}
      reset
      action={(form, operationId) =>
        adminAdjustInventory({
          sku: product.sku,
          delta: number(form, 'delta'),
          reason: value(form, 'reason'),
          operationId,
        })
      }
    >
      <h3>{c.inventory}</h3>
      <div className="store-grid">
        <Field label={c.delta}>
          <input type="number" name="delta" step={1} min={-100000} max={100000} required />
        </Field>
        <Field label={c.reason}>
          <input name="reason" required minLength={5} maxLength={500} />
        </Field>
      </div>
      <button className="btn btn--secondary store-self-start" type="submit">
        {c.inventory}
      </button>
    </OperationForm>
  )
}
function PolicyEditor({ policy, c, busy, run }: EditorProps & { policy: StorePolicy }) {
  const sender = policy.senderAddress
  return (
    <OperationForm
      busy={busy}
      run={run}
      action={(form) =>
        adminSavePolicy({
          ...policy,
          publicationStatus: value(form, 'publicationStatus') as StorePolicy['publicationStatus'],
          checkoutEnabled: checked(form, 'checkoutEnabled'),
          legalReady: checked(form, 'legalReady'),
          acceptsAudience: checked(form, 'audience'),
          termsVersion: value(form, 'terms') || null,
          privacyVersion: value(form, 'privacy') || null,
          senderAddress: value(form, 'senderName')
            ? {
                recipientName: value(form, 'senderName'),
                line1: value(form, 'senderLine1'),
                line2: value(form, 'senderLine2'),
                postalCode: value(form, 'senderPostal'),
                city: value(form, 'senderCity'),
                country: 'PT',
                ...(value(form, 'senderPhone') ? { phone: value(form, 'senderPhone') } : {}),
              }
            : null,
          shipping: {
            ...policy.shipping,
            confirmed: checked(form, 'shippingConfirmed'),
            tariffValidUntil: value(form, 'tariffUntil'),
            packagingCostMinor: minor(form, 'packaging'),
            packagingWeightGrams: nullableNumber(form, 'packagingWeight'),
            maxBooksPerParcel: nullableNumber(form, 'parcelBooks'),
            marginMinor: minor(form, 'margin'),
            freeShippingThresholdMinor: minor(form, 'threshold'),
            registered: checked(form, 'registered'),
            registeredSupplementMinor: minor(form, 'supplement'),
          },
        })
      }
    >
      <div className="store-grid">
        <Field label={c.status}>
          <select name="publicationStatus" defaultValue={policy.publicationStatus}>
            <option value="draft">{c.draft}</option>
            <option value="published">{c.published}</option>
          </select>
        </Field>
        <Field label={c.termsVersion}>
          <input name="terms" defaultValue={policy.termsVersion ?? ''} maxLength={120} />
        </Field>
        <Field label={c.privacyVersion}>
          <input name="privacy" defaultValue={policy.privacyVersion ?? ''} maxLength={120} />
        </Field>
      </div>
      <label className="store-check">
        <input name="checkoutEnabled" type="checkbox" defaultChecked={policy.checkoutEnabled} />
        <span>{c.checkoutEnabled}</span>
      </label>
      <label className="store-check">
        <input name="legalReady" type="checkbox" defaultChecked={policy.legalReady} />
        <span>{c.legalReady}</span>
      </label>
      <label className="store-check">
        <input name="audience" type="checkbox" defaultChecked={policy.acceptsAudience} />
        <span>{c.audienceEnabled}</span>
      </label>
      <h3>{c.sender}</h3>
      <div className="store-grid">
        <Field label={c.name}>
          <input name="senderName" defaultValue={sender?.recipientName ?? ''} maxLength={120} />
        </Field>
        <Field label={c.phone}>
          <input name="senderPhone" type="tel" defaultValue={sender?.phone ?? ''} maxLength={30} />
        </Field>
        <Field label={c.line1} wide>
          <input name="senderLine1" defaultValue={sender?.line1 ?? ''} maxLength={200} />
        </Field>
        <Field label={c.line2} wide>
          <input name="senderLine2" defaultValue={sender?.line2 ?? ''} maxLength={200} />
        </Field>
        <Field label={c.postal}>
          <input
            name="senderPostal"
            defaultValue={sender?.postalCode ?? ''}
            pattern="[0-9]{4}-[0-9]{3}"
          />
        </Field>
        <Field label={c.city}>
          <input name="senderCity" defaultValue={sender?.city ?? ''} maxLength={120} />
        </Field>
      </div>
      <h3>CTT · Editorial · 2 kg</h3>
      <div className="store-grid">
        <Field label={c.tariffUntil}>
          <input
            type="date"
            name="tariffUntil"
            required
            defaultValue={policy.shipping.tariffValidUntil}
          />
        </Field>
        <Field label={c.packagingPrice}>
          <input
            type="number"
            name="packaging"
            min={0}
            step={0.01}
            required
            defaultValue={policy.shipping.packagingCostMinor / 100}
          />
        </Field>
        <Field label={c.packagingWeight}>
          <input
            type="number"
            name="packagingWeight"
            min={1}
            max={1999}
            step={1}
            defaultValue={policy.shipping.packagingWeightGrams ?? ''}
          />
        </Field>
        <Field label={c.parcelBooks}>
          <input
            type="number"
            name="parcelBooks"
            min={1}
            max={100}
            step={1}
            defaultValue={policy.shipping.maxBooksPerParcel ?? ''}
          />
        </Field>
        <Field label={c.margin}>
          <input
            type="number"
            name="margin"
            readOnly
            min={0}
            step={0.01}
            required
            defaultValue={policy.shipping.marginMinor / 100}
          />
        </Field>
        <Field label={c.threshold}>
          <input
            type="number"
            name="threshold"
            readOnly
            min={0}
            step={0.01}
            required
            defaultValue={policy.shipping.freeShippingThresholdMinor / 100}
          />
        </Field>
        <Field label={c.supplement}>
          <input
            type="number"
            name="supplement"
            min={0}
            step={0.01}
            required
            defaultValue={policy.shipping.registeredSupplementMinor / 100}
          />
        </Field>
      </div>
      <label className="store-check">
        <input name="registered" type="checkbox" defaultChecked={policy.shipping.registered} />
        <span>{c.registeredMail}</span>
      </label>
      <label className="store-check">
        <input
          name="shippingConfirmed"
          type="checkbox"
          defaultChecked={policy.shipping.confirmed}
        />
        <span>{c.shippingConfirmed}</span>
      </label>
      <button className="btn btn--primary store-self-start" type="submit">
        {c.save}
      </button>
    </OperationForm>
  )
}
function DestinationEditor({
  destination,
  products,
  c,
  busy,
  run,
  locale,
}: EditorProps & {
  destination?: AmazonDestination
  products: StoreProduct[]
  locale: StoreLocale
}) {
  const [verified, setVerified] = useState(destination?.verified ?? false)
  return (
    <div
      onChange={(event) => {
        if (
          (event.target instanceof HTMLInputElement && event.target.name !== 'verified') ||
          event.target instanceof HTMLSelectElement
        )
          setVerified(false)
      }}
    >
      <OperationForm
        busy={busy}
        run={run}
        action={(form) =>
          adminSaveAmazonDestination({
            id: value(form, 'id'),
            sku: value(form, 'sku'),
            country: value(form, 'country').toUpperCase(),
            url: value(form, 'url'),
            editionTitle: value(form, 'title'),
            verified: checked(form, 'verified'),
          })
        }
      >
        <div className="store-grid">
          <Field label="ID">
            <input
              name="id"
              required
              defaultValue={destination?.id ?? ''}
              readOnly={!!destination}
              maxLength={160}
            />
          </Field>
          <Field label={c.edition}>
            <select name="sku" defaultValue={destination?.sku ?? ''} required>
              <option value="" disabled>
                —
              </option>
              {products.map((product) => (
                <option key={product.sku} value={product.sku}>
                  {product.sku} · {editionName(product.editionLanguage, locale)}
                </option>
              ))}
            </select>
          </Field>
          <Field label={`${c.country} (ISO)`}>
            <input
              name="country"
              defaultValue={destination?.country ?? ''}
              required
              minLength={2}
              maxLength={2}
              pattern="[A-Za-z]{2}"
            />
          </Field>
          <Field label={c.titleLabel}>
            <input
              name="title"
              defaultValue={destination?.editionTitle ?? ''}
              required
              maxLength={200}
            />
          </Field>
          <Field label="URL Amazon" wide>
            <input
              name="url"
              type="url"
              pattern="https://.*"
              defaultValue={destination?.url ?? ''}
              required
              maxLength={1000}
            />
          </Field>
        </div>
        <label className="store-check">
          <input
            name="verified"
            type="checkbox"
            checked={verified}
            onChange={(event) => setVerified(event.target.checked)}
          />
          <span>{c.verified}</span>
        </label>
        <button className="btn btn--primary store-self-start" type="submit">
          {c.save}
        </button>
      </OperationForm>
    </div>
  )
}
function ShipmentEditor({
  order,
  shipment,
  c,
  locale,
  busy,
  run,
}: EditorProps & { order: StoreOrder; shipment: StoreShipment; locale: StoreLocale }) {
  const operational =
    order.paymentStatus === 'paid' && !['on_hold', 'cancelled'].includes(order.fulfillmentStatus)
  return (
    <div className="store-shipment store-stack">
      <h3>
        {c.shipment} · {shipment.id.slice(0, 8)}
      </h3>
      <p>{fulfillmentLabel(shipment.status, c)}</p>
      <ul>
        {shipment.allocations.map((line) => (
          <li key={line.sku}>
            {line.sku} × {line.quantity}
          </li>
        ))}
      </ul>
      {shipment.shippedAt && <p>{storeDate(shipment.shippedAt, locale)}</p>}
      {shipment.trackingCode && (
        <p>
          {c.tracking}: {shipment.trackingCode}
        </p>
      )}
      {shipment.actualPostageMinor !== null && (
        <p>
          {c.postage}: {storeMoney(shipment.actualPostageMinor, locale)}
        </p>
      )}
      {shipment.actualPackagingMinor !== null && (
        <p>
          {c.packaging}: {storeMoney(shipment.actualPackagingMinor, locale)}
        </p>
      )}
      {operational && shipment.status === 'awaiting_supply' && (
        <OperationForm
          busy={busy}
          run={run}
          action={(_, operationId) =>
            adminPrepareShipment({ shipmentId: shipment.id, operationId })
          }
        >
          <label className="store-check">
            <input type="checkbox" required />
            <span>{c.prepareCheck}</span>
          </label>
          <button className="btn btn--secondary store-self-start" type="submit">
            {c.prepare}
          </button>
        </OperationForm>
      )}
      {operational && shipment.status === 'preparing' && (
        <OperationForm
          busy={busy}
          run={run}
          action={(form, operationId) =>
            adminDispatchShipment({
              shipmentId: shipment.id,
              operationId,
              trackingCode: value(form, 'tracking') || undefined,
              trackingUrl: value(form, 'trackingUrl') || undefined,
              actualPostageMinor: minor(form, 'postage'),
              actualPackagingMinor: minor(form, 'packaging'),
            })
          }
        >
          <div className="store-grid">
            <Field label={`${c.tracking} (${c.optional})`}>
              <input name="tracking" maxLength={120} />
            </Field>
            <Field label={`${c.trackingLink} URL (${c.optional})`}>
              <input name="trackingUrl" type="url" pattern="https://.*" maxLength={1000} />
            </Field>
            <Field label={c.postage}>
              <input name="postage" type="number" min={0} step={0.01} required />
            </Field>
            <Field label={c.packaging}>
              <input name="packaging" type="number" min={0} step={0.01} required />
            </Field>
          </div>
          <label className="store-check">
            <input type="checkbox" required />
            <span>{c.dispatchCheck}</span>
          </label>
          <button className="btn btn--primary store-self-start" type="submit">
            {c.dispatchAction}
          </button>
        </OperationForm>
      )}
      {operational && shipment.status === 'shipped' && (
        <OperationForm
          busy={busy}
          run={run}
          action={(_, operationId) =>
            adminDeliverShipment({ shipmentId: shipment.id, operationId })
          }
        >
          <label className="store-check">
            <input type="checkbox" required />
            <span>{c.deliveredCheck}</span>
          </label>
          <button className="btn btn--secondary store-self-start" type="submit">
            {c.deliverAction}
          </button>
        </OperationForm>
      )}
    </div>
  )
}
export function StoreManagement({
  operations,
  locale,
}: {
  operations: StoreOperations
  locale: StoreLocale
}) {
  const c = storeCopy(locale),
    router = useRouter(),
    [busy, start] = useTransition(),
    [error, setError] = useState(''),
    [notice, setNotice] = useState(''),
    [query, setQuery] = useState('')
  const run: Run = (action, success = c.saved, after) => {
    setError('')
    setNotice('')
    start(async () => {
      try {
        const result = await action()
        if (!result.ok) {
          setError(storeError(result.code, c))
          return
        }
        setNotice(
          success +
            (result.data && typeof result.data === 'object' && 'queued' in result.data
              ? ` ${String(result.data.queued)}`
              : ''),
        )
        after?.()
        router.refresh()
      } catch {
        setError(c.unavailable)
      }
    })
  }
  const editors = { c, busy, run },
    orders = operations.orders.filter((order) =>
      `${order.reference} ${order.name} ${order.email}`
        .toLocaleLowerCase(locale)
        .includes(query.trim().toLocaleLowerCase(locale)),
    )
  const draft: StoreProduct = {
    sku: '',
    bookCode: '',
    slug: '',
    title: '',
    subtitle: '',
    editionLanguage: 'pt',
    coverSrc: '',
    unitAmountMinor: 1000,
    currency: 'EUR',
    saleKind: 'stock',
    status: 'draft',
    listed: false,
    domesticEnabled: false,
    revision: 1,
    weightGrams: null,
    inventoryConfirmed: false,
    availableQuantity: 0,
    dispatchBusinessDays: 5,
    preorderReleaseAt: null,
    preorderGroup: null,
  }
  return (
    <StorePage>
      <div className="store-heading">
        <p className="store-eyebrow">NerLev · Baxhen</p>
        <h1>{c.management}</h1>
        <p>{c.adminHint}</p>
      </div>
      {error && <StoreNotice error>{error}</StoreNotice>}
      {notice && <StoreNotice>{notice}</StoreNotice>}
      <div className="store-admin store-stack store-stack--lg">
        <section className="store-panel store-stack">
          <h2>{c.orders}</h2>
          <p>{c.recent.replace('{count}', String(operations.recentLimit))}</p>
          <Field label={c.search}>
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
          </Field>
          {orders.length ? (
            orders.map((order) => (
              <details className="store-details" key={order.id}>
                <summary>
                  {order.reference} · {order.name} · {c[order.paymentStatus]} ·{' '}
                  {fulfillmentLabel(order.fulfillmentStatus, c)}
                </summary>
                <div className="store-stack">
                  <p>{order.email}</p>
                  <AddressBlock address={order.address} />
                  <p>
                    {c.total}: {storeMoney(order.quote.totalMinor, locale)}
                  </p>
                  {order.shipments.map((shipment) => (
                    <ShipmentEditor
                      key={shipment.id}
                      {...editors}
                      locale={locale}
                      order={order}
                      shipment={shipment}
                    />
                  ))}
                </div>
              </details>
            ))
          ) : (
            <p>{c.noOrders}</p>
          )}
        </section>
        <section className="store-panel store-stack">
          <h2>{c.products}</h2>
          {operations.products.map((product) => (
            <details
              className="store-details"
              key={`${product.sku}-${product.revision}-${product.availableQuantity}`}
            >
              <summary>
                {product.sku} · {product.title} · {c.stock}: {product.availableQuantity}
              </summary>
              <div className="store-stack store-stack--lg">
                <ProductEditor {...editors} product={product} />
                <InventoryEditor {...editors} product={product} />
              </div>
            </details>
          ))}
          <details className="store-details">
            <summary>{c.newEdition}</summary>
            <ProductEditor {...editors} product={draft} />
          </details>
        </section>
        <details className="store-panel store-details" key={operations.policy.revision}>
          <summary>{c.policy}</summary>
          <PolicyEditor {...editors} policy={operations.policy} />
        </details>
        <section className="store-panel store-stack">
          <h2>{c.amazon}</h2>
          {operations.amazonDestinations?.map((destination) => (
            <details
              className="store-details"
              key={`${destination.id}-${destination.url}-${destination.verified}`}
            >
              <summary>
                {destination.sku} · {destination.country} · {destination.editionTitle}
              </summary>
              <DestinationEditor
                {...editors}
                locale={locale}
                destination={destination}
                products={operations.products}
              />
            </details>
          ))}
          <details className="store-details">
            <summary>{c.newDestination}</summary>
            <DestinationEditor {...editors} locale={locale} products={operations.products} />
          </details>
        </section>
        <section className="store-panel store-stack">
          <h2>{c.news}</h2>
          {operations.audience && (
            <p>
              {c.subscribers}: {operations.audience.subscribers} · {c.pendingSubscribers}:{' '}
              {operations.audience.pending} · {c.suggestions}: {operations.audience.suggestions}
            </p>
          )}
          <OperationForm
            {...editors}
            reset
            success={`${c.queued}:`}
            action={(form, operationId) =>
              adminQueueNewsletter({
                subject: value(form, 'subject'),
                message: value(form, 'message'),
                locale: value(form, 'locale') as StoreLocale,
                operationId,
              })
            }
          >
            <Field label={c.subject}>
              <input name="subject" required minLength={3} maxLength={160} />
            </Field>
            <Field label={c.language}>
              <select name="locale" defaultValue={locale}>
                {(['pt', 'en', 'es', 'fr'] as StoreLocale[]).map((lang) => (
                  <option key={lang} value={lang}>
                    {editionName(lang, locale)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={c.message}>
              <textarea name="message" required minLength={10} maxLength={10000} rows={8} />
            </Field>
            <label className="store-check">
              <input type="checkbox" required />
              <span>{c.queueCheck}</span>
            </label>
            <button className="btn btn--primary store-self-start" type="submit">
              {c.queue}
            </button>
          </OperationForm>
        </section>
      </div>
    </StorePage>
  )
}

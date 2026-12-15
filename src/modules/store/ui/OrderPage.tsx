import Link from 'next/link'
import type { PublicStoreOrder, StoreLocale } from '../domain/types'
import { editionName, storeCopy, storeDate, storeMoney, type StoreCopy } from '../content/copy'
import { AddressBlock, safeTrackingUrl, StoreNotice, StorePage } from './shared'

export function fulfillmentLabel(status: PublicStoreOrder['fulfillmentStatus'], c: StoreCopy) {
  return status === 'preparing' ? c.preparingShipment : c[status]
}
export function StoreOrderPage({ order }: { order: PublicStoreOrder }) {
  const locale: StoreLocale = order.locale,
    c = storeCopy(locale)
  return (
    <StorePage>
      <div className="store-heading">
        <p className="store-eyebrow">
          {c.reference}: {order.reference}
        </p>
        <h1>{c.track}</h1>
        <p className="store-lead">{fulfillmentLabel(order.fulfillmentStatus, c)}</p>
        <p>
          {c.payment}: <strong>{c[order.paymentStatus]}</strong>
        </p>
        {['unpaid', 'pending', 'exception'].includes(order.paymentStatus) && (
          <StoreNotice>{c.paymentHint}</StoreNotice>
        )}
      </div>
      <div className="store-checkout-grid">
        <div className="store-stack store-stack--lg">
          <section className="store-panel store-stack">
            <h2>{c.summary}</h2>
            <ul className="store-list">
              {order.quote.lines.map((line) => (
                <li key={line.sku}>
                  <strong lang={line.editionLanguage}>{line.title}</strong> ·{' '}
                  {editionName(line.editionLanguage, locale)} × {line.quantity} ·{' '}
                  {storeMoney(line.unitAmountMinor * line.quantity, locale)}
                </li>
              ))}
            </ul>
            <dl className="store-totals">
              <div>
                <dt>{c.subtotal}</dt>
                <dd>{storeMoney(order.quote.booksSubtotalMinor, locale)}</dd>
              </div>
              <div>
                <dt>{c.shipping}</dt>
                <dd>{storeMoney(order.quote.shippingTotalMinor, locale)}</dd>
              </div>
              <div className="store-total">
                <dt>{c.total}</dt>
                <dd>{storeMoney(order.quote.totalMinor, locale)}</dd>
              </div>
            </dl>
          </section>
          {order.shipments.map((shipment, index) => {
            const tracking = safeTrackingUrl(shipment.trackingUrl)
            return (
              <section className="store-panel store-stack" key={shipment.id}>
                <h2>
                  {c.shipment} {index + 1}
                </h2>
                <p className="store-stock">{fulfillmentLabel(shipment.status, c)}</p>
                <ul>
                  {shipment.allocations.map((line) => {
                    const edition = order.quote.lines.find((item) => item.sku === line.sku)
                    return (
                      <li key={line.sku}>
                        {edition?.title ?? line.sku} ·{' '}
                        {edition ? editionName(edition.editionLanguage, locale) : ''} ×{' '}
                        {line.quantity}
                      </li>
                    )
                  })}
                </ul>
                {!['shipped', 'delivered', 'cancelled'].includes(shipment.status) && (
                  <p className="store-muted">
                    {shipment.saleKind === 'preorder'
                      ? c.preorderHint
                      : c.dispatch.replace('{days}', String(shipment.dispatchBusinessDays))}
                  </p>
                )}
                {shipment.shippedAt && (
                  <p>
                    {c.shipped}: {storeDate(shipment.shippedAt, locale)}
                  </p>
                )}
                {shipment.deliveredAt && (
                  <p>
                    {c.delivered}: {storeDate(shipment.deliveredAt, locale)}
                  </p>
                )}
                {shipment.trackingCode && (
                  <p>
                    {c.tracking}: <strong>{shipment.trackingCode}</strong>
                  </p>
                )}
                {tracking && (
                  <a
                    className="btn btn--secondary store-self-start"
                    href={tracking}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {c.trackingLink} ↗
                  </a>
                )}
              </section>
            )
          })}
        </div>
        <aside className="store-panel store-stack store-self-start">
          <h2>{c.address}</h2>
          <AddressBlock address={order.address} />
          <p>{order.email}</p>
          <Link href={`/${locale}/ajuda`}>{c.help}</Link>
        </aside>
      </div>
    </StorePage>
  )
}

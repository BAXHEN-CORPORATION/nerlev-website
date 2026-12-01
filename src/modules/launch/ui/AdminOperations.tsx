'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import type { Locale } from '@/lib/i18n/routing'
import type {
  ActionResult,
  AdminCommerceOverview,
  FulfillmentBatchView,
  PublicPickupPoint,
  StoredOrder,
} from '@/modules/commerce/domain/types'
import {
  allocateOrderToBatch,
  changeOrderPickupPoint,
  confirmBatchReceived,
  createFulfillmentBatch,
  getAdminCommerceOverview,
  markOrderReady,
  runCommerceMaintenance,
  retryFailedCommerceJobs,
} from '@/modules/commerce/actions'
import { launchCopy, money } from '../content/copy'
import { operationsCopy } from '../content/operations-copy'
import { jobCopy } from '../content/job-copy'

type Operation = () => Promise<ActionResult<unknown>>
export function AdminOperations({
  locale,
  initial,
  points,
}: {
  locale: Locale
  initial: ActionResult<AdminCommerceOverview>
  points: PublicPickupPoint[]
}) {
  const c = launchCopy(locale),
    t = operationsCopy(locale),
    j = jobCopy(locale),
    router = useRouter()
  const [overview, setOverview] = useState(initial),
    [query, setQuery] = useState(''),
    [notice, setNotice] = useState(''),
    [error, setError] = useState(''),
    [reopened, setReopened] = useState<{
      stripeEventsReopened: number
      notificationsReopened: number
    } | null>(null),
    [pending, start] = useTransition()
  const refresh = async () => {
    const result = await getAdminCommerceOverview()
    setOverview(result)
    return result.ok
  }
  const run = (operation: Operation, message = t.changed) => {
    setError('')
    setNotice('')
    start(async () => {
      try {
        const result = await operation()
        if (!result.ok) {
          setError(result.code === 'unauthorized' ? t.restricted : c.genericError)
          return
        }
        setNotice(message)
        if (!(await refresh())) setError(c.unavailable)
      } catch {
        setError(c.unavailable)
      }
    })
  }
  const data = overview.ok ? overview.data : null
  const stats = data?.stats
  const statItems = stats
    ? [
        [t.totalOrders, stats.totalOrders],
        [t.paid, stats.paidOrders],
        [t.pending, stats.pendingOrders],
        [t.readyOrders, stats.readyOrders],
        [t.delivered, stats.deliveredOrders],
        [t.copies, stats.paidCopies],
        [t.gross, money(stats.confirmedGrossMinor, locale)],
        [t.refunds, money(stats.refundedAmountMinor, locale)],
        [t.events, stats.openStripeEvents],
        [t.notifications, stats.failedNotifications],
        [j.exhaustedEvents, stats.exhaustedStripeEvents],
        [j.exhaustedNotifications, stats.exhaustedNotifications],
      ]
    : []
  const orders =
    data?.orders.filter((order) =>
      `${order.reference} ${order.collectorName} ${order.email}`
        .toLocaleLowerCase(locale)
        .includes(query.trim().toLocaleLowerCase(locale)),
    ) ?? []
  return (
    <div className="stack stack--lg operations">
      <div className="row">
        <span className="eyebrow">NerLev · Baxhen</span>
        <a className="link-btn" href={`/${locale}/igreja/entregas`}>
          {t.delivery}
        </a>
        <button
          className="link-btn"
          type="button"
          disabled={pending}
          onClick={() =>
            start(async () => {
              try {
                await fetch('/api/cms/users/logout', { method: 'POST', credentials: 'same-origin' })
                router.refresh()
              } catch {
                setError(c.genericError)
              }
            })
          }
        >
          {c.logout}
        </button>
      </div>
      <h1 id="h1">{t.title}</h1>
      <div className="row">
        <button
          className="btn btn--secondary"
          type="button"
          disabled={pending}
          onClick={() => {
            setError('')
            start(async () => {
              try {
                if (!(await refresh())) setError(c.unavailable)
              } catch {
                setError(c.unavailable)
              }
            })
          }}
        >
          {pending ? c.submitting : t.refresh}
        </button>
        <Link className="link-btn" href="/admin">
          CMS
        </Link>
      </div>
      {error && (
        <p className="notice notice--error" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="notice notice--success" role="status">
          {notice}
        </p>
      )}
      {!data ? (
        <div className="notice notice--error">
          <p>{c.unavailable}</p>
        </div>
      ) : (
        <>
          <dl className="operations-stats">
            {statItems.map(([label, value]) => (
              <div className="panel stack stack--sm" key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="small muted">{t.recent.replace('{count}', String(data.recentLimit))}</p>
          <section className="panel stack stack--lg">
            <h2>{t.batches}</h2>
            <p>{t.stockNote}</p>
            <form
              className="operations-create"
              onSubmit={(event) => {
                event.preventDefault()
                const form = new FormData(event.currentTarget)
                run(() =>
                  createFulfillmentBatch({
                    pointKey: String(form.get('pointKey') ?? ''),
                    quantity: Number(form.get('quantity')),
                    source:
                      form.get('source') === 'alternative_procurement'
                        ? 'alternative_procurement'
                        : 'local_print',
                  }),
                )
              }}
            >
              <label className="field">
                {c.pickup}
                <select className="select" name="pointKey" required defaultValue="">
                  <option value="" disabled>
                    {c.pointChoose}
                  </option>
                  {points.map((point) => (
                    <option value={point.key} key={point.key}>
                      {point.name} · {point.city}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                {c.quantity}
                <input
                  className="input"
                  type="number"
                  name="quantity"
                  min={1}
                  max={100000}
                  step={1}
                  required
                />
              </label>
              <label className="field">
                {t.source}
                <select className="select" name="source">
                  <option value="local_print">{t.local}</option>
                  <option value="alternative_procurement">{t.alternative}</option>
                </select>
              </label>
              <button className="btn btn--primary" type="submit" disabled={pending}>
                {t.create}
              </button>
            </form>
            {data.batches.length ? (
              <div className="operations-batches">
                {data.batches.map((batch) => (
                  <article className="operations-batch stack" key={batch.id}>
                    <h3>
                      {t.batch} · {batch.id.slice(0, 8)}
                    </h3>
                    <p>
                      {points.find((point) => point.key === batch.pointKey)?.name ?? batch.pointKey}
                    </p>
                    <dl className="dl">
                      <div>
                        <dt>{c.quantity}</dt>
                        <dd>{batch.quantity}</dd>
                      </div>
                      <div>
                        <dt>{t.allocated}</dt>
                        <dd>{batch.allocatedQuantity}</dd>
                      </div>
                      <div>
                        <dt>{t.source}</dt>
                        <dd>{batch.source === 'local_print' ? t.local : t.alternative}</dd>
                      </div>
                      <div>
                        <dt>{t.status}</dt>
                        <dd>{batch.status === 'received' ? t.received : t[batch.status]}</dd>
                      </div>
                    </dl>
                    {batch.status !== 'received' && batch.status !== 'cancelled' && (
                      <form
                        className="stack"
                        onSubmit={(event) => {
                          event.preventDefault()
                          run(() => confirmBatchReceived({ batchId: batch.id }))
                        }}
                      >
                        <label className="check">
                          <input type="checkbox" required />
                          <span>{t.receiveCheck}</span>
                        </label>
                        <button className="btn btn--secondary" type="submit" disabled={pending}>
                          {t.receive}
                        </button>
                      </form>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <p>{t.noData}</p>
            )}
          </section>
          <section className="stack stack--lg">
            <h2>{t.orders}</h2>
            <label className="field">
              {t.search}
              <input
                className="input"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                autoComplete="off"
              />
            </label>
            {orders.length ? (
              orders.map((order) => (
                <OrderOperations
                  key={order.id}
                  order={order}
                  batches={data.batches}
                  points={points}
                  locale={locale}
                  pending={pending}
                  run={run}
                />
              ))
            ) : (
              <p>{t.noData}</p>
            )}
          </section>
          <section className="panel stack">
            <h2>{t.maintenance}</h2>
            <p>{t.maintenanceHint}</p>
            <button
              className="btn btn--secondary"
              type="button"
              disabled={pending}
              onClick={() => run(runCommerceMaintenance, t.maintenanceDone)}
            >
              {pending ? c.submitting : t.maintenance}
            </button>
            <form
              className="stack"
              onSubmit={(event) => {
                event.preventDefault()
                setError('')
                setReopened(null)
                start(async () => {
                  try {
                    const result = await retryFailedCommerceJobs()
                    if (!result.ok) {
                      setError(result.code === 'unauthorized' ? t.restricted : c.unavailable)
                      return
                    }
                    setReopened(result.data)
                    if (!(await refresh())) setError(c.unavailable)
                  } catch {
                    setError(c.unavailable)
                  }
                })
              }}
            >
              <h3>{j.retry}</h3>
              <p>{j.hint}</p>
              <label className="check">
                <input type="checkbox" required />
                <span>{j.check}</span>
              </label>
              <button className="btn btn--secondary" type="submit" disabled={pending}>
                {pending ? c.submitting : j.retry}
              </button>
            </form>
            {reopened && (
              <div className="notice notice--success" role="status">
                <div className="stack">
                  <p>{j.done}</p>
                  <p>
                    {j.events}: {reopened.stripeEventsReopened} · {j.notifications}:{' '}
                    {reopened.notificationsReopened}
                  </p>
                </div>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}

function OrderOperations({
  order,
  batches,
  points,
  locale,
  pending,
  run,
}: {
  order: StoredOrder
  batches: FulfillmentBatchView[]
  points: PublicPickupPoint[]
  locale: Locale
  pending: boolean
  run: (operation: Operation, message?: string) => void
}) {
  const c = launchCopy(locale),
    t = operationsCopy(locale)
  const eligible = batches.filter(
    (batch) => batch.pointKey === order.pickupPointKey && batch.status !== 'cancelled',
  )
  const allocated = eligible.filter((batch) => batch.orderIds.includes(order.id))
  const readyBatches = allocated.filter((batch) => batch.status === 'received')
  const mutable =
    order.paymentStatus === 'paid' &&
    !['delivered', 'cancelled', 'on_hold'].includes(order.fulfillmentStatus)
  const payment =
    order.paymentStatus === 'paid'
      ? t.paidStatus
      : order.paymentStatus === 'pending'
        ? t.paymentPending
        : t[order.paymentStatus]
  const fulfillment =
    order.fulfillmentStatus === 'ready'
      ? t.readyStatus
      : order.fulfillmentStatus === 'delivered'
        ? t.deliveredStatus
        : t[order.fulfillmentStatus]
  return (
    <details className="panel operations-order">
      <summary>
        <strong>{order.reference}</strong>
        <span>{order.collectorName}</span>
        <span>
          {order.quantity} × {money(order.unitAmountMinor, locale)}
        </span>
        <span>
          {payment} · {fulfillment}
        </span>
        <span className="link-btn">{t.details}</span>
      </summary>
      <div className="stack stack--lg">
        <p>
          <a href={`mailto:${order.email}`}>{order.email}</a>
        </p>
        <p>
          {order.pickupPoint.name} · {order.pickupPoint.address.line1}
        </p>
        <p className="small muted">
          {new Intl.DateTimeFormat(locale, {
            dateStyle: 'medium',
            timeStyle: 'short',
            timeZone: 'Europe/Lisbon',
          }).format(new Date(order.createdAt))}{' '}
          · {c.total}: {money(order.totalAmountMinor, locale)}
        </p>
        {mutable && (
          <div className="operations-order-actions">
            <form
              className="stack"
              onSubmit={(event) => {
                event.preventDefault()
                const form = new FormData(event.currentTarget)
                run(() =>
                  allocateOrderToBatch({
                    orderId: order.id,
                    batchId: String(form.get('batchId') ?? ''),
                  }),
                )
              }}
            >
              <label className="field">
                {t.selectBatch}
                <select className="select" name="batchId" required defaultValue="">
                  <option value="" disabled>
                    {t.batch}
                  </option>
                  {eligible.map((batch) => (
                    <option value={batch.id} key={batch.id}>
                      {batch.id.slice(0, 8)} · {t.allocated}: {batch.allocatedQuantity}/
                      {batch.quantity}
                      {batch.orderIds.includes(order.id) ? ' ✓' : ''}
                    </option>
                  ))}
                </select>
              </label>
              <button
                className="btn btn--secondary"
                type="submit"
                disabled={pending || !eligible.length}
              >
                {t.allocate}
              </button>
            </form>
            {readyBatches.length > 0 && order.fulfillmentStatus !== 'ready' && (
              <form
                className="stack"
                onSubmit={(event) => {
                  event.preventDefault()
                  const form = new FormData(event.currentTarget)
                  run(() =>
                    markOrderReady({
                      orderId: order.id,
                      batchId: String(form.get('batchId') ?? ''),
                    }),
                  )
                }}
              >
                <label className="field">
                  {t.batch}
                  <select className="select" name="batchId" required>
                    {readyBatches.map((batch) => (
                      <option value={batch.id} key={batch.id}>
                        {batch.id.slice(0, 8)} · {t.received}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="check">
                  <input type="checkbox" required />
                  <span>{t.readyCheck}</span>
                </label>
                <button className="btn btn--primary" type="submit" disabled={pending}>
                  {t.ready}
                </button>
              </form>
            )}
            <form
              className="stack"
              onSubmit={(event) => {
                event.preventDefault()
                const form = new FormData(event.currentTarget)
                run(() =>
                  changeOrderPickupPoint({
                    orderId: order.id,
                    pointKey: String(form.get('pointKey') ?? ''),
                  }),
                )
              }}
            >
              <label className="field">
                {t.changePoint}
                <select
                  className="select"
                  name="pointKey"
                  required
                  defaultValue={order.pickupPointKey}
                >
                  {points.map((point) => (
                    <option value={point.key} key={point.key}>
                      {point.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="check">
                <input type="checkbox" required />
                <span>{t.pointNote}</span>
              </label>
              <button className="btn btn--secondary" type="submit" disabled={pending}>
                {t.changePoint}
              </button>
            </form>
          </div>
        )}
      </div>
    </details>
  )
}

'use client'

import { useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import type { Locale } from '@/lib/i18n/routing'
import type { ActionResult, OrderView, PickupLookupResult } from '@/modules/commerce/domain/types'
import {
  confirmPickupDelivery,
  getPaymentResult,
  lookupPickupCode,
  requestOrderAccess,
} from '@/modules/commerce/actions'
import { launchCopy, money } from '../content/copy'
import { paymentCopy, paymentFeedback } from '../content/payment-copy'
import { publicSite } from '../content/site'
import { PickupPointCard } from './Offers'
import { ContactLinks } from './ContactLinks'

function stateLabel(order: OrderView, locale: Locale) {
  const c = launchCopy(locale)
  const financial = paymentFeedback(order.paymentStatus, locale)
  if (financial) return financial.title
  if (order.fulfillmentStatus === 'delivered') return c.delivered
  if (order.fulfillmentStatus === 'cancelled') return c.cancelled
  if (order.fulfillmentStatus === 'on_hold') return paymentCopy(locale).hold
  if (order.fulfillmentStatus === 'ready') return c.ready
  return c.preparing
}

export function OrderDetails({ order, locale }: { order: OrderView; locale: Locale }) {
  const c = launchCopy(locale),
    ready = order.paymentStatus === 'paid' && order.fulfillmentStatus === 'ready',
    closed =
      order.fulfillmentStatus === 'delivered' ||
      order.fulfillmentStatus === 'cancelled' ||
      order.paymentStatus === 'refunded'
  const feedback = paymentFeedback(order.paymentStatus, locale)
  const description =
    feedback?.text ??
    (order.fulfillmentStatus === 'on_hold'
      ? paymentCopy(locale).holdText
      : ready
        ? c.appointment
        : c.paidNotReady)
  return (
    <div className="stack stack--lg">
      <div className={`status ${ready ? 'status--ok' : 'status--wait'}`}>
        <span className="chip chip--interest">{stateLabel(order, locale)}</span>
        <h1 id="h1">{stateLabel(order, locale)}</h1>
        <p className="ref">
          {c.reference}: {order.reference}
        </p>
        {(!closed || feedback) && <p className="lead">{description}</p>}
        {order.deliveredAt && (
          <p>
            {new Intl.DateTimeFormat(locale, {
              dateStyle: 'long',
              timeStyle: 'short',
              timeZone: 'Europe/Lisbon',
            }).format(new Date(order.deliveredAt))}
          </p>
        )}
      </div>
      <div className="flow">
        <section className="panel stack">
          <h2>{c.summary}</h2>
          <h3 lang={order.editionLanguage}>{order.bookTitle}</h3>
          <dl className="dl">
            <div>
              <dt>{c.collector}</dt>
              <dd>{order.collectorName}</dd>
            </div>
            <div>
              <dt>{c.quantity}</dt>
              <dd>{order.quantity}</dd>
            </div>
            <div>
              <dt>{c.price}</dt>
              <dd>{money(order.unitAmountMinor, locale)}</dd>
            </div>
            <div className="dl__total">
              <dt>{c.total}</dt>
              <dd>{money(order.totalAmountMinor, locale)}</dd>
            </div>
          </dl>
          <PickupPointCard point={order.pickupPoint} locale={locale} />
        </section>
        <aside className="flow__aside">
          <div className="summary stack">
            <h2>{c.help}</h2>
            <p>
              {c.reference}: {order.reference}
            </p>
            <p>
              <ContactLinks />
            </p>
            <a href={`/${locale}/ajuda`}>{c.help}</a>
          </div>
        </aside>
      </div>
      {ready && order.pickupCode && (
        <section className="pickup-code">
          <h2>{c.pickupCode}</h2>
          <p className="pickup-code__value">{order.pickupCode}</p>
          <p>{c.privateCode}</p>
          <p>{c.appointment}</p>
        </section>
      )}
      {!closed && (
        <section className="panel stack">
          <h2>{c.track}</h2>
          <ol className="order-timeline">
            {[c.paymentConfirmed, c.preparing, c.pickup, c.ready, c.delivered].map(
              (text, index) => (
                <li key={text}>
                  <span>{index + 1}</span>
                  {text}
                </li>
              ),
            )}
          </ol>
          <p className="small">{c.christmasTiming}</p>
        </section>
      )}
    </div>
  )
}

export function PaymentResult({ locale, sessionId }: { locale: Locale; sessionId: string | null }) {
  const c = launchCopy(locale),
    [result, setResult] = useState<ActionResult<OrderView> | null>(null),
    [pending, start] = useTransition()
  useEffect(() => {
    if (!sessionId) return
    let alive = true
    getPaymentResult(sessionId)
      .then((value) => {
        if (alive) setResult(value)
      })
      .catch(() => {
        if (alive) setResult({ ok: false, code: 'unavailable' })
      })
    return () => {
      alive = false
    }
  }, [sessionId])
  const refresh = () => {
    if (!sessionId) return
    start(async () => {
      try {
        setResult(await getPaymentResult(sessionId))
      } catch {
        setResult({ ok: false, code: 'unavailable' })
      }
    })
  }
  return (
    <div className="stack stack--lg">
      {result?.ok ? (
        <>
          <div className="notice notice--info">
            <p>
              {result.data.paymentStatus === 'paid'
                ? c.paymentConfirmed
                : paymentFeedback(result.data.paymentStatus, locale)?.text}
            </p>
          </div>
          <OrderDetails order={result.data} locale={locale} />
        </>
      ) : (
        <div className="status status--wait">
          <h1 id="h1">{sessionId && result === null ? c.paymentPending : c.paymentUnknown}</h1>
          <p className="lead">{c.paymentPendingText}</p>
        </div>
      )}
      <div className="row">
        {sessionId && (
          <button className="btn btn--primary" type="button" onClick={refresh} disabled={pending}>
            {pending ? c.submitting : c.refresh}
          </button>
        )}
        {result?.ok && result.data.trackingPath && (
          <a className="btn btn--primary" href={result.data.trackingPath}>
            {c.track}
          </a>
        )}
        <a className="btn btn--secondary" href={`/${locale}/pedido/recuperar`}>
          {c.recover}
        </a>
        <a className="link-btn" href={`/${locale}/ajuda`}>
          {c.help}
        </a>
      </div>
    </div>
  )
}

export function RecoverOrderForm({ locale }: { locale: Locale }) {
  const c = launchCopy(locale),
    [sent, setSent] = useState(false),
    [failed, setFailed] = useState(false),
    [pending, start] = useTransition()
  return (
    <div className="stack stack--lg">
      <h1 id="h1">{c.recover}</h1>
      <p className="lead">{c.recoverHint}</p>
      {sent ? (
        <div className="notice notice--success" role="status">
          <p>{c.recoverSent}</p>
        </div>
      ) : (
        <form
          className="form panel stack stack--lg"
          onSubmit={(event) => {
            event.preventDefault()
            const data = new FormData(event.currentTarget)
            setFailed(false)
            start(async () => {
              try {
                const result = await requestOrderAccess({
                  email: String(data.get('email') ?? ''),
                  reference: String(data.get('reference') ?? ''),
                  locale,
                })
                if (result.ok) setSent(true)
                else setFailed(true)
              } catch {
                setFailed(true)
              }
            })
          }}
        >
          {failed && (
            <p className="notice notice--error" role="alert">
              {c.genericError}
            </p>
          )}
          <label className="field">
            {c.email}
            <input
              className="input"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
            />
          </label>
          <label className="field">
            {c.reference}
            <input className="input" name="reference" required maxLength={100} />
          </label>
          <button className="btn btn--primary" type="submit" disabled={pending}>
            {pending ? c.submitting : c.recoverSubmit}
          </button>
        </form>
      )}
      <p>
        <ContactLinks />
      </p>
    </div>
  )
}

const deliveryText = {
  pt: {
    password: 'Palavra-passe',
    not_found: 'Código não encontrado.',
    other_point: 'Este código pertence a outro ponto de levantamento.',
    unpaid: 'Pagamento pendente: não entregar.',
    not_ready: 'O pedido ainda não está pronto para levantar.',
    cancelled: 'Pedido cancelado ou reembolsado: não entregar.',
    already_delivered: 'Este pedido já foi entregue.',
    loginError: 'Não foi possível entrar. Confira o email e a palavra-passe.',
  },
  en: {
    password: 'Password',
    not_found: 'Code not found.',
    other_point: 'This code belongs to another collection point.',
    unpaid: 'Payment pending: do not hand over.',
    not_ready: 'The order is not ready to collect.',
    cancelled: 'Order cancelled or refunded: do not hand over.',
    already_delivered: 'This order has already been handed over.',
    loginError: 'Unable to sign in. Check your email and password.',
  },
  es: {
    password: 'Contraseña',
    not_found: 'Código no encontrado.',
    other_point: 'Este código corresponde a otro punto.',
    unpaid: 'Pago pendiente: no entregar.',
    not_ready: 'El pedido todavía no está listo para recoger.',
    cancelled: 'Pedido cancelado o reembolsado: no entregar.',
    already_delivered: 'Este pedido ya se entregó.',
    loginError: 'No se pudo entrar. Revise email y contraseña.',
  },
  fr: {
    password: 'Mot de passe',
    not_found: 'Code introuvable.',
    other_point: 'Ce code appartient à un autre point.',
    unpaid: 'Paiement en attente : ne pas remettre.',
    not_ready: 'La commande n’est pas prête.',
    cancelled: 'Commande annulée ou remboursée : ne pas remettre.',
    already_delivered: 'Cette commande a déjà été remise.',
    loginError: 'Connexion impossible. Vérifiez email et mot de passe.',
  },
}

export function DeliveryConsole({
  locale,
  authenticated,
}: {
  locale: Locale
  authenticated: boolean
}) {
  const c = launchCopy(locale),
    d = deliveryText[locale],
    router = useRouter()
  const [code, setCode] = useState(''),
    [result, setResult] = useState<PickupLookupResult | null>(null),
    [confirmed, setConfirmed] = useState(false),
    [done, setDone] = useState(false),
    [error, setError] = useState(''),
    [pending, start] = useTransition(),
    [operationId, setOperationId] = useState('')
  const lookup = () => {
    setError('')
    setDone(false)
    setConfirmed(false)
    start(async () => {
      try {
        const found = await lookupPickupCode({ code })
        if (found.ok) {
          setResult(found.data)
          setOperationId(crypto.randomUUID())
        } else {
          setResult(null)
          setError(c.deliveryBlocked)
        }
      } catch {
        setResult(null)
        setError(c.genericError)
      }
    })
  }
  if (!authenticated)
    return (
      <div className="stack stack--lg">
        <h1 id="h1">{c.delivery}</h1>
        <p className="lead">{c.restricted}</p>
        <form
          className="form panel stack stack--lg"
          onSubmit={(event) => {
            event.preventDefault()
            const data = new FormData(event.currentTarget)
            setError('')
            start(async () => {
              try {
                const response = await fetch('/api/cms/users/login', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  credentials: 'same-origin',
                  body: JSON.stringify({
                    email: String(data.get('email') ?? ''),
                    password: String(data.get('password') ?? ''),
                  }),
                })
                if (!response.ok) {
                  setError(d.loginError)
                  return
                }
                router.refresh()
              } catch {
                setError(d.loginError)
              }
            })
          }}
        >
          {error && (
            <p className="notice notice--error" role="alert">
              {error}
            </p>
          )}
          <label className="field">
            {c.email}
            <input className="input" type="email" name="email" autoComplete="username" required />
          </label>
          <label className="field">
            {d.password}
            <input
              className="input"
              type="password"
              name="password"
              autoComplete="current-password"
              required
            />
          </label>
          <button className="btn btn--primary" type="submit" disabled={pending}>
            {pending ? c.submitting : c.login}
          </button>
        </form>
      </div>
    )
  return (
    <div className="stack stack--lg">
      <div className="row">
        <span className="eyebrow">NerLev · {c.delivery}</span>
        <button
          className="link-btn"
          type="button"
          onClick={() =>
            start(async () => {
              await fetch('/api/cms/users/logout', { method: 'POST', credentials: 'same-origin' })
              setResult(null)
              router.refresh()
            })
          }
        >
          {c.logout}
        </button>
      </div>
      <h1 id="h1">{c.delivery}</h1>
      <p>{c.restricted}</p>
      <form
        className="form panel stack"
        onSubmit={(event) => {
          event.preventDefault()
          lookup()
        }}
      >
        <label className="field">
          {c.code}
          <input
            className="input pickup-code__value"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            value={code}
            onChange={(event) => {
              setCode(event.target.value)
              setResult(null)
              setConfirmed(false)
              setDone(false)
            }}
            required
            maxLength={80}
          />
        </label>
        <button className="btn btn--primary" type="submit" disabled={pending}>
          {pending ? c.submitting : c.search}
        </button>
      </form>
      {error && (
        <p className="notice notice--error" role="alert">
          {error}
        </p>
      )}
      {done && (
        <div className="notice notice--success" role="status">
          <h2>{c.deliverySuccess}</h2>
        </div>
      )}
      {result && result.kind !== 'found' && (
        <div className="notice notice--warn" role="status">
          <p>{d[result.kind]}</p>
        </div>
      )}
      {result?.kind === 'found' && !done && (
        <section className="panel stack stack--lg">
          <h2>{c.summary}</h2>
          <dl className="dl">
            <div>
              <dt>{c.reference}</dt>
              <dd>{result.order.reference}</dd>
            </div>
            <div>
              <dt>{c.collector}</dt>
              <dd>{result.order.collectorName}</dd>
            </div>
            <div>
              <dt>{c.books}</dt>
              <dd lang="pt">{result.order.bookTitle}</dd>
            </div>
            <div>
              <dt>{c.quantity}</dt>
              <dd>{result.order.quantity}</dd>
            </div>
            <div>
              <dt>{c.pickup}</dt>
              <dd>{result.order.pickupPointName}</dd>
            </div>
          </dl>
          <label className="check">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(event) => setConfirmed(event.target.checked)}
            />
            <span>
              {c.deliveredCheck} ({result.order.quantity})
            </span>
          </label>
          <button
            className="btn btn--primary"
            disabled={!confirmed || pending}
            type="button"
            onClick={() => {
              setError('')
              start(async () => {
                try {
                  const delivered = await confirmPickupDelivery({
                    code,
                    operationId: operationId || crypto.randomUUID(),
                  })
                  if (delivered.ok && delivered.data.kind === 'delivered') {
                    setDone(true)
                    setResult(null)
                  } else if (delivered.ok && delivered.data.kind === 'already_delivered') {
                    setResult({ kind: 'already_delivered' })
                  } else setError(c.deliveryBlocked)
                } catch {
                  setError(c.genericError)
                }
              })
            }}
          >
            {pending ? c.submitting : c.confirmDelivery}
          </button>
        </section>
      )}
      <p className="small">
        <a href={`/${locale}/ajuda`}>{c.help}</a> ·{' '}
        <a href={`mailto:${publicSite.email}`}>{publicSite.email}</a>
      </p>
    </div>
  )
}

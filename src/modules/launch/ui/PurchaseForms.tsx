'use client'

import { CampaignLink } from './CampaignLink'

import { useRef, useState, useSyncExternalStore, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import type { Locale } from '@/lib/i18n/routing'
import type { CommerceErrorCode, LaunchContext, SalesOffer } from '@/modules/commerce/domain/types'
import { registerLaunchInterest, startPresaleCheckout } from '@/modules/commerce/actions'
import { launchCopy, money } from '../content/copy'
import { presaleDeadline, presaleDisplay } from '../content/presale-display'
import { publicSite } from '../content/site'
import { PickupPointCard } from './Offers'
import { ContactLinks } from './ContactLinks'
import { CountryChooser } from './SiteHeader'
import { Icon } from './Icon'

const storageKey = 'nerlev-interest-receipt'
const draftKey = 'nerlev-interest-draft'
function newOperation() {
  return crypto.randomUUID()
}
function subscribeSession(callback: () => void) {
  window.addEventListener('storage', callback)
  return () => window.removeEventListener('storage', callback)
}
function useSessionValue(key: string) {
  return useSyncExternalStore(
    subscribeSession,
    () => {
      try {
        return sessionStorage.getItem(key)
      } catch {
        return null
      }
    },
    () => null,
  )
}
function sessionRecord(raw: string | null): Record<string, unknown> | null {
  try {
    const parsed = raw ? JSON.parse(raw) : null
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}
function Honey() {
  return (
    <div className="form-honeypot" aria-hidden="true">
      <label>
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  )
}
function Failure({
  locale,
  code,
  errors,
  offer,
}: {
  locale: Locale
  code: CommerceErrorCode | null
  errors?: Record<string, string>
  offer?: SalesOffer
}) {
  const c = launchCopy(locale)
  if (!code) return null
  const sale = code === 'offer_closed' && offer ? presaleDisplay(offer, false, locale) : null
  return (
    <div className="notice notice--error" role="alert">
      <div className="stack stack--sm">
        <p>
          {sale
            ? sale.title
            : code === 'invalid_input'
              ? c.errorTitle
              : code === 'payment_pending'
                ? c.paymentPendingText
                : code === 'unavailable'
                  ? c.unavailable
                  : c.genericError}
        </p>
        {sale && (
          <>
            <p>{sale.message}</p>
            <p>{sale.deadline}</p>
            {sale.sessionDeadline && <p>{sale.sessionDeadline}</p>}
            {sale.processingNote && <p>{sale.processingNote}</p>}
          </>
        )}
        {errors && (
          <ul>
            {Object.keys(errors).map((field) => (
              <li key={field}>
                <CampaignLink href={`#${field}`}>
                  {field === 'email'
                    ? c.email
                    : field === 'quantity'
                      ? c.quantity
                      : field === 'pickupPointKey'
                        ? c.pointChoose
                        : field === 'collectorName'
                          ? c.name
                          : c.errorTitle}
                </CampaignLink>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export function InterestForm({ context }: { context: LaunchContext }) {
  const locale = context.locale,
    c = launchCopy(locale),
    router = useRouter()
  const [pending, start] = useTransition(),
    [code, setCode] = useState<CommerceErrorCode | null>(null),
    [errors, setErrors] = useState<Record<string, string>>(),
    [quantity, setQuantity] = useState(1),
    [preferred, setPreferred] = useState('')
  const operationId = useRef<string | null>(null)
  if (context.kind === 'country_required') return <CountryChooser locale={locale} country={null} />
  const local = context.kind === 'portugal'
  return (
    <div className="stack stack--lg">
      <CountryChooser locale={locale} country={context.country} compact />
      <form
        className="form panel stack stack--lg"
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          setCode(null)
          setErrors(undefined)
          const email = String(data.get('email') ?? ''),
            name = String(data.get('name') ?? '')
          start(async () => {
            try {
              const common = {
                locale,
                email,
                marketingConsent: data.get('marketing') === 'on',
                operationId: operationId.current ?? (operationId.current = newOperation()),
                website: String(data.get('website') ?? ''),
              }
              const result = await registerLaunchInterest(
                local
                  ? {
                      ...common,
                      kind: 'portugal_interest',
                      country: 'PT',
                      name,
                      quantity,
                      preferredPickupPointKey:
                        preferred && preferred !== 'other' ? preferred : undefined,
                      requestedChurch:
                        preferred === 'other'
                          ? String(data.get('requestedChurch') ?? '')
                          : undefined,
                      campaignKey: context.campaign?.key,
                    }
                  : { ...common, kind: 'country_news', country: context.country },
              )
              if (!result.ok) {
                setCode(result.code)
                setErrors(result.fieldErrors)
                return
              }
              try {
                sessionStorage.setItem(
                  storageKey,
                  JSON.stringify({
                    reference: result.data.receiptReference,
                    country: context.country,
                    quantity: local ? quantity : null,
                    campaignSlug: local ? context.campaign?.slug : undefined,
                  }),
                )
                if (local)
                  sessionStorage.setItem(
                    draftKey,
                    JSON.stringify({
                      email,
                      name,
                      quantity,
                      point: preferred === 'other' ? '' : preferred,
                    }),
                  )
              } catch {}
              router.push(`/${locale}/reserva/confirmada`)
            } catch {
              setCode('unavailable')
            }
          })
        }}
      >
        <Failure locale={locale} code={code} errors={errors} />
        <label className="field" htmlFor="email">
          {c.email} <span className="small">({c.required})</span>
          <input
            className="input"
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            required
          />
          <span className="field__hint">{local ? c.interestEmailHint : c.newsEmailHint}</span>
        </label>
        {local && (
          <>
            <label className="field" htmlFor="name">
              {c.optionalName} <span className="small">({c.optional})</span>
              <input className="input" id="name" name="name" autoComplete="name" maxLength={120} />
            </label>
            <Quantity value={quantity} onChange={setQuantity} locale={locale} />
            <label className="field" htmlFor="preferred">
              {c.pointOptional} <span className="small">({c.optional})</span>
              <select
                className="select"
                id="preferred"
                value={preferred}
                onChange={(event) => setPreferred(event.target.value)}
              >
                <option value="">{c.pointNone}</option>
                {context.points.map((point) => (
                  <option key={point.key} value={point.key}>
                    {point.name} · {point.city}
                  </option>
                ))}
                <option value="other">{c.pointOther}</option>
              </select>
            </label>
            {preferred === 'other' && (
              <label className="field">
                {c.pointOtherLabel}
                <input className="input" name="requestedChurch" maxLength={200} required />
              </label>
            )}
          </>
        )}
        <label className="check">
          <input name="marketing" type="checkbox" />
          <span>
            {c.newsletter}
            <small>{c.newsletterHint}</small>
          </span>
        </label>
        <Honey />
        <p className="small muted">
          {local ? c.freeNote : c.newsText}{' '}
          <CampaignLink href={`/${locale}/privacidade`}>{c.privacy}</CampaignLink>
        </p>
        <button className="btn btn--primary btn--block" type="submit" disabled={pending}>
          {pending ? c.submitting : local ? c.submitInterest : c.noInternational}
        </button>
      </form>
    </div>
  )
}

export function Quantity({
  value,
  onChange,
  locale,
}: {
  value: number
  onChange: (value: number) => void
  locale: Locale
}) {
  const c = launchCopy(locale)
  return (
    <div className="field">
      <label className="field__label" htmlFor="quantity">
        {c.quantity}
      </label>
      <div className="stepper">
        <button
          type="button"
          aria-label={c.decrease}
          onClick={() => onChange(Math.max(1, value - 1))}
          disabled={value <= 1}
        >
          −
        </button>
        <input
          className="input"
          id="quantity"
          name="quantity"
          type="number"
          inputMode="numeric"
          min={1}
          max={1000}
          step={1}
          required
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        <button
          type="button"
          aria-label={c.increase}
          onClick={() => onChange(Math.min(1000, value + 1))}
          disabled={value >= 1000}
        >
          +
        </button>
      </div>
    </div>
  )
}

export function PresaleForm({
  context,
}: {
  context: Extract<LaunchContext, { kind: 'portugal' }>
}) {
  const locale = context.locale,
    c = launchCopy(locale)
  const draft = sessionRecord(useSessionValue(draftKey))
  const [quantityOverride, setQuantity] = useState<number | null>(null),
    [pointOverride, setPoint] = useState<string | null>(null),
    [nameOverride, setCollectorName] = useState<string | null>(null),
    [emailOverride, setEmail] = useState<string | null>(null),
    [pending, start] = useTransition(),
    [code, setCode] = useState<CommerceErrorCode | null>(null),
    [errors, setErrors] = useState<Record<string, string>>()
  const operationId = useRef<string | null>(null)
  const quantity =
    quantityOverride ??
    (typeof draft?.quantity === 'number' &&
    Number.isSafeInteger(draft.quantity) &&
    draft.quantity >= 1
      ? draft.quantity
      : 1)
  const point =
    pointOverride ??
    context.campaign?.suggestedPickupPointKey ??
    (typeof draft?.point === 'string' && context.points.some((p) => p.key === draft.point)
      ? draft.point
      : '')
  const collectorName = nameOverride ?? (typeof draft?.name === 'string' ? draft.name : '')
  const email = emailOverride ?? (typeof draft?.email === 'string' ? draft.email : '')
  const chosen = context.points.find((item) => item.key === point)
  return (
    <form
      className="form"
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        setCode(null)
        setErrors(undefined)
        if (!context.checkoutAvailable || !context.offer.termsVersion) {
          setCode('unavailable')
          return
        }
        start(async () => {
          try {
            const result = await startPresaleCheckout({
              offerId: context.offer.id,
              quantity,
              pickupPointKey: point,
              collectorName,
              email,
              locale,
              country: 'PT',
              acceptedTermsVersion: data.get('accept') === 'on' ? context.offer.termsVersion! : '',
              marketingConsent: data.get('marketing') === 'on',
              campaignKey: context.campaign?.key,
              operationId: operationId.current ?? (operationId.current = newOperation()),
              website: String(data.get('website') ?? ''),
            })
            if (result.ok) {
              window.location.assign(result.data.checkoutUrl)
            } else {
              setCode(result.code)
              setErrors(result.fieldErrors)
            }
          } catch {
            setCode('unavailable')
          }
        })
      }}
    >
      <Failure locale={locale} code={code} errors={errors} offer={context.offer} />
      <div className="flow">
        <div className="stack stack--lg">
          <section className="panel stack">
            <h2 lang="pt">{c.bookTitle}</h2>
            <p lang="pt">{c.bookSubtitle}</p>
            <p className="small">
              {c.edition} · {money(context.offer.unitAmountMinor, locale)} {c.perCopy}
            </p>
            <Quantity value={quantity} onChange={setQuantity} locale={locale} />
          </section>
          <fieldset className="panel stack" id="pickupPointKey">
            <legend>{c.pointChoose}</legend>
            <p>{c.pointHint}</p>
            {context.campaign && (
              <p className="origin-note">
                <Icon name="church" />
                <span>
                  {c.origin} <strong>{context.campaign.churchName}</strong>. {c.originSeparate}
                </span>
              </p>
            )}
            <div className="radio-cards">
              {context.points.map((item) => (
                <label className="radio-card radio-card--point" key={item.key}>
                  <input
                    type="radio"
                    name="pickupPointKey"
                    value={item.key}
                    checked={point === item.key}
                    onChange={() => setPoint(item.key)}
                    required
                  />
                  <span className="stack stack--sm">
                    <strong>{item.name}</strong>
                    <span className="small muted">{item.city}</span>
                  </span>
                </label>
              ))}
            </div>
            {chosen && (
              <div className="point-detail">
                <PickupPointCard point={chosen} locale={locale} />
              </div>
            )}
            <p className="small">
              {c.pointOther} <CampaignLink href={`/${locale}/reservar`}>{c.freeCta}</CampaignLink>
            </p>
          </fieldset>
          <section className="panel stack">
            <h2>{c.collector}</h2>
            <label className="field" htmlFor="collectorName">
              {c.name}
              <input
                className="input"
                id="collectorName"
                name="collectorName"
                autoComplete="name"
                required
                value={collectorName}
                onChange={(event) => setCollectorName(event.target.value)}
                minLength={2}
                maxLength={120}
              />
            </label>
            <label className="field" htmlFor="email">
              {c.email}
              <input
                className="input"
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                maxLength={254}
              />
              <span className="field__hint">{c.emailHint}</span>
            </label>
          </section>
          <section className="panel stack">
            <h2>{c.conditions}</h2>
            <p>
              {c.assured} {presaleDeadline(context.offer, locale)}
            </p>
            <p>
              {c.print} {c.christmasTiming}
            </p>
            <p>
              {c.noPost} {c.transport}
            </p>
            <p>{c.appointment}</p>
            <p className="small">
              {publicSite.legalName}, {publicSite.taxId}. {publicSite.address}. <ContactLinks />
            </p>
            <label className="check">
              <input type="checkbox" name="accept" required />
              <span>
                {c.acceptTerms} <CampaignLink href={`/${locale}/termos`}>{c.terms}</CampaignLink>
              </span>
            </label>
            <label className="check">
              <input type="checkbox" name="marketing" />
              <span>
                {c.newsletter}
                <small>{c.newsletterHint}</small>
              </span>
            </label>
          </section>
          <Honey />
        </div>
        <aside className="flow__aside">
          <div className="summary stack">
            <h2>{c.summary}</h2>
            <dl className="dl">
              <div>
                <dt>{c.price}</dt>
                <dd>{money(context.offer.unitAmountMinor, locale)}</dd>
              </div>
              <div>
                <dt>{c.quantity}</dt>
                <dd>{Number.isFinite(quantity) ? quantity : '—'}</dd>
              </div>
              <div>
                <dt>{c.pickup}</dt>
                <dd>{chosen?.name ?? c.pointChoose}</dd>
              </div>
              <div className="dl__total">
                <dt>{c.total}</dt>
                <dd>
                  {Number.isFinite(quantity)
                    ? money(Math.max(0, quantity) * context.offer.unitAmountMinor, locale)
                    : '—'}
                </dd>
              </div>
            </dl>
            <button
              className="btn btn--primary btn--block"
              type="submit"
              disabled={pending || !context.checkoutAvailable}
            >
              {pending ? c.checkoutBusy : c.checkout}
            </button>
            <p className="small">{c.stripe}</p>
            <p className="small">
              <CampaignLink href={`/${locale}/ajuda`}>{c.help}</CampaignLink>
            </p>
          </div>
        </aside>
      </div>
    </form>
  )
}

export function InterestReceipt({ locale }: { locale: Locale }) {
  const c = launchCopy(locale),
    parsed = sessionRecord(useSessionValue(storageKey))
  const receipt =
    typeof parsed?.reference === 'string' &&
    typeof parsed.country === 'string' &&
    /^[A-Z]{2}$/.test(parsed.country)
      ? {
          reference: parsed.reference,
          country: parsed.country,
          quantity:
            typeof parsed.quantity === 'number' &&
            Number.isSafeInteger(parsed.quantity) &&
            parsed.quantity > 0
              ? parsed.quantity
              : null,
        }
      : null
  return (
    <div className="status status--ok">
      <h1 id="h1">{receipt ? c.interestThanks : c.reference}</h1>
      <p className="lead">{receipt ? c.interestSaved : c.noFakeEmail}</p>
      {receipt && (
        <div className="panel stack">
          <p className="ref">
            {c.reference}: {receipt.reference}
          </p>
          {receipt.quantity && (
            <p>
              {c.quantity}: {receipt.quantity}
            </p>
          )}
          <p>{new Intl.DisplayNames([locale], { type: 'region' }).of(receipt.country)}</p>
        </div>
      )}
      <p className="small">{c.noFakeEmail}</p>
      <div className="row">
        <CampaignLink
          className="btn btn--primary"
          href={`/${locale}/livros/${publicSite.bookSlug}${typeof parsed?.campaignSlug === 'string' ? `?campaign=${encodeURIComponent(parsed.campaignSlug)}` : ''}#reservas`}
        >
          {c.options}
        </CampaignLink>
        <CampaignLink
          className="btn btn--secondary"
          href={`/${locale}/livros/${publicSite.bookSlug}${typeof parsed?.campaignSlug === 'string' ? `?campaign=${encodeURIComponent(parsed.campaignSlug)}` : ''}`}
        >
          {c.backBook}
        </CampaignLink>
      </div>
    </div>
  )
}

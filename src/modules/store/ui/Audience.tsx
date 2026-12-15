'use client'

import Link from 'next/link'
import { useRef, useState, useTransition } from 'react'
import type { AudienceInput, ChildAgeBand, StorefrontData, StoreProduct } from '../domain/types'
import { submitStoreAudience } from '../actions'
import { storeAudienceConsent } from '../content/audience-consent'
import { storeCopy } from '../content/copy'
import { Field, Honey, StoreNotice, StorePage, storeError } from './shared'

const ageBands: ChildAgeBand[] = ['0-2', '3-5', '6-8', '9-12', '13-17']
export function AudienceForm({
  data,
  kind,
  product,
}: {
  data: StorefrontData
  kind: AudienceInput['kind']
  product?: StoreProduct
}) {
  const c = storeCopy(data.locale),
    consent = storeAudienceConsent(data.locale, kind),
    [pending, start] = useTransition(),
    [error, setError] = useState(''),
    [reference, setReference] = useState<string | null>(null)
  const operation = useRef<string | null>(null)
  const destinationAvailable =
    kind !== 'amazon' || (!!product && data.amazonAvailableSkus?.includes(product.sku) === true)
  const available =
    data.settings.audienceAvailable &&
    destinationAvailable &&
    (kind !== 'amazon' || (!!data.country && data.country !== 'PT' && !!product))
  if (!destinationAvailable)
    return (
      <StoreNotice>
        <p>{c.noDestination}</p>
        <Link href={`/${data.locale}/loja/novidades`}>{c.news}</Link>
      </StoreNotice>
    )
  if (reference)
    return (
      <StoreNotice>
        <div className="store-stack">
          <h2>{c.registered}</h2>
          <p>
            {kind === 'suggestion'
              ? c.sentSuggestion
              : kind === 'newsletter'
                ? c.checkEmail
                : c.unavailable}
          </p>
          <p>
            {c.reference}: <strong>{reference}</strong>
          </p>
          <Link href={`/${data.locale}/livros`}>{c.back}</Link>
        </div>
      </StoreNotice>
    )
  return (
    <form
      className="store-panel store-stack"
      onChange={() => {
        operation.current = null
      }}
      onSubmit={(event) => {
        event.preventDefault()
        const form = new FormData(event.currentTarget)
        const childrenCount = String(form.get('childrenCount') ?? '')
        const input: AudienceInput = {
          kind,
          name: String(form.get('name') ?? ''),
          email: String(form.get('email') ?? ''),
          locale: data.locale,
          marketingConsent: form.get('marketing') === 'on',
          operationId: operation.current ?? (operation.current = crypto.randomUUID()),
          country: data.country ?? undefined,
          sku: product?.sku,
          website: String(form.get('website') ?? ''),
          ...(childrenCount !== '' ? { childrenCount: Number(childrenCount) } : {}),
          childrenAgeBands: form.getAll('ageBand') as ChildAgeBand[],
          ...(kind === 'suggestion'
            ? {
                suggestionType: String(
                  form.get('suggestionType'),
                ) as AudienceInput['suggestionType'],
                message: String(form.get('message') ?? ''),
              }
            : {}),
        }
        setError('')
        start(async () => {
          try {
            const result = await submitStoreAudience(input)
            if (!result.ok) {
              setError(storeError(result.code, c))
              return
            }
            if (kind === 'amazon' && result.data.redirectUrl) {
              window.location.assign(result.data.redirectUrl)
              return
            }
            setReference(result.data.reference)
          } catch {
            setError(c.unavailable)
          }
        })
      }}
    >
      {!available && <StoreNotice>{c.unavailable}</StoreNotice>}
      {error && <StoreNotice error>{error}</StoreNotice>}
      <p>{consent.notice}</p>
      <fieldset className="store-stack store-fieldset" disabled={pending || !available}>
        <div className="store-grid">
          <Field label={c.name}>
            <input name="name" autoComplete="name" required maxLength={120} />
          </Field>
          <Field label={c.email}>
            <input name="email" type="email" autoComplete="email" required maxLength={254} />
          </Field>
        </div>
        <details className="store-details">
          <summary>
            {c.children} / {c.ages} ({c.optional})
          </summary>
          <div className="store-stack">
            <p className="store-muted">{consent.familyHint}</p>
            <Field label={`${c.children} (${c.optional})`}>
              <input name="childrenCount" type="number" min={0} max={20} step={1} />
            </Field>
            <fieldset className="store-fieldset store-stack">
              <legend>
                {c.ages} ({c.optional})
              </legend>
              <div className="store-row">
                {ageBands.map((band) => (
                  <label className="store-check" key={band}>
                    <input type="checkbox" name="ageBand" value={band} />
                    <span>
                      {band.replace('-', '–')} {c.years}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        </details>
        {kind === 'suggestion' && (
          <>
            <Field label={c.suggestionType}>
              <select name="suggestionType" defaultValue="emotion">
                <option value="emotion">{c.emotion}</option>
                <option value="book">{c.book}</option>
                <option value="feedback">{c.feedback}</option>
              </select>
            </Field>
            <Field label={c.message}>
              <textarea name="message" required minLength={5} maxLength={3000} rows={6} />
            </Field>
          </>
        )}
        <label className="store-check">
          <input name="marketing" type="checkbox" required={kind === 'newsletter'} />
          <span>
            {consent.marketingLabel}
            <small>{consent.marketingHint}</small>
          </span>
        </label>
        <Honey />
        <button className="btn btn--primary" type="submit" disabled={pending || !available}>
          {pending ? c.busy : consent.submitLabel}
        </button>
      </fieldset>
      <p className="store-muted">
        <Link href={`/${data.locale}/privacidade`}>{c.privacy}</Link>
      </p>
      {kind === 'amazon' && <p className="store-muted">{c.external}</p>}
    </form>
  )
}
export function StoreAudiencePage({
  data,
  kind,
  product,
}: {
  data: StorefrontData
  kind: 'newsletter' | 'suggestion'
  product?: StoreProduct
}) {
  const c = storeCopy(data.locale)
  return (
    <StorePage>
      <div className="store-heading">
        <p className="store-eyebrow">NerLev</p>
        <h1>{kind === 'newsletter' ? c.news : c.suggestions}</h1>
        <p className="store-lead">{kind === 'newsletter' ? c.newsLead : c.suggestionsLead}</p>
      </div>
      <div className="store-narrow">
        <AudienceForm data={data} kind={kind} product={product} />
      </div>
    </StorePage>
  )
}

'use client'

import { CampaignLink } from './CampaignLink'

import { useState, useTransition } from 'react'
import type { Locale } from '@/lib/i18n/routing'
import { submitHelpRequest, submitPartnerRequest } from '@/modules/launch/actions'
import { launchCopy } from '../content/copy'
import { paymentCopy } from '../content/payment-copy'

function Honey() {
  return (
    <div className="form-honeypot" aria-hidden="true">
      <label>
        Website
        <input name="website" autoComplete="off" tabIndex={-1} />
      </label>
    </div>
  )
}

export function PartnerForm({ locale }: { locale: Locale }) {
  const c = launchCopy(locale),
    [pending, start] = useTransition(),
    [reference, setReference] = useState<string | null>(null),
    [error, setError] = useState(false)
  if (reference)
    return (
      <div className="notice notice--success" role="status">
        <div className="stack">
          <h2>{c.send}</h2>
          <p>
            {c.reference}: <strong>{reference}</strong>
          </p>
          <p>{c.noAutoPartner}</p>
        </div>
      </div>
    )
  return (
    <form
      className="form panel stack stack--lg"
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        setError(false)
        start(async () => {
          try {
            const result = await submitPartnerRequest({
              locale,
              organisationName: String(data.get('organisationName') ?? ''),
              contactName: String(data.get('contactName') ?? ''),
              email: String(data.get('email') ?? ''),
              phone: String(data.get('phone') ?? ''),
              city: String(data.get('city') ?? ''),
              message: String(data.get('message') ?? ''),
              promote: data.get('promote') === 'on',
              pickup: data.get('pickup') === 'on',
              website: String(data.get('website') ?? ''),
            })
            if (result.ok) setReference(result.data.reference)
            else setError(true)
          } catch {
            setError(true)
          }
        })
      }}
    >
      <h2>{c.send}</h2>
      {error && (
        <p className="notice notice--error" role="alert">
          {c.genericError}
        </p>
      )}
      <div className="form-grid">
        <label className="field">
          {c.organisation}
          <input className="input" name="organisationName" required maxLength={200} />
        </label>
        <label className="field">
          {c.contactName}
          <input
            className="input"
            name="contactName"
            required
            autoComplete="name"
            maxLength={160}
          />
        </label>
        <label className="field">
          {c.email}
          <input
            className="input"
            name="email"
            type="email"
            required
            autoComplete="email"
            maxLength={254}
          />
        </label>
        <label className="field">
          {c.phone} <span className="small">({c.optional})</span>
          <input className="input" name="phone" type="tel" autoComplete="tel" maxLength={60} />
        </label>
        <label className="field span-2">
          {c.city}
          <input className="input" name="city" required maxLength={120} />
        </label>
        <label className="field span-2">
          {c.message}
          <textarea
            className="textarea"
            name="message"
            required
            minLength={10}
            maxLength={4000}
            rows={5}
          />
        </label>
      </div>
      <fieldset className="stack">
        <legend>{c.partnerLead}</legend>
        <label className="check">
          <input name="promote" type="checkbox" />
          <span>{c.promote}</span>
        </label>
        <label className="check">
          <input name="pickup" type="checkbox" />
          <span>{c.pointRole}</span>
        </label>
      </fieldset>
      <Honey />
      <p className="small muted">
        {c.noAutoPartner} <CampaignLink href={`/${locale}/privacidade`}>{c.privacy}</CampaignLink>
      </p>
      <button className="btn btn--primary" disabled={pending} type="submit">
        {pending ? c.submitting : c.send}
      </button>
    </form>
  )
}

export function HelpForm({ locale }: { locale: Locale }) {
  const c = launchCopy(locale),
    [pending, start] = useTransition(),
    [reference, setReference] = useState<string | null>(null),
    [error, setError] = useState(false)
  if (reference)
    return (
      <div className="notice notice--success" role="status">
        <p>
          {paymentCopy(locale).helpSaved} {c.reference}: <strong>{reference}</strong>.
        </p>
      </div>
    )
  return (
    <form
      className="form panel stack stack--lg"
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        setError(false)
        start(async () => {
          try {
            const result = await submitHelpRequest({
              locale,
              name: String(data.get('name') ?? ''),
              email: String(data.get('email') ?? ''),
              reference: String(data.get('reference') ?? ''),
              subject: String(data.get('subject') ?? ''),
              message: String(data.get('message') ?? ''),
              website: String(data.get('website') ?? ''),
            })
            if (result.ok) setReference(result.data.reference)
            else setError(true)
          } catch {
            setError(true)
          }
        })
      }}
    >
      <h2>{c.contactTitle}</h2>
      {error && (
        <p className="notice notice--error" role="alert">
          {c.genericError}
        </p>
      )}
      <div className="form-grid">
        <label className="field">
          {c.optionalName} ({c.optional})
          <input className="input" name="name" autoComplete="name" maxLength={160} />
        </label>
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
          {c.reference} ({c.optional})<input className="input" name="reference" maxLength={100} />
        </label>
        <label className="field">
          {c.help}
          <select className="select" name="subject" required>
            <option value="order">{c.orderTitle}</option>
            <option value="pickup">{c.pickup}</option>
            <option value="interest">{c.interest}</option>
            <option value="partner">{c.churches}</option>
          </select>
        </label>
        <label className="field span-2">
          {c.message}
          <textarea
            className="textarea"
            name="message"
            required
            minLength={10}
            maxLength={4000}
            rows={5}
          />
        </label>
      </div>
      <Honey />
      <p className="small muted">
        <CampaignLink href={`/${locale}/privacidade`}>{c.privacy}</CampaignLink>
      </p>
      <button className="btn btn--primary" disabled={pending} type="submit">
        {pending ? c.submitting : c.send}
      </button>
    </form>
  )
}

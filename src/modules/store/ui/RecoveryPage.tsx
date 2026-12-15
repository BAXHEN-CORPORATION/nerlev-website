'use client'

import { useState, useTransition } from 'react'
import type { StoreLocale } from '../domain/types'
import { recoverStoreOrderAccess } from '../actions'
import { storeCopy } from '../content/copy'
import { Field, StoreNotice, StorePage, storeError } from './shared'

export function StoreRecoveryPage({ locale }: { locale: StoreLocale }) {
  const c = storeCopy(locale),
    [pending, start] = useTransition(),
    [done, setDone] = useState(false),
    [error, setError] = useState('')
  return (
    <StorePage>
      <div className="store-heading">
        <h1>{c.recover}</h1>
        <p>{c.recoverHint}</p>
      </div>
      <div className="store-narrow">
        {done ? (
          <StoreNotice>{c.recoverDone}</StoreNotice>
        ) : (
          <form
            className="store-panel store-stack"
            onSubmit={(event) => {
              event.preventDefault()
              const form = new FormData(event.currentTarget)
              setError('')
              start(async () => {
                try {
                  const result = await recoverStoreOrderAccess({
                    email: String(form.get('email') ?? ''),
                    reference: String(form.get('reference') ?? ''),
                    locale,
                  })
                  if (result.ok) setDone(true)
                  else setError(storeError(result.code, c))
                } catch {
                  setError(c.unavailable)
                }
              })
            }}
          >
            {error && <StoreNotice error>{error}</StoreNotice>}
            <Field label={c.email}>
              <input
                type="email"
                name="email"
                required
                autoComplete="email"
                maxLength={254}
                disabled={pending}
              />
            </Field>
            <Field label={c.reference}>
              <input name="reference" required maxLength={60} disabled={pending} />
            </Field>
            <button className="btn btn--primary" type="submit" disabled={pending}>
              {pending ? c.busy : c.continue}
            </button>
          </form>
        )}
      </div>
    </StorePage>
  )
}

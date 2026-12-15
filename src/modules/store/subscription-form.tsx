'use client'

import { useState, useTransition } from 'react'
import type { StoreLocale } from './domain/types'
import { cancelStoreSubscription, confirmStoreSubscription } from './actions'

const copy = {
  pt: {
    confirm: 'Confirmar inscrição',
    cancel: 'Cancelar inscrição',
    confirmHint: 'Confirme para receber novidades da NerLev por email.',
    cancelHint: 'Confirme para deixar de receber novidades da NerLev.',
    done: 'Inscrição confirmada.',
    cancelled: 'Inscrição cancelada.',
    failed: 'Não foi possível concluir. Verifique o link recebido por email.',
    busy: 'A processar…',
  },
  en: {
    confirm: 'Confirm subscription',
    cancel: 'Unsubscribe',
    confirmHint: 'Confirm to receive NerLev news by email.',
    cancelHint: 'Confirm to stop receiving NerLev news.',
    done: 'Subscription confirmed.',
    cancelled: 'You are unsubscribed.',
    failed: 'Unable to complete this request. Check the link in your email.',
    busy: 'Processing…',
  },
  es: {
    confirm: 'Confirmar suscripción',
    cancel: 'Cancelar suscripción',
    confirmHint: 'Confirma para recibir novedades de NerLev por email.',
    cancelHint: 'Confirma para dejar de recibir novedades de NerLev.',
    done: 'Suscripción confirmada.',
    cancelled: 'Suscripción cancelada.',
    failed: 'No se pudo completar. Comprueba el enlace recibido por email.',
    busy: 'Procesando…',
  },
  fr: {
    confirm: 'Confirmer l’inscription',
    cancel: 'Se désinscrire',
    confirmHint: 'Confirmez pour recevoir les actualités NerLev par email.',
    cancelHint: 'Confirmez pour ne plus recevoir les actualités NerLev.',
    done: 'Inscription confirmée.',
    cancelled: 'Inscription annulée.',
    failed: 'Impossible de terminer. Vérifiez le lien reçu par email.',
    busy: 'Traitement…',
  },
}
export function StoreSubscriptionForm({
  locale,
  token,
  kind,
}: {
  locale: StoreLocale
  token: string
  kind: 'confirm' | 'cancel'
}) {
  const c = copy[locale]
  const [pending, start] = useTransition()
  const [status, setStatus] = useState<'done' | 'error' | null>(null)
  const valid = /^[A-Za-z0-9_-]{43}$/.test(token)
  return (
    <main id="conteudo" className="nl-store">
      <div className="store-wrap store-page store-narrow store-stack">
        <h1>{c[kind]}</h1>
        <p>{kind === 'confirm' ? c.confirmHint : c.cancelHint}</p>
        {status ? (
          <p role="status">
            {status === 'error' ? c.failed : kind === 'confirm' ? c.done : c.cancelled}
          </p>
        ) : valid ? (
          <form
            onSubmit={(event) => {
              event.preventDefault()
              start(async () => {
                try {
                  const result =
                    kind === 'confirm'
                      ? await confirmStoreSubscription(token)
                      : await cancelStoreSubscription(token)
                  setStatus(
                    result.ok && (!('confirmed' in result.data) || result.data.confirmed)
                      ? 'done'
                      : 'error',
                  )
                } catch {
                  setStatus('error')
                }
              })
            }}
          >
            <button type="submit" className="btn btn--primary" disabled={pending}>
              {pending ? c.busy : c[kind]}
            </button>
          </form>
        ) : (
          <p>{c.failed}</p>
        )}
      </div>
    </main>
  )
}

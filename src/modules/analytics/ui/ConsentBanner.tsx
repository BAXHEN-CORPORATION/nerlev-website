'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import type { Locale } from '@/lib/i18n/routing'
import { CONSENT_OPEN_EVENT, isPrivateAnalyticsPath } from '../domain/consent'
import { setAnalyticsConsent, useAnalyticsConsent } from './consent-store'
import './consent.css'

const copy = {
  pt: {
    title: 'Cookies neste site',
    text: 'Usamos cookies necessários ao funcionamento. Pode autorizar a medição opcional para nos ajudar a melhorar o site. Recusar não impede a leitura ou a compra.',
    reject: 'Recusar opcionais',
    accept: 'Aceitar medição',
    close: 'Fechar',
    preferences: 'Preferências de cookies',
  },
  en: {
    title: 'Cookies on this website',
    text: 'We use cookies needed for the website to work. You can allow optional measurement to help us improve it. Declining does not stop you reading or buying.',
    reject: 'Decline optional cookies',
    accept: 'Allow measurement',
    close: 'Close',
    preferences: 'Cookie preferences',
  },
  es: {
    title: 'Cookies en este sitio',
    text: 'Usamos cookies necesarias para el funcionamiento. Puede permitir la medición opcional para ayudarnos a mejorar el sitio. Rechazar no impide leer ni comprar.',
    reject: 'Rechazar opcionales',
    accept: 'Permitir medición',
    close: 'Cerrar',
    preferences: 'Preferencias de cookies',
  },
  fr: {
    title: 'Cookies sur ce site',
    text: 'Nous utilisons les cookies nécessaires au fonctionnement. Vous pouvez autoriser la mesure facultative pour nous aider à améliorer le site. Refuser ne vous empêche pas de lire ou acheter.',
    reject: 'Refuser les cookies facultatifs',
    accept: 'Autoriser la mesure',
    close: 'Fermer',
    preferences: 'Préférences de cookies',
  },
} satisfies Record<
  Locale,
  {
    title: string
    text: string
    reject: string
    accept: string
    close: string
    preferences: string
  }
>

export function CookiePreferencesButton({ locale }: { locale: Locale }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}>
      {copy[locale].preferences}
    </button>
  )
}

export function ConsentBanner({ locale }: { locale: Locale }) {
  const consent = useAnalyticsConsent()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const show = () => setOpen(true)
    window.addEventListener(CONSENT_OPEN_EVENT, show)
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, show)
  }, [])
  if (isPrivateAnalyticsPath(pathname || '') || (consent !== null && !open)) return null
  const c = copy[locale]
  const choose = (value: 'accepted' | 'declined') => {
    setAnalyticsConsent(value)
    setOpen(false)
  }
  return (
    <section className="nl-consent" aria-label={c.title}>
      <h2>{c.title}</h2>
      <p>{c.text}</p>
      <div className="nl-consent__actions">
        <button type="button" onClick={() => choose('declined')}>
          {c.reject}
        </button>
        <button type="button" onClick={() => choose('accepted')}>
          {c.accept}
        </button>
        {consent !== null && (
          <button type="button" onClick={() => setOpen(false)}>
            {c.close}
          </button>
        )}
      </div>
    </section>
  )
}

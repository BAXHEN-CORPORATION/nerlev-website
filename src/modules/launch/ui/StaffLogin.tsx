'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import type { Locale } from '@/lib/i18n/routing'
import { launchCopy } from '../content/copy'

const labels = {
  pt: {
    password: 'Palavra-passe',
    failed: 'Não foi possível entrar. Confira o email e a palavra-passe.',
  },
  en: { password: 'Password', failed: 'Unable to sign in. Check your email and password.' },
  es: { password: 'Contraseña', failed: 'No se pudo entrar. Revise el email y la contraseña.' },
  fr: {
    password: 'Mot de passe',
    failed: 'Connexion impossible. Vérifiez votre email et votre mot de passe.',
  },
}
export function StaffLogin({ locale, title }: { locale: Locale; title: string }) {
  const c = launchCopy(locale),
    t = labels[locale],
    router = useRouter(),
    [failed, setFailed] = useState(false),
    [pending, start] = useTransition()
  return (
    <div className="stack stack--lg">
      <h1 id="h1">{title}</h1>
      <p className="lead">{c.restricted}</p>
      <form
        className="form panel stack stack--lg"
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          setFailed(false)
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
                setFailed(true)
                return
              }
              router.refresh()
            } catch {
              setFailed(true)
            }
          })
        }}
      >
        {failed && (
          <p className="notice notice--error" role="alert">
            {t.failed}
          </p>
        )}
        <label className="field">
          {c.email}
          <input className="input" type="email" name="email" autoComplete="username" required />
        </label>
        <label className="field">
          {t.password}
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
}

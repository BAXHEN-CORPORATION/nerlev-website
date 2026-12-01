'use client'
import { useParams } from 'next/navigation'
import { isValidLocale } from '@/lib/i18n/routing'
import { launchCopy } from '@/modules/launch/content/copy'
import '@/modules/launch/ui/launch.css'
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const params = useParams()
  const selected = String(params.locale ?? 'en')
  const locale = isValidLocale(selected) ? selected : 'en'
  const c = launchCopy(locale)
  return (
    <div className="nl-site">
      <main id="conteudo">
        <section className="sec">
          <div className="wrap wrap--narrow stack stack--lg">
            <h1>{c.unavailable}</h1>
            <p>{c.genericError}</p>
            <div className="row">
              <button type="button" className="btn btn--primary" onClick={reset}>
                {c.retry}
              </button>
              <a className="btn btn--secondary" href={`/${locale}/ajuda`}>
                {c.help}
              </a>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

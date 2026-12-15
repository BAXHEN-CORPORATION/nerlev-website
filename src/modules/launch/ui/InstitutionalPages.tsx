import type { Locale } from '@/lib/i18n/routing'
import { launchCopy } from '../content/copy'
import { institutionalText } from '../content/institutional'
import { legalDraftReferences } from '../content/legal-draft'
import { publicSite } from '../content/site'
import { ContactLinks } from './ContactLinks'
import { HelpForm } from './SupportForms'

function Sections({ values }: { values: [string, string][] }) {
  return values.map(([heading, body]) => (
    <section className="legal__sec" key={heading}>
      <h2>{heading}</h2>
      <p>{body}</p>
    </section>
  ))
}
export function InstitutionalMissionPage({ locale }: { locale: Locale }) {
  const c = launchCopy(locale),
    t = institutionalText[locale]
  return (
    <main id="conteudo">
      <section className="sec">
        <div className="wrap wrap--narrow stack stack--lg">
          <span className="eyebrow">{c.mission}</span>
          <h1>{c.missionTitle}</h1>
          <p className="lead">{c.missionText}</p>
          <p>{c.togetherLead}</p>
          <a className="btn btn--primary" href={`/${locale}/livros/when-i-am-afraid-davi`}>
            {t.shop}
          </a>
          <a className="link-btn" href={`/${locale}/loja/sugestoes`}>
            {t.suggestions}
          </a>
          <section className="panel stack">
            <h2>{c.quizTitle}</h2>
            <p>{c.quizText}</p>
            <a className="btn btn--secondary" href={`/${locale}/descobrir`}>
              {c.quiz}
            </a>
          </section>
        </div>
      </section>
    </main>
  )
}
export function InstitutionalPartnersPage({ locale }: { locale: Locale }) {
  const c = launchCopy(locale),
    t = institutionalText[locale]
  return (
    <main id="conteudo">
      <section className="sec">
        <div className="wrap wrap--narrow stack stack--lg">
          <span className="eyebrow">NerLev</span>
          <h1>{c.churches}</h1>
          <p className="lead">{t.partnersLead}</p>
          <Sections values={t.partners} />
          <p>
            <ContactLinks />
          </p>
          <a className="btn btn--primary" href={`/${locale}/livros/when-i-am-afraid-davi`}>
            {t.shop}
          </a>
        </div>
      </section>
    </main>
  )
}
export function InstitutionalHelpPage({ locale }: { locale: Locale }) {
  const c = launchCopy(locale),
    t = institutionalText[locale]
  return (
    <main id="conteudo">
      <section className="sec">
        <div className="wrap wrap--narrow stack stack--lg">
          <h1>{c.help}</h1>
          <p className="lead">{t.helpLead}</p>
          <p>
            <ContactLinks />
          </p>
          <div className="faq">
            {t.faq.map(([question, answer]) => (
              <details key={question}>
                <summary>{question}</summary>
                <div className="faq__a">
                  <p>{answer}</p>
                </div>
              </details>
            ))}
          </div>
          <div className="stack">
            <a href={`/${locale}/loja/pedido/recuperar`}>{t.recovery}</a>
            <a href={`/${locale}/pedido/recuperar`}>{t.legacyRecovery}</a>
          </div>
          <HelpForm locale={locale} />
        </div>
      </section>
    </main>
  )
}
export function InstitutionalLegalPage({
  locale,
  kind,
}: {
  locale: Locale
  kind: 'terms' | 'privacy'
}) {
  const c = launchCopy(locale),
    t = institutionalText[locale],
    references = legalDraftReferences(locale, kind)
  return (
    <main id="conteudo">
      <section className="sec sec--tight">
        <div className="wrap wrap--narrow stack stack--lg">
          <span className="eyebrow">NerLev</span>
          <h1>{kind === 'terms' ? c.terms : c.privacy}</h1>
          <p className="lead">{kind === 'terms' ? t.termsLead : t.privacyLead}</p>
          <div className="notice notice--info">
            <p>{t.legalPending}</p>
          </div>
          <section className="legal__sec">
            <h2>{c.seller}</h2>
            <p>
              {publicSite.legalName}, {publicSite.taxId}. {publicSite.address}.
            </p>
            <p>
              <ContactLinks />
            </p>
          </section>
          <Sections values={t[kind]} />
          <section className="legal__sec">
            <h2>{references.heading}</h2>
            <ul>
              {references.links.map(({ href, label }) => (
                <li key={href}>
                  <a href={href} rel="external">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </section>
    </main>
  )
}

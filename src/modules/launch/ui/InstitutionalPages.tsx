import type { Locale } from '@/lib/i18n/routing'
import { withdrawalForm } from '@/modules/store/content/withdrawal-form'
import { launchCopy } from '../content/copy'
import { institutionalText } from '../content/institutional'
import { legalDraftReferences, storeLegalVersions } from '../content/legal-draft'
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
    references = legalDraftReferences(locale, kind),
    withdrawal = withdrawalForm(locale),
    withdrawalCopy = {
      pt: {
        introduction:
          'Preencha este modelo e envie-o ao email de atendimento, ou utilize outra declaração inequívoca. O modelo distingue a sede do vendedor para comunicações da morada de devolução dos livros em Portugal, indicada nestas condições. O ficheiro é um modelo em branco, não uma submissão online nem um reembolso automático.',
        download: 'Descarregar modelo em TXT',
      },
      en: {
        introduction:
          'Complete this model and send it to the support email, or use another unambiguous notice. The model distinguishes the seller’s registered office for communications from the Portugal returns address shown in these terms. The file is a blank model, not an online submission or automatic refund.',
        download: 'Download TXT model',
      },
      es: {
        introduction:
          'Complete este modelo y envíelo al email de atención, o use otra declaración inequívoca. El modelo distingue la sede del vendedor para comunicaciones de la dirección de devolución de los libros en Portugal indicada en estas condiciones. El archivo es un modelo en blanco, no una solicitud online ni un reembolso automático.',
        download: 'Descargar modelo TXT',
      },
      fr: {
        introduction:
          'Complétez ce modèle et envoyez-le à l’email d’assistance, ou utilisez une autre déclaration non équivoque. Le modèle distingue le siège du vendeur pour les communications de l’adresse de retour des livres au Portugal indiquée dans ces conditions. Le fichier est un modèle vierge, pas un envoi en ligne ni un remboursement automatique.',
        download: 'Télécharger le modèle TXT',
      },
    }[locale]
  return (
    <main id="conteudo">
      <section className="sec sec--tight">
        <div className="wrap wrap--narrow stack stack--lg">
          <span className="eyebrow">NerLev</span>
          <h1>{kind === 'terms' ? c.terms : c.privacy}</h1>
          <p className="lead">{kind === 'terms' ? t.termsLead : t.privacyLead}</p>
          <p className="small">
            {{ pt: 'Versão', en: 'Version', es: 'Versión', fr: 'Version' }[locale]}:{' '}
            {storeLegalVersions[kind]}
          </p>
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
          {kind === 'terms' && (
            <section className="legal__sec" aria-labelledby="withdrawal-model">
              <h2 id="withdrawal-model">{withdrawal.title}</h2>
              <p>{withdrawalCopy.introduction}</p>
              <a
                className="btn btn--secondary"
                href={`data:text/plain;charset=utf-8,${encodeURIComponent(withdrawal.text)}`}
                download={`nerlev-withdrawal-model-${locale}.txt`}
              >
                {withdrawalCopy.download}
              </a>
              <pre
                style={{
                  whiteSpace: 'pre-wrap',
                  overflowWrap: 'anywhere',
                  fontFamily: 'inherit',
                  fontSize: 'inherit',
                }}
              >
                {withdrawal.text}
              </pre>
            </section>
          )}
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

import Image from 'next/image'
import { Suspense, type ReactNode } from 'react'
import type { Locale } from '@/lib/i18n/routing'
import { CookiePreferencesButton } from '@/modules/analytics/ui/ConsentBanner'
import { launchCopy } from '../content/copy'
import { publicSite } from '../content/site'
import { SiteHeader } from './SiteHeader'
import { ContactLinks } from './ContactLinks'
import { CampaignLink } from './CampaignLink'
import './launch.css'
import '@/modules/store/ui/store.css'
import { storeCopy } from '@/modules/store/content/copy'
import { getBookBySlug } from '@/modules/catalog/application'

export { ContactLinks } from './ContactLinks'
export function SiteFrame({
  locale,
  country = null,
  children,
}: {
  locale: Locale
  country?: string | null
  children: ReactNode
}) {
  const c = launchCopy(locale)
  const s = storeCopy(locale)
  const featuredTitle = getBookBySlug(publicSite.primaryBookSlug)?.title[locale] ?? c.books
  return (
    <div className="nl-site">
      <Suspense fallback={<div style={{ height: 76 }} aria-hidden="true" />}>
        <SiteHeader locale={locale} country={country} />
      </Suspense>
      {children}
      <footer className="site-footer">
        <div className="wrap">
          <div className="footer-grid">
            <div className="footer-brand">
              <CampaignLink href={`/${locale}`}>
                <Image src="/brand/nerlev-launch-logo.png" alt="NerLev" width={1584} height={413} />
              </CampaignLink>
              <p className="footer-tag">{c.tagline}</p>
            </div>
            <div className="footer-col">
              <h2>{c.books}</h2>
              <ul>
                <li>
                  <CampaignLink href={`/${locale}/livros/${publicSite.primaryBookSlug}`}>
                    {featuredTitle}
                  </CampaignLink>
                </li>
                <li>
                  <CampaignLink href={`/${locale}/livros`}>{c.books}</CampaignLink>
                </li>
                <li>
                  <CampaignLink href={`/${locale}/descobrir`}>{c.quizTitle}</CampaignLink>
                </li>
              </ul>
            </div>
            <div className="footer-col">
              <h2>NerLev</h2>
              <ul>
                <li>
                  <CampaignLink href={`/${locale}/missao`}>{c.mission}</CampaignLink>
                </li>
                <li>
                  <CampaignLink href={`/${locale}/loja/novidades`}>{s.news}</CampaignLink>
                </li>
                <li>
                  <CampaignLink href={`/${locale}/loja/sugestoes`}>{s.suggestions}</CampaignLink>
                </li>
              </ul>
            </div>
            <div className="footer-col">
              <h2>{c.help}</h2>
              <ul>
                <li>
                  <CampaignLink href={`/${locale}/ajuda`}>{c.help}</CampaignLink>
                </li>
                <li>
                  <a href={`/${locale}/loja/pedido/recuperar`}>{s.track}</a>
                </li>
                <li>
                  <CampaignLink href={`/${locale}/termos`}>{c.terms}</CampaignLink>
                </li>
                <li>
                  <CampaignLink href={`/${locale}/privacidade`}>{c.privacy}</CampaignLink>
                </li>
                <li className="footer-cookie">
                  <CookiePreferencesButton locale={locale} />
                </li>
              </ul>
              <p className="small">
                <ContactLinks />
              </p>
            </div>
          </div>
          <div className="footer-bottom">
            <span>
              {c.brandLine} {publicSite.legalName} · {publicSite.taxId} · Brasil
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}

'use client'

import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useId, useState } from 'react'
import type { Locale } from '@/lib/i18n/routing'
import { setBuyingCountry } from '@/modules/launch/actions'
import { launchCopy } from '../content/copy'
import { Icon } from './Icon'
import { useCurrentCampaign } from './CampaignLink'
import { publicCampaignHref } from '../content/campaign-navigation'
import { StoreCartLink } from '@/modules/store/ui/CartLink'
import { storeCopy } from '@/modules/store/content/copy'

const otherCountry = { pt: 'Outro país', en: 'Another country', es: 'Otro país', fr: 'Autre pays' }

const countries = [
  'PT',
  'BR',
  'ES',
  'FR',
  'DE',
  'LU',
  'CH',
  'GB',
  'IE',
  'US',
  'AO',
  'MZ',
  'CV',
  'XX',
]
export function CountryChooser({
  locale,
  country,
  compact = false,
}: {
  locale: Locale
  country: string | null
  compact?: boolean
}) {
  const c = launchCopy(locale),
    pathname = usePathname(),
    countryId = useId()
  const names = new Intl.DisplayNames([locale], { type: 'region' })
  return (
    <form
      action={async (data) => {
        await setBuyingCountry({
          country: String(data.get('country') ?? ''),
          returnTo: pathname + window.location.search,
        })
      }}
      className={compact ? 'country-form country-form--compact' : 'country-prompt'}
    >
      {!compact && <Icon name="globe" />}
      <div className="stack stack--sm">
        {!compact && (
          <>
            <h3>{c.chooseCountry}</h3>
            <p>{c.countryHint}</p>
          </>
        )}
        <div className="country-prompt__row">
          <label className={compact ? 'sr-only' : 'field__label'} htmlFor={countryId}>
            {c.country}
          </label>
          <select
            className="select"
            id={countryId}
            name="country"
            defaultValue={country ?? ''}
            required
          >
            <option value="" disabled>
              {c.chooseCountry}
            </option>
            {countries.map((code) => (
              <option value={code} key={code}>
                {code === 'XX' ? otherCountry[locale] : (names.of(code) ?? code)}
              </option>
            ))}
          </select>
          <button type="submit" className={compact ? 'link-btn' : 'btn btn--primary'}>
            {country ? c.change : c.continue}
          </button>
        </div>
      </div>
    </form>
  )
}

export function SiteHeader({ locale, country }: { locale: Locale; country: string | null }) {
  const [open, setOpen] = useState(false),
    [countryOpen, setCountryOpen] = useState(false)
  const c = launchCopy(locale),
    pathname = usePathname()
  const campaign = useCurrentCampaign()
  const campaignSuffix =
    campaign && /^[a-z0-9-]{1,120}$/.test(campaign)
      ? `?campaign=${encodeURIComponent(campaign)}`
      : ''
  const links = [
    ['/livros', c.books],
    ['/missao', c.mission],
    ['/loja/novidades', storeCopy(locale).news],
    ['/ajuda', c.help],
  ]
  const countryName = country
    ? country === 'XX'
      ? otherCountry[locale]
      : new Intl.DisplayNames([locale], { type: 'region' }).of(country)
    : c.country
  const suffix = pathname.replace(/^\/(pt|en|es|fr)(?=\/|$)/, '') || ''
  return (
    <>
      <a className="skip" href="#conteudo">
        {c.skip}
      </a>
      <header className="site-header">
        <div className="wrap site-header__in">
          <a className="brand" href={`/${locale}${campaignSuffix}`} aria-label="NerLev">
            <Image
              src="/brand/nerlev-launch-logo.png"
              alt="NerLev"
              width={1584}
              height={413}
              priority
            />
          </a>
          <nav className="nav desktop-nav" aria-label={c.menu}>
            {links.map(([href, label]) => (
              <a href={`/${locale}${href}${campaignSuffix}`} key={href}>
                {label}
              </a>
            ))}
          </nav>
          <div className="header-actions">
            <StoreCartLink locale={locale} />
            <button
              type="button"
              className="country-btn"
              onClick={() => setCountryOpen(!countryOpen)}
              aria-expanded={countryOpen}
              aria-label={`${c.country}: ${countryName}`}
            >
              <Icon name="globe" />
              <span className="country-btn__label">{countryName}</span>
              <span className="country-btn__code">{country ?? '—'}</span>
            </button>
            <div className="lang" aria-label={c.language}>
              {(['pt', 'en', 'es', 'fr'] as Locale[]).map((lang) => (
                <a
                  lang={lang}
                  href={publicCampaignHref(`/${lang}${suffix}`, campaign)}
                  key={lang}
                  aria-current={locale === lang ? 'true' : undefined}
                >
                  {lang.toUpperCase()}
                </a>
              ))}
            </div>
            <a
              className="btn btn--primary btn--sm header-reserve"
              href={`/${locale}/comprar/B01-pt`}
            >
              {storeCopy(locale).choose}
            </a>
            <button
              className="menu-btn menu-toggle"
              type="button"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? c.close : c.menu}
            >
              <Icon name={open ? 'close' : 'menu'} />
            </button>
          </div>
        </div>
        {countryOpen && (
          <div className="wrap header-country">
            <CountryChooser locale={locale} country={country} compact />
          </div>
        )}
        {open && (
          <nav className="mobile-navigation" id="mobile-nav" aria-label={c.menu}>
            {links.map(([href, label]) => (
              <a
                href={`/${locale}${href}${campaignSuffix}`}
                key={href}
                onClick={() => setOpen(false)}
              >
                {label}
              </a>
            ))}
            <a href={publicCampaignHref(`/${locale}/descobrir`, campaign)}>{c.quiz}</a>
            <div className="lang lang--mobile">
              {(['pt', 'en', 'es', 'fr'] as Locale[]).map((lang) => (
                <a
                  lang={lang}
                  href={publicCampaignHref(`/${lang}${suffix}`, campaign)}
                  key={lang}
                  aria-current={locale === lang ? 'true' : undefined}
                >
                  {lang.toUpperCase()}
                </a>
              ))}
            </div>
          </nav>
        )}
      </header>
    </>
  )
}

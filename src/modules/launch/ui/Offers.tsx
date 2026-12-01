import { CampaignLink } from './CampaignLink'
import type { Locale } from '@/lib/i18n/routing'
import type { LaunchContext, PublicPickupPoint } from '@/modules/commerce/domain/types'
import { launchCopy, money } from '../content/copy'
import { presaleDisplay } from '../content/presale-display'
import { publicSite } from '../content/site'
import { CountryChooser } from './SiteHeader'
import { Icon } from './Icon'

export function PickupPointCard({ point, locale }: { point: PublicPickupPoint; locale: Locale }) {
  const c = launchCopy(locale)
  return (
    <div className="point">
      <Icon name="church" />
      <div className="stack stack--sm">
        <p className="point__name">{point.name}</p>
        <p className="small">
          {c.locality}: {point.city}
        </p>
        <p className="small">
          {c.address}: {point.address.line1}
          {point.address.line2 ? `, ${point.address.line2}` : ''}, {point.address.city}
        </p>
        <p className="small">{point.instructions || c.appointment}</p>
        <p className="small">
          <CampaignLink href={`mailto:${point.contact.email}`}>{point.contact.email}</CampaignLink>{' '}
          ·{' '}
          <CampaignLink href={point.contact.whatsappUrl} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </CampaignLink>
        </p>
        <span className="chip chip--free">{c.pickup}</span>
      </div>
    </div>
  )
}

export function Offers({
  context,
  compact = false,
  campaignSlug,
}: {
  context: LaunchContext
  compact?: boolean
  campaignSlug?: string
}) {
  const locale = context.locale,
    c = launchCopy(locale),
    campaign = campaignSlug ?? (context.kind === 'portugal' ? context.campaign?.slug : undefined),
    suffix = campaign ? '?campaign=' + encodeURIComponent(campaign) : ''
  if (context.kind === 'country_required') return <CountryChooser locale={locale} country={null} />
  if (context.kind === 'international')
    return (
      <div className="stack stack--lg">
        <CountryChooser locale={locale} country={context.country} compact />
        <div className="options">
          <article className="opt opt--paid">
            <span className="chip chip--interest">{c.international}</span>
            <h3>{context.purchase ? c.amazonTitle : c.noChannel}</h3>
            <p>{context.purchase ? c.amazonText : c.newsText}</p>
            {context.purchase && (
              <>
                <p className="small" lang={context.purchase.editionLanguage}>
                  {context.purchase.editionTitle} · {context.purchase.editionLanguage.toUpperCase()}
                </p>
                <div className="opt__cta">
                  <CampaignLink
                    className="btn btn--light btn--block"
                    href={context.purchase.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {c.amazonCta} ↗
                  </CampaignLink>
                  <p className="small">{c.external}</p>
                </div>
              </>
            )}
          </article>
          <article className="opt">
            <span className="chip chip--free">{c.free}</span>
            <h3>{c.noInternational}</h3>
            <p>{c.newsText}</p>
            <div className="opt__cta">
              <CampaignLink
                className="btn btn--secondary btn--block"
                href={`/${locale}/reservar${suffix}`}
              >
                {c.noInternational}
              </CampaignLink>
            </div>
          </article>
        </div>
        {context.campaignOrigin && (
          <p className="small">
            {c.origin} {context.campaignOrigin}.
          </p>
        )}
      </div>
    )
  const sale = presaleDisplay(context.offer, context.checkoutAvailable, locale)
  return (
    <div className="stack stack--lg">
      <CountryChooser locale={locale} country="PT" compact />
      <p className="synth">
        <Icon name="church" />
        {c.presale} · {c.pickup.toLowerCase()}
      </p>
      <div className={`options ${compact ? 'options--compact' : ''}`}>
        <article className="opt opt--free">
          <div className="opt__top">
            <span className="chip chip--free">{c.free}</span>
          </div>
          <h3>{c.interest}</h3>
          <p>{c.interestText}</p>
          <div className="opt__price">
            <strong>{money(0, locale)}</strong>
          </div>
          <ul className="opt__list">
            <li>
              <Icon name="check" />
              {c.freeNote}
            </li>
            <li>
              <Icon name="church" />
              {c.pointOptional}
            </li>
          </ul>
          <div className="opt__cta">
            <CampaignLink
              className="btn btn--secondary btn--block"
              href={`/${locale}/reservar${suffix}`}
            >
              {c.freeCta}
            </CampaignLink>
            <p className="small">{c.freeNote}</p>
          </div>
        </article>
        <article className={`opt ${sale.canCheckout ? 'opt--paid' : 'opt--closed'}`}>
          <div className="opt__top">
            <span className="chip chip--interest">{c.presale}</span>
          </div>
          <h3>{sale.title}</h3>
          <p>{c.paidText}</p>
          {sale.message && <p>{sale.message}</p>}
          <div className="opt__price">
            <strong>{money(context.offer.unitAmountMinor, locale)}</strong>
            <span>{c.perCopy}</span>
          </div>
          <p className="small">
            {c.finalPrice} {sale.deadline} {c.readiness}
          </p>
          {sale.sessionDeadline && <p className="small">{sale.sessionDeadline}</p>}
          {sale.processingNote && (
            <p className="small">
              {sale.processingNote}{' '}
              <CampaignLink href={`/${locale}/pedido/recuperar`}>{c.track}</CampaignLink>
            </p>
          )}
          <ul className="opt__list">
            <li>
              <Icon name="check" />
              {c.assured}
            </li>
            <li>
              <Icon name="church" />
              {c.pointHint}
            </li>
            <li>
              <Icon name="clock" />
              {c.paidNotReady}
            </li>
          </ul>
          <div className="opt__cta">
            {sale.canCheckout ? (
              <CampaignLink
                className="btn btn--light btn--block"
                href={`/${locale}/pre-venda${suffix}`}
              >
                {c.buy}
              </CampaignLink>
            ) : (
              <CampaignLink
                className="btn btn--secondary btn--block"
                href={`/${locale}/reservar${suffix}`}
              >
                {c.freeCta}
              </CampaignLink>
            )}
          </div>
        </article>
      </div>
      <p className="small muted">
        {c.noPost} {c.transport}
      </p>
    </div>
  )
}

export function PickupHow({ locale }: { locale: Locale }) {
  const c = launchCopy(locale)
  return (
    <ol className="howto">
      {c.how.map((heading, index) => (
        <li key={heading}>
          <span className="howto__n">{index + 1}</span>
          <h3>{heading}</h3>
          <p>{c.howText[index]}</p>
        </li>
      ))}
    </ol>
  )
}

export function BookActions({ locale, campaignSlug }: { locale: Locale; campaignSlug?: string }) {
  const c = launchCopy(locale),
    suffix = campaignSlug ? `?campaign=${encodeURIComponent(campaignSlug)}` : ''
  return (
    <div className="row">
      <CampaignLink
        className="btn btn--primary"
        href={`/${locale}/livros/${publicSite.bookSlug}${suffix}#reservas`}
      >
        {c.options}
        <Icon name="arrow" />
      </CampaignLink>
      <CampaignLink
        className="btn btn--secondary"
        href={`/${locale}/livros/${publicSite.bookSlug}/amostra${suffix}`}
      >
        <Icon name="book" />
        {c.sample}
      </CampaignLink>
    </div>
  )
}

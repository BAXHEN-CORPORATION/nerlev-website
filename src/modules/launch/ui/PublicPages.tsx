import { CampaignLink } from './CampaignLink'
import Image from 'next/image'
import type { Locale } from '@/lib/i18n/routing'
import type { Book } from '@/modules/catalog/domain'
import { coverFor } from '@/modules/catalog/domain'
import type { LaunchContext } from '@/modules/commerce/domain/types'
import { launchCopy } from '../content/copy'
import { presaleDeadline, presaleDisplay } from '../content/presale-display'
import { publicSite } from '../content/site'
import { christmasSample } from '../content/sample'
import { BookMockup } from './BookMockup'
import { BookActions, Offers, PickupHow, PickupPointCard } from './Offers'
import { Media } from './Media'
import { Icon } from './Icon'
import { ContactLinks } from './SiteFrame'
import { CountryChooser } from './SiteHeader'
import { SampleReader } from './SampleReader'
import { PartnerForm, HelpForm } from './SupportForms'

const bookPath = (locale: Locale) => `/${locale}/livros/${publicSite.bookSlug}`

export function SamplePreview({ locale, campaignSlug }: { locale: Locale; campaignSlug?: string }) {
  const c = launchCopy(locale),
    s = christmasSample[0],
    suffix = campaignSlug ? `?campaign=${encodeURIComponent(campaignSlug)}` : ''
  return (
    <section className="sec sec--sand" aria-labelledby="sample-preview">
      <div className="wrap">
        <div className="split sample-intro">
          <div className="stack">
            <span className="eyebrow">{c.sample}</span>
            <h2 id="sample-preview">{c.sampleTitle}</h2>
          </div>
          <p className="lead">{c.sampleLead}</p>
        </div>
        <figure className="spread">
          <Media
            src={s.src}
            alt={s.alt}
            width={2400}
            height={1218}
            className="spread__img"
            sizes="(max-width:1240px) 96vw,1200px"
            retryLabel={c.retry}
          />
          <div className="folios" aria-hidden="true">
            <span>4</span>
            <span>5</span>
          </div>
        </figure>
        <div className="row sample-preview-actions">
          <p className="small muted">{c.edition}</p>
          <CampaignLink className="btn btn--primary" href={`${bookPath(locale)}/amostra${suffix}`}>
            {c.sample}
            <Icon name="arrow" />
          </CampaignLink>
        </div>
      </div>
    </section>
  )
}

export function Faq({ context }: { context: LaunchContext }) {
  const c = launchCopy(context.locale)
  const questions =
    context.kind === 'portugal'
      ? [
          [c.interest, c.freeNote],
          [c.pickup, c.appointment],
          [c.print, c.christmasTiming],
          [c.paymentPending, c.paymentPendingText],
          [c.terms, c.legalRefund],
        ]
      : [
          [c.country, c.countryHint],
          [c.sample, c.sampleLead],
          [c.noInternational, c.newsText],
        ]
  return (
    <div className="faq">
      {questions.map(([question, answer]) => (
        <details key={question}>
          <summary>
            {question}
            <Icon name="plus" />
          </summary>
          <div className="faq__a">
            <p>{answer}</p>
          </div>
        </details>
      ))}
    </div>
  )
}

export function LaunchBookCards({ locale, books }: { locale: Locale; books: Book[] }) {
  const c = launchCopy(locale)
  return (
    <div className="cards2">
      {[...books]
        .sort((a, b) => (a.id === 'S01' ? -1 : b.id === 'S01' ? 1 : 0))
        .map((book) => (
          <article className="bcard" key={book.id}>
            <CampaignLink
              className="bcard__cover"
              href={`/${locale}/livros/${book.slug}`}
              aria-hidden="true"
              tabIndex={-1}
            >
              <Media
                src={coverFor(book, locale).src}
                alt=""
                width={1200}
                height={1218}
                sizes="(max-width:599px) 45vw,220px"
                retryLabel={c.retry}
              />
            </CampaignLink>
            <div className="bcard__body">
              <span className="eyebrow">{book.id === 'S01' ? c.badge : c.collection}</span>
              <h3 className="bcard__title">
                <CampaignLink
                  href={`/${locale}/livros/${book.slug}`}
                  lang={book.id === 'S01' ? 'pt' : locale}
                >
                  {book.title[locale]}
                </CampaignLink>
              </h3>
              <p className="bcard__sub" lang={book.id === 'S01' ? 'pt' : locale}>
                {book.subtitle[locale]}
              </p>
              <p>{book.id === 'S01' ? c.heroLead : c.b01Text}</p>
              <div className="bcard__foot">
                <CampaignLink
                  className="btn btn--secondary btn--sm"
                  href={`/${locale}/livros/${book.slug}`}
                >
                  {c.options}
                  <Icon name="arrow" />
                </CampaignLink>
                {book.id === 'S01' && (
                  <CampaignLink className="link-btn" href={`${bookPath(locale)}/amostra`}>
                    {c.sample}
                  </CampaignLink>
                )}
              </div>
            </div>
          </article>
        ))}
    </div>
  )
}

export function LaunchHome({ context, books }: { context: LaunchContext; books: Book[] }) {
  const locale = context.locale,
    c = launchCopy(locale)
  return (
    <main id="conteudo">
      <section className="hero" aria-labelledby="h1">
        <div className="wrap hero__grid">
          <div className="hero__text">
            <p className="brandline">
              <Image src="/brand/nerlev-launch-icon.png" alt="" width={240} height={317} />
              {c.tagline}
            </p>
            <span className="eyebrow">{c.badge}</span>
            <h1 className="hero__title" id="h1">
              {c.hero}
            </h1>
            <p className="lead measure">{c.heroLead}</p>
            <BookActions
              locale={locale}
              campaignSlug={context.kind === 'portugal' ? context.campaign?.slug : undefined}
            />
            {context.kind === 'portugal' && (
              <p className="synth">
                <Icon name="church" />
                {c.presale} · {c.pickup.toLowerCase()}
              </p>
            )}
            <p className="hero__meta">
              {c.age} · {c.edition}
            </p>
          </div>
          <div className="hero__visual">
            <div className="arch">
              <span className="arch__star" aria-hidden="true" />
              <BookMockup locale={locale} priority />
            </div>
          </div>
        </div>
      </section>
      <SamplePreview
        locale={locale}
        campaignSlug={context.kind === 'portugal' ? context.campaign?.slug : undefined}
      />
      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <h2>{c.readTogether}</h2>
            <p className="lead">{c.togetherLead}</p>
          </div>
          <ul className="ideas">
            {[c.sample, c.storyTitle, c.readTogether].map((heading, index) => (
              <li key={heading}>
                <Icon name={(['book', 'heart', 'church'] as const)[index] ?? 'book'} />
                <h3>{heading}</h3>
                <p>{[c.sampleLead, c.heroLead, c.togetherLead][index]}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="sec sec--paper" id="reservas">
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">{c.options}</span>
            <h2>{c.chooseOffer}</h2>
          </div>
          <Offers context={context} />
        </div>
      </section>
      <section className="sec">
        <div className="wrap mission-teaser">
          <Image src="/brand/nerlev-launch-icon.png" alt="" width={240} height={317} />
          <div className="stack stack--lg">
            <span className="eyebrow">{c.mission}</span>
            <h2>{c.missionTitle}</h2>
            <p className="lead">{c.missionText}</p>
            <CampaignLink className="link-btn" href={`/${locale}/missao`}>
              {c.mission}
              <Icon name="arrow" />
            </CampaignLink>
          </div>
        </div>
      </section>
      <section className="sec sec--blue">
        <div className="wrap band">
          <div className="stack stack--lg">
            <span className="eyebrow">{c.churches}</span>
            <h2>{c.partnerTitle}</h2>
            <p>{c.partnerLead}</p>
            <CampaignLink className="btn btn--gold" href={`/${locale}/parceiros`}>
              {c.churches}
              <Icon name="arrow" />
            </CampaignLink>
          </div>
          <Media
            src={christmasSample[1].small}
            alt={christmasSample[1].alt}
            width={1200}
            height={609}
            className="band__img"
            retryLabel={c.retry}
          />
        </div>
      </section>
      <section className="sec sec--sand">
        <div className="wrap">
          <div className="sec-head">
            <h2>{c.booksTitle}</h2>
          </div>
          <LaunchBookCards locale={locale} books={books} />
        </div>
      </section>
      <section className="sec">
        <div className="wrap wrap--narrow">
          <h2 className="section-heading">{c.help}</h2>
          <Faq context={context} />
          <p className="section-link">
            <CampaignLink className="link-btn" href={`/${locale}/ajuda`}>
              {c.help}
              <Icon name="arrow" />
            </CampaignLink>
          </p>
        </div>
      </section>
    </main>
  )
}

export function ChristmasBookPage({ context }: { context: LaunchContext }) {
  const locale = context.locale,
    c = launchCopy(locale)
  return (
    <main id="conteudo">
      <section className="sec sec--tight">
        <div className="wrap">
          <ol className="crumbs crumbs--light">
            <li>
              <CampaignLink href={`/${locale}/livros`}>{c.books}</CampaignLink>
            </li>
            <li aria-current="page">
              <span lang="pt">{c.bookTitle}</span>
            </li>
          </ol>
          <div className="product-hero">
            <div className="product-hero__art">
              <BookMockup locale={locale} priority />
            </div>
            <div className="stack stack--lg">
              <span className="eyebrow">{c.badge}</span>
              <div className="stack stack--sm">
                <h1 id="h1" lang="pt">
                  {c.bookTitle}
                </h1>
                <p className="book-subtitle" lang="pt">
                  {c.bookSubtitle}
                </p>
                <p className="small">
                  {c.author} · {c.collection}
                </p>
              </div>
              <p className="lead">{c.heroLead}</p>
              <BookActions
                locale={locale}
                campaignSlug={context.kind === 'portugal' ? context.campaign?.slug : undefined}
              />
              {context.kind === 'portugal' && (
                <p className="synth">
                  <Icon name="church" />
                  {c.presale} · {c.pickup.toLowerCase()}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
      <div className="facts">
        <div className="wrap">
          <ul>
            {[c.edition, c.pages, c.format, c.age].map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </div>
      </div>
      <section className="sec">
        <div className="wrap split">
          <div className="stack stack--lg">
            <span className="eyebrow">{c.storyTitle}</span>
            <h2>{c.storyTitle}</h2>
            <p className="lead">{c.heroLead}</p>
            <p>{c.story}</p>
          </div>
          <Media
            src={christmasSample[0].small}
            alt={christmasSample[0].alt}
            width={1200}
            height={609}
            className="book-flat"
            retryLabel={c.retry}
          />
        </div>
      </section>
      <SamplePreview
        locale={locale}
        campaignSlug={context.kind === 'portugal' ? context.campaign?.slug : undefined}
      />
      <section className="sec">
        <div className="wrap wrap--narrow">
          <h2 className="section-heading">{c.readTogether}</h2>
          <p className="lead">{c.togetherLead}</p>
        </div>
      </section>
      <section className="sec sec--paper" id="reservas">
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">{c.options}</span>
            <h2>{c.chooseOffer}</h2>
          </div>
          <Offers context={context} />
        </div>
      </section>
      {context.kind === 'portugal' && (
        <>
          <section className="sec">
            <div className="wrap">
              <div className="sec-head">
                <span className="eyebrow">{c.pickup}</span>
                <h2>{c.pickupTitle}</h2>
                <p className="lead">{c.noPost}</p>
              </div>
              <PickupHow locale={locale} />
              <div className="split pickup-information">
                <div className="panel stack">
                  <h3>{c.points}</h3>
                  {context.points.length ? (
                    context.points.map((point) => (
                      <PickupPointCard key={point.key} point={point} locale={locale} />
                    ))
                  ) : (
                    <p>{c.noPoints}</p>
                  )}
                </div>
                <div className="notice notice--info">
                  <Icon name="clock" />
                  <div className="stack stack--sm">
                    <p>{c.print}</p>
                    <p>{c.christmasTiming}</p>
                    <p>{c.transport}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
          <section className="sec sec--sand">
            <div className="wrap wrap--narrow stack stack--lg">
              <span className="eyebrow">{c.presale}</span>
              <h2>{c.assured}</h2>
              <p className="lead">
                {presaleDeadline(context.kind === 'portugal' ? context.offer : null, locale)}{' '}
                {c.readiness}
              </p>
              <p>{c.christmasTiming}</p>
            </div>
          </section>
        </>
      )}
      <section className="sec">
        <div className="wrap wrap--narrow">
          <h2 className="section-heading">{c.help}</h2>
          <Faq context={context} />
          <p className="section-link">
            <CampaignLink className="link-btn" href={`/${locale}/termos`}>
              {c.terms}
              <Icon name="arrow" />
            </CampaignLink>
          </p>
        </div>
      </section>
    </main>
  )
}

export function SamplePage({ context }: { context: LaunchContext }) {
  const locale = context.locale,
    c = launchCopy(locale)
  return (
    <main id="conteudo">
      <section className="sec sec--tight">
        <div className="wrap">
          <div className="sec-head">
            <CampaignLink className="back" href={bookPath(locale)}>
              ← {c.backBook}
            </CampaignLink>
            <span className="eyebrow">{c.sample}</span>
            <h1 id="h1" lang="pt">
              {c.bookTitle}
            </h1>
            <p>{c.sampleLead}</p>
            <p className="small muted">{c.edition}</p>
          </div>
          <SampleReader locale={locale} />
        </div>
      </section>
      <section className="sec sec--sand">
        <div className="wrap">
          <h2 className="section-heading">{c.chooseOffer}</h2>
          <Offers context={context} />
        </div>
      </section>
    </main>
  )
}

export function CollectionPage({ context, books }: { context: LaunchContext; books: Book[] }) {
  const c = launchCopy(context.locale)
  return (
    <main id="conteudo">
      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">NerLev</span>
            <h1 id="h1">{c.booksTitle}</h1>
            <p className="lead">{c.togetherLead}</p>
          </div>
          <LaunchBookCards locale={context.locale} books={books} />
        </div>
      </section>
      <section className="sec sec--sand">
        <div className="wrap">
          <div className="sec-head">
            <h2>{c.christmas}</h2>
          </div>
          <Offers context={context} />
        </div>
      </section>
    </main>
  )
}

export function OtherBookPage({
  context,
  book,
  purchase,
}: {
  context: LaunchContext
  book: Book
  purchase: { url: string; editionLanguage: string; editionTitle: string } | null
}) {
  const locale = context.locale,
    c = launchCopy(locale)
  return (
    <main id="conteudo">
      <section className="sec">
        <div className="wrap">
          <ol className="crumbs crumbs--light">
            <li>
              <CampaignLink href={`/${locale}/livros`}>{c.books}</CampaignLink>
            </li>
            <li aria-current="page">{book.title[locale]}</li>
          </ol>
          <div className="product-hero">
            <Media
              src={coverFor(book, locale).src}
              alt={book.title[locale]}
              width={1200}
              height={1218}
              className="book-flat product-hero__b01"
              priority
              sizes="(max-width:899px) 75vw,420px"
              retryLabel={c.retry}
            />
            <div className="stack stack--lg">
              <span className="eyebrow">{c.collection}</span>
              <h1 id="h1">{book.title[locale]}</h1>
              <p className="book-subtitle">{book.subtitle[locale]}</p>
              <p>{c.author}</p>
              <p className="lead">{c.b01Text}</p>
              {context.kind === 'country_required' ? (
                <CountryChooser locale={locale} country={null} />
              ) : context.kind === 'international' && purchase ? (
                <div className="stack">
                  <p>
                    {purchase.editionTitle} · {purchase.editionLanguage.toUpperCase()}
                  </p>
                  <CampaignLink
                    className="btn btn--primary"
                    href={purchase.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {c.amazonCta} ↗
                  </CampaignLink>
                  <p className="small">
                    {c.external} {c.amazonText}
                  </p>
                </div>
              ) : (
                <div className="notice notice--info">
                  <p>
                    {c.noChannel} <CampaignLink href={`/${locale}/ajuda`}>{c.help}</CampaignLink>
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
      <section className="sec sec--sand">
        <div className="wrap wrap--narrow stack stack--lg">
          <span className="eyebrow">{c.badge}</span>
          <h2 lang="pt">{c.bookTitle}</h2>
          <p>{c.heroLead}</p>
          <BookActions locale={locale} />
        </div>
      </section>
    </main>
  )
}

export function CampaignPage({ context, slug }: { context: LaunchContext; slug: string }) {
  const locale = context.locale,
    c = launchCopy(locale)
  const campaign = context.kind === 'portugal' ? context.campaign : null
  const campaignSale =
    context.kind === 'portugal' ? presaleDisplay(context.offer, false, locale) : null
  const origin = context.kind === 'international' ? context.campaignOrigin : campaign?.churchName
  if (context.kind === 'portugal' && !campaign)
    return <UnavailablePage locale={locale} title={c.unavailable} />
  const point =
    campaign && context.kind === 'portugal'
      ? context.points.find((p) => p.key === campaign.suggestedPickupPointKey)
      : null
  return (
    <main id="conteudo">
      {origin && (
        <div className="campaign-top">
          <div className="wrap campaign-top__in">
            <span className="chip chip--interest">{c.christmas}</span>
            <strong>{origin}</strong>
          </div>
        </div>
      )}
      <section className="hero">
        <div className="wrap hero__grid">
          <div className="hero__text">
            <span className="eyebrow">{c.badge}</span>
            <h1 className="hero__title" id="h1">
              {c.partnerTitle}
            </h1>
            {origin && (
              <p>
                {c.origin} <strong>{origin}</strong>.
              </p>
            )}
            <p className="lead">{c.heroLead}</p>
            <p className="hero__meta" lang="pt">
              <em>{c.bookTitle}</em> — {c.bookSubtitle} · Leonardo Rebouças Batista
            </p>
            <BookActions locale={locale} campaignSlug={slug} />
          </div>
          <div className="hero__visual">
            <div className="arch">
              <span className="arch__star" aria-hidden="true" />
              <BookMockup locale={locale} priority />
            </div>
          </div>
        </div>
      </section>
      <section className="sec sec--paper">
        <div className="wrap stack stack--lg">
          <h2>{c.chooseOffer}</h2>
          {campaign && campaignSale && campaign.status !== 'active' ? (
            <div className="notice notice--info">
              <p>
                {campaignSale.title} {campaignSale.message}
              </p>
            </div>
          ) : null}
          <Offers
            context={
              context.kind === 'portugal' && campaign?.status !== 'active'
                ? { ...context, checkoutAvailable: false }
                : context
            }
            campaignSlug={slug}
          />
          {context.kind === 'portugal' && point && (
            <div className="panel stack campaign-pickup">
              <h2>{c.pickup}</h2>
              <PickupPointCard point={point} locale={locale} />
              <p className="small">
                {c.pointHint} {c.originSeparate}
              </p>
            </div>
          )}
        </div>
      </section>
      {context.kind === 'portugal' && (
        <section className="sec">
          <div className="wrap">
            <h2 className="section-heading">{c.pickupTitle}</h2>
            <PickupHow locale={locale} />
          </div>
        </section>
      )}
      <section className="sec sec--sand">
        <div className="wrap stack">
          <h2>{c.help}</h2>
          <p>
            <ContactLinks />
          </p>
          <p className="small">
            <CampaignLink href={`/${locale}/igrejas/${encodeURIComponent(slug)}/natal`}>
              {c.christmas} · {origin ?? 'NerLev'}
            </CampaignLink>
          </p>
        </div>
      </section>
    </main>
  )
}

export function MissionPage({ locale }: { locale: Locale }) {
  const c = launchCopy(locale)
  return (
    <main id="conteudo">
      <section className="sec">
        <div className="wrap mission-teaser">
          <Image src="/brand/nerlev-launch-icon.png" alt="" width={240} height={317} />
          <div className="stack stack--lg">
            <span className="eyebrow">{c.mission}</span>
            <h1 id="h1">{c.missionTitle}</h1>
            <p className="lead">{c.missionText}</p>
            <p>{c.togetherLead}</p>
            <BookActions locale={locale} />
          </div>
        </div>
      </section>
      <section className="sec sec--sand">
        <div className="wrap wrap--narrow stack stack--lg">
          <h2>{c.quizTitle}</h2>
          <p>{c.quizText}</p>
          <CampaignLink className="btn btn--primary" href={`/${locale}/descobrir`}>
            {c.quiz}
            <Icon name="arrow" />
          </CampaignLink>
        </div>
      </section>
    </main>
  )
}

export function PartnersPage({ locale }: { locale: Locale }) {
  const c = launchCopy(locale)
  return (
    <main id="conteudo">
      <section className="sec sec--tight">
        <div className="wrap wrap--mid">
          <div className="sec-head">
            <span className="eyebrow">{c.churches}</span>
            <h1 id="h1">{c.partnerTitle}</h1>
            <p className="lead">{c.partnerLead}</p>
          </div>
          <div className="cards2">
            <article className="panel stack">
              <Icon name="heart" />
              <h2>{c.promote}</h2>
              <p>{c.promoteText}</p>
            </article>
            <article className="panel stack">
              <Icon name="church" />
              <h2>{c.pointRole}</h2>
              <p>{c.pointRoleText}</p>
            </article>
          </div>
          <p className="small muted section-link">{c.noAutoPartner}</p>
          <div className="section-link">
            <PartnerForm locale={locale} />
          </div>
        </div>
      </section>
    </main>
  )
}

export function HelpPage({ context }: { context: LaunchContext }) {
  const locale = context.locale,
    c = launchCopy(locale)
  return (
    <main id="conteudo">
      <section className="sec sec--tight">
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">{c.help}</span>
            <h1 id="h1">{c.contactTitle}</h1>
            <p className="lead">{c.contactLead}</p>
            <p>
              <ContactLinks />
            </p>
          </div>
          <div className="flow">
            <div className="stack stack--lg">
              <Faq context={context} />
              <HelpForm locale={locale} />
            </div>
            <aside className="flow__aside">
              <div className="summary stack">
                <h2>{c.help}</h2>
                <p>
                  <ContactLinks />
                </p>
                <p className="small">{c.reference}</p>
                <CampaignLink href={`/${locale}/pedido/recuperar`}>{c.recover}</CampaignLink>
                <CampaignLink href={`/${locale}/termos`}>{c.terms}</CampaignLink>
                <CampaignLink href={`/${locale}/privacidade`}>{c.privacy}</CampaignLink>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </main>
  )
}

export function TermsPage({ context }: { context: LaunchContext }) {
  const locale = context.locale,
    c = launchCopy(locale),
    ready = context.kind === 'portugal' && context.offer.legalReady
  const sale =
    context.kind === 'portugal'
      ? presaleDisplay(context.offer, context.checkoutAvailable, locale)
      : null
  const sections = [
    [
      c.seller,
      <>
        {publicSite.legalName}, {publicSite.taxId}. {publicSite.address}. <ContactLinks />
      </>,
    ],
    [
      c.christmas,
      <>
        <span lang="pt">
          {c.bookTitle} — {c.bookSubtitle}
        </span>
        . {c.edition}. {c.pages}. {c.format}.
      </>,
    ],
    [c.interest, c.legalFree],
    [
      c.presale,
      `${c.legalSupply} ${presaleDeadline(context.kind === 'portugal' ? context.offer : null, locale)} ${sale?.sessionDeadline ?? ''} ${sale?.processingNote ?? ''} ${c.paidNotReady}`,
    ],
    [c.price, `${c.finalPrice} €10 ${c.perCopy}. ${c.transport}`],
    [c.pickup, `${c.noPost} ${c.appointment}`],
    [c.print, c.christmasTiming],
    [c.help, c.legalRefund],
  ]
  return (
    <main id="conteudo">
      <section className="sec sec--tight">
        <div className="wrap wrap--narrow stack stack--lg">
          <span className="eyebrow">NerLev</span>
          <h1 id="h1">{c.terms}</h1>
          <p className="lead">{c.legalLead}</p>
          {!ready && (
            <div className="notice notice--info">
              <p>{c.legalPending}</p>
            </div>
          )}
          {sections.map(([heading, body], index) => (
            <section key={index} className="legal__sec">
              <h2>{heading}</h2>
              <p>{body}</p>
            </section>
          ))}
        </div>
      </section>
    </main>
  )
}

export function UnavailablePage({ locale, title }: { locale: Locale; title?: string }) {
  const c = launchCopy(locale)
  return (
    <main id="conteudo">
      <section className="sec">
        <div className="wrap wrap--narrow final">
          <Image src="/brand/nerlev-launch-icon.png" alt="" width={120} height={158} />
          <h1 id="h1">{title ?? c.notFound}</h1>
          <p className="lead">{c.notFoundText}</p>
          <BookActions locale={locale} />
          <CampaignLink className="link-btn" href={`/${locale}/ajuda`}>
            {c.help}
          </CampaignLink>
        </div>
      </section>
    </main>
  )
}

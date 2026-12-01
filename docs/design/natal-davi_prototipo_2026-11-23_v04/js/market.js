/* v02 — País de compra, pontos de levantamento, campanhas por igreja e destinos Amazon.
   Regras: o país é uma escolha visível e alterável (nunca o idioma nem a localização do dispositivo);
   pré-venda NerLev só em Portugal, com levantamento em igrejas participantes, sem correio;
   Amazon só fora de Portugal e só com destino conferido. A v04 acrescenta um ponto real em launch-data.js; os restantes são de demonstração. */
(function () {
  'use strict';
  const NL = window.NL;
  const S = NL.S;
  const t = NL.t;
  const ic = NL.icon;
  const esc = NL.esc;
  const U = NL.ui;

  Object.assign(S, {
    country: null,        // ISO 3166-1 alfa-2; null = ainda não escolhido
    campaign: null,       // slug da campanha de origem (divulgação)
    countryDialog: false,
    amazonCheck: 'demo',  // 'demo' = destinos tratados como conferidos (demonstração) | 'none'
    noPoints: false,      // simula ausência de pontos ativos
    tbdVisible: true,     // marcações "a confirmar" visíveis na página
  });

  /* ---------- Países ---------- */
  NL.countryCodes = ['PT', 'BR', 'AO', 'MZ', 'CV', 'ES', 'FR', 'DE', 'LU', 'CH', 'GB', 'IE', 'US', 'XX'];
  NL.countryName = (code) => {
    if (!code) return '';
    if (code === 'XX') return t('market.otherCountry');
    try { return new Intl.DisplayNames([NL.loc().meta.htmlLang], { type: 'region' }).of(code); } catch (e) { return code; }
  };
  NL.market = () => (!S.country ? 'unset' : S.country === 'PT' ? 'pt' : 'intl');

  /* ---------- Destinos Amazon (registados, a conferir país a país) ---------- */
  NL.amazonMarkets = { BR: 'amazon.com.br', ES: 'amazon.es', FR: 'amazon.fr', DE: 'amazon.de', GB: 'amazon.co.uk', US: 'amazon.com' };
  NL.amazonAsins = { s01: { pt: 'B0HRPJVH9S', en: 'B0HRPNB6K3' } }; // registo editorial #125
  NL.amazonFor = function (id) {
    if (NL.market() !== 'intl' || S.amazonCheck === 'none') return null;
    const dom = NL.amazonMarkets[S.country];
    if (!dom) return null;
    const ed = S.locale === 'en' ? 'en' : 'pt';
    if (id === 'b01') return { url: NL.books.b01.amazon[ed], edition: ed, domain: ed === 'en' ? 'amazon.com' : 'amazon.es', registered: true };
    const other = ed === 'pt' ? 'en' : 'pt';
    return {
      url: 'https://www.' + dom + '/dp/' + NL.amazonAsins.s01[ed], edition: ed, domain: dom,
      other: { edition: other, url: 'https://www.' + dom + '/dp/' + NL.amazonAsins.s01[other] },
    };
  };

  /* ---------- Pontos de levantamento e campanhas (demonstração) ---------- */
  NL.points = {
    'ex-a': { name: 'Igreja Exemplo — demonstração', status: 'active' },
    'ex-b': { name: 'Igreja Exemplo B — demonstração', status: 'active' },
    'ex-c': { name: 'Comunidade Exemplo C, com um nome mais comprido para testar o layout — demonstração', status: 'suspended' },
  };
  NL.campaigns = {
    'igreja-exemplo': { church: 'Igreja Exemplo — demonstração', point: 'ex-a', status: 'active' },
    'divulgacao-exemplo': { church: 'Igreja Exemplo D — demonstração', point: null, status: 'active' },
    'encerrada-exemplo': { church: 'Igreja Exemplo E — demonstração', point: null, status: 'closed' },
    'suspensa-exemplo': { church: NL.points['ex-c'].name, point: 'ex-c', status: 'active' },
  };
  NL.activePoints = () => (S.noPoints ? [] : Object.keys(NL.points).filter((k) => NL.points[k].status === 'active'));
  NL.pointOk = (id) => !!id && NL.activePoints().includes(id);
  NL.campaignOf = (slug) => (slug && NL.campaigns[slug]) || null;
  NL.originCampaign = () => {
    const c = NL.campaignOf(S.campaign);
    return c && c.status === 'active' ? c : null;
  };
  NL.presaleEligible = () => NL.market() === 'pt' && S.presale === 'open' && NL.activePoints().length > 0;

  /* ---------- Componentes ---------- */
  const countryOptions = (sel, withPlaceholder) =>
    (withPlaceholder ? '<option value=""' + (sel ? '' : ' selected') + '>' + t('market.promptPlaceholder') + '</option>' : '') +
    NL.countryCodes.map((c) => '<option value="' + c + '"' + (sel === c ? ' selected' : '') + '>' + esc(NL.countryName(c)) + '</option>').join('');
  U.countryOptions = countryOptions;

  U.countryBtn = (cls) =>
    '<button class="country-btn ' + (cls || '') + '" type="button" data-act="country-open" aria-haspopup="dialog">' + ic('globe') +
    '<span>' + (S.country ? esc(NL.countryName(S.country)) : t('market.choose')) + '</span></button>';

  /** Barra de país junto da oferta. */
  U.countryBar = function (id, suggest) {
    id = id || 'cb';
    if (!S.country) {
      return (
        '<div class="country-prompt" role="group" aria-labelledby="' + id + '-h">' + ic('globe') +
        '<div class="stack stack--sm"><h3 id="' + id + '-h">' + t('market.promptTitle') + '</h3><p>' + t('market.promptText') + '</p>' +
        '<div class="country-prompt__row"><label class="sr-only" for="' + id + '-sel">' + t('market.promptLabel') + '</label>' +
        '<select class="select" id="' + id + '-sel" data-country-select>' + countryOptions(suggest || null, true) + '</select>' +
        '<button class="btn btn--primary" type="button" data-act="country-apply" data-for="' + id + '-sel">' + t('market.promptBtn') + '</button></div></div></div>'
      );
    }
    return (
      '<p class="country-line">' + ic('globe') + '<span>' + t('market.label') + ': <strong>' + esc(NL.countryName(S.country)) + '</strong></span>' +
      '<button class="link-btn" type="button" data-act="country-open">' + t('market.change') + '</button></p>'
    );
  };

  U.countryDialog = function () {
    const ps = NL._route && NL.ps(S.page);
    return (
      '<div class="dialog-backdrop" data-act="country-close-bg"><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="cd-title" data-trap>' +
      '<div class="dialog__head"><h2 id="cd-title">' + t('market.dialogTitle') + '</h2><button class="icon-btn icon-btn--light" type="button" data-act="country-close" aria-label="' + t('common.close') + '">' + ic('x') + '</button></div>' +
      '<p>' + t('market.dialogText') + '</p>' +
      (S.page === 'p05' && ps && ps.form && (ps.form.email || ps.form.name) ? U.notice('warn', '', t('market.changeWarn')) : '') +
      '<div class="field"><label class="field__label" for="cd-sel">' + t('market.promptLabel') + '</label><select class="select" id="cd-sel">' + countryOptions(S.country, !S.country) + '</select></div>' +
      '<div class="row"><button class="btn btn--primary" type="button" data-act="country-save">' + t('market.save') + '</button>' +
      '<button class="btn btn--secondary" type="button" data-act="country-close">' + t('common.close') + '</button></div></div></div>'
    );
  };

  U.synth = () => '<p class="synth">' + ic('church') + '<span>' + t('market.synth') + '</span></p>';

  /** Bloco Amazon do S01 (ou B01) para fora de Portugal. */
  U.amazonBlock = function (id, compact) {
    const a = NL.amazonFor(id || 's01');
    const c = esc(NL.countryName(S.country));
    if (!a) {
      return (
        '<article class="opt opt--closed' + (compact ? ' opt--compact' : '') + '"><div class="opt__top"><span class="chip chip--closed">' + ic('globe') + t('market.intlTag') + '</span></div>' +
        '<h3>' + t('market.noDestTitle', { c }) + '</h3><p>' + t('market.noDestText') + '</p>' +
        '<div class="opt__cta"><a class="btn btn--primary btn--block" href="' + NL.href('p04') + '">' + t('market.newsCountry') + '</a>' +
        '<a class="link-btn" href="' + NL.href('p12') + '">' + t('common.help') + '</a></div></article>'
      );
    }
    const edName = t('market.ed.' + a.edition);
    return (
      '<article class="opt opt--paid' + (compact ? ' opt--compact' : '') + '"><div class="opt__top"><span class="chip chip--interest">' + ic('globe') + t('market.intlTag') + '</span></div>' +
      '<h3>' + t('market.intlTitle') + '</h3><p>' + t('market.intlText') + '</p>' +
      '<p class="small">' + t('market.edition', { e: edName }) + '</p>' +
      '<div class="opt__cta"><a class="btn btn--light btn--block ext" href="' + a.url + '" target="_blank" rel="noopener">' + t('market.amazonBtn') + '<span class="sr-only"> ' + t('common.newWindow') + '</span></a>' +
      '<p class="small muted">' + t('market.amazonExit') + '</p>' +
      (a.other ? '<a class="link-btn ext" style="color:var(--on-dark)" href="' + a.other.url + '" target="_blank" rel="noopener">' + t('market.otherEdition', { e: t('market.ed.' + a.other.edition) }) + '</a>' : '') +
      '</div></article>'
    );
  };

  /** Oferta do S01 conforme o país. Substitui U.options da v01. */
  U.options = function (compact) {
    const m = NL.market();
    const point = (p, icon) => '<li>' + ic(icon || 'check') + '<span>' + p + '</span></li>';
    if (m === 'unset') return U.countryBar('cb-opt');
    if (m === 'intl') {
      const free =
        '<article class="opt' + (compact ? ' opt--compact' : '') + '"><div class="opt__top"><span class="chip chip--free">' + ic('mail') + t('options.free.tag') + '</span></div>' +
        '<h3>' + t('market.newsCountry') + '</h3><p>' + t('market.newsCountryText', { c: esc(NL.countryName(S.country)) }) + '</p>' +
        '<div class="opt__cta"><a class="btn btn--secondary btn--block" href="' + NL.href('p04') + '">' + t('market.newsCountry') + '</a></div></article>';
      return U.countryBar('cb-opt') + '<div class="options">' + U.amazonBlock('s01', compact) + free + '</div>' + '<p class="small muted">' + t('market.intlNoLocal') + '</p>';
    }
    const free =
      '<article class="opt' + (compact ? ' opt--compact' : '') + '"><div class="opt__top"><span class="chip chip--free">' + ic('heart') + t('options.free.tag') + '</span></div>' +
      '<h3>' + t('options.free.title') + '</h3><p>' + t('options.free.desc') + '</p>' +
      '<div class="opt__price"><strong>' + NL.money(0) + '</strong><span class="muted">' + t('p04.zero') + '</span></div>' +
      (compact ? '' : '<ul class="opt__list">' + t('options.free.points').map((p, i) => point(p, i === 2 ? 'info' : 'check')).join('') + '</ul>') +
      '<div class="opt__cta"><a class="btn btn--secondary btn--block" href="' + NL.href('p04') + '">' + t('options.free.cta') + '</a><p class="small muted">' + t('options.free.note') + '</p></div></article>';
    let paid;
    if (S.presale !== 'open') {
      paid =
        '<article class="opt opt--closed' + (compact ? ' opt--compact' : '') + '"><div class="opt__top"><span class="chip chip--closed">' + t('options.closed.tag') + '</span><span class="chip chip--prep">' + ic('clock') + t('options.closed.status') + '</span></div>' +
        '<h3>' + t('options.closed.title') + '</h3><p>' + t('options.closed.desc') + '</p><p class="small muted">' + t('options.closed.note') + '</p>' +
        '<div class="opt__cta"><a class="btn btn--primary btn--block" href="' + NL.href('p04') + '">' + t('options.closed.cta') + '</a></div></article>';
    } else if (!NL.activePoints().length) {
      paid =
        '<article class="opt opt--closed' + (compact ? ' opt--compact' : '') + '"><div class="opt__top"><span class="chip chip--closed">' + t('options.paid.tag') + '</span><span class="chip chip--prep">' + ic('church') + t('pickup.noneChip') + '</span></div>' +
        '<h3>' + t('pickup.noneTitle') + '</h3><p>' + t('pickup.noneText') + '</p>' +
        '<div class="opt__cta"><a class="btn btn--primary btn--block" href="' + NL.href('p04') + '">' + t('options.free.cta') + '</a></div></article>';
    } else {
      paid =
        '<article class="opt opt--paid' + (compact ? ' opt--compact' : '') + '"><div class="opt__top"><span class="chip chip--interest">' + ic('church') + t('options.paid.tag') + '</span></div>' +
        '<h3>' + t('options.paid.title') + '</h3><p>' + t('options.paid.desc') + '</p>' +
        '<div class="opt__price"><strong>' + NL.money(NL.books.s01.unitPrice) + '</strong><span>' + t('options.paid.priceUnit') + '</span></div>' +
        '<p class="small muted">' + t('options.paid.priceNote') + '</p>' +
        (compact ? '' : '<ul class="opt__list">' + t('options.paid.points').map((p, i) => point(p, ['lock', 'church', 'info'][i])).join('') + '</ul>') +
        '<div class="opt__cta"><a class="btn btn--light btn--block" href="' + NL.href('p05') + '">' + t('options.paid.cta') + '</a></div></article>';
    }
    return U.countryBar('cb-opt') + U.synth() + '<div class="options">' + free + paid + '</div>' + '<p class="small muted" style="margin-top:12px">' + t('market.noPost') + '</p>';
  };

  /** Cartão de livro com selo e ação conforme o país. */
  U.bookCard = function (id, feature) {
    const b = NL.books[id];
    const isS01 = id === 's01';
    const m = NL.market();
    const amz = m === 'intl' ? NL.amazonFor(id) : null;
    const detail = NL.href(isS01 ? 'p02' : 'p09');
    let status = '';
    if (m === 'pt') status = isS01 ? (S.presale === 'open' && NL.activePoints().length ? '<span class="chip chip--presale">' + ic('church') + t('market.statusPtPresale') + '</span>' : '<span class="chip chip--interest">' + ic('heart') + t('market.statusPtInterest') + '</span>') : '<span class="chip chip--prep">' + t('market.statusPtNone') + '</span>';
    if (m === 'intl') status = amz ? '<span class="chip chip--amazon">' + ic('external') + t('market.statusIntlAmazon') + '</span>' : '<span class="chip chip--prep">' + t('market.statusNoSale') + '</span>';
    let actions;
    if (amz) actions = '<a class="btn btn--primary btn--sm ext" href="' + amz.url + '" target="_blank" rel="noopener">' + t('market.amazonBtn') + '<span class="sr-only"> ' + t('common.newWindow') + '</span></a><a class="link-btn" href="' + detail + '">' + t('book.details') + '</a>';
    else if (isS01) actions = '<a class="btn btn--primary btn--sm" href="' + detail + '">' + t('common.knowBook') + '</a><a class="link-btn" href="' + NL.href('p03') + '">' + t('common.readSample') + '</a>';
    else actions = '<a class="btn btn--secondary btn--sm" href="' + detail + '">' + t('book.details') + '</a>';
    return (
      '<article class="bcard' + (feature ? ' bcard--feature' : '') + '">' +
      '<a href="' + detail + '" tabindex="-1" aria-hidden="true" class="bcard__cover">' + U.media(b.cover.sm, '', { w: 600, h: 609, noRetry: true }) + '</a>' +
      '<div class="bcard__body">' +
      (isS01 ? '<span class="eyebrow">' + t('book.badge') + '</span>' : '<span class="bcard__meta">' + t('book.collection') + '</span>') +
      '<h3 class="bcard__title"><a href="' + detail + '" style="text-decoration:none" lang="pt-PT">' + b.title + '</a></h3>' +
      '<p class="bcard__sub" lang="pt-PT">' + b.subtitle + '</p>' + U.editionGloss(id) +
      '<p>' + (isS01 ? t('book.s01Short') : t('book.b01Short')) + '</p>' +
      '<p class="bcard__meta">' + (isS01 ? t('book.age') : t('p09.sheet.age') + ': ' + U.tbd('')) + '</p>' +
      (m === 'unset' ? '<p class="bcard__meta">' + ic('globe') + ' ' + t('market.chooseToBuy') + '</p>' : '') +
      '<div class="bcard__foot">' + status + actions + '</div></div></article>'
    );
  };

  /** Resumo de um ponto de levantamento. */
  U.pointCard = function (pid, opts) {
    opts = opts || {};
    const p = NL.points[pid];
    if (!p) return '';
    const ok = p.status === 'active' && !S.noPoints;
    return (
      '<div class="point' + (ok ? '' : ' point--off') + '">' + ic('church') + '<div class="stack stack--sm">' +
      '<p class="point__name">' + esc(p.name) + '</p>' +
      '<p class="small">' + t('pickup.locality') + ': ' + U.pointLocality(pid) + '</p>' +
      (opts.full ? '<p class="small">' + t('pickup.address') + ': ' + U.pointAddress(pid) + '</p>' + U.pointAppointment(pid) : '') +
      '<p><span class="chip ' + (ok ? 'chip--free' : 'chip--prep') + '">' + (ok ? t('pickup.active') : t('pickup.suspended')) + '</span></p>' +
      '</div></div>'
    );
  };

  /** Faixa de campanha (origem) nas páginas do S01. */
  U.campaignRibbon = function () {
    const c = NL.originCampaign();
    if (!c || !['p02', 'p03', 'p04', 'p05'].includes(S.page)) return '';
    return '<div class="campaign-ribbon"><div class="wrap"><span>' + ic('church') + t('pickup.origin', { c: esc(c.church) }) + '</span><a href="' + NL.href('p18', { c: S.campaign }) + '">' + t('pickup.backCampaign') + '</a></div></div>';
  };

  /** Passos da compra, estáveis no telemóvel. */
  U.steps = function (current, done) {
    const steps = t('p05.steps');
    return (
      '<ol class="steps only-desktop" aria-label="' + t('p05.stepsLabel') + '">' + steps.map((s, i) => {
        const isDone = i < current || (done && i <= current);
        return '<li class="' + (isDone ? 'is-done' : '') + '"' + (i === current && !done ? ' aria-current="step"' : '') + '><span class="steps__n">' + (isDone ? '✓' : i + 1) + '</span>' + s + '</li>';
      }).join('') + '</ol>' +
      '<div class="steps-c only-mobile" role="group" aria-label="' + t('p05.stepsLabel') + '"><p>' + t('p05.stepOf', { n: current + 1, t: steps.length }) + ' · <strong>' + steps[current] + '</strong></p>' +
      '<div class="steps-c__bar" aria-hidden="true">' + steps.map((s, i) => '<span class="' + (i <= current ? 'on' : '') + '"></span>').join('') + '</div></div>'
    );
  };

  /* ---------- Ações ---------- */
  NL.setCountry = function (code) {
    S.country = code || null;
  };
})();

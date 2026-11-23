/* Componentes reutilizáveis: cabeçalho, menu, rodapé, livro, cartões, reservas, campos, avisos, FAQ, cookies. */
(function () {
  'use strict';
  const NL = window.NL;
  const S = NL.S;
  const t = NL.t;
  const ic = NL.icon;
  const esc = NL.esc;
  const U = (NL.ui = {});

  U.plural = (key, n) => {
    const [one, many] = String(t(key)).split('|');
    return (n === 1 ? one : many || one).replace('{n}', n);
  };
  U.tbd = (label) => '<span class="tbd"><span class="tbd__k">' + t('common.tbd') + '</span>' + label + '</span>';
  U.tbdBlock = (k, text, lines) =>
    '<div class="tbd-block"><span class="tbd-block__k">' + k + '</span>' + (text ? '<p>' + text + '</p>' : '') +
    (lines ? '<div class="skel" aria-hidden="true">' + '<span></span>'.repeat(lines) + '</div>' : '') + '</div>';

  /* ---------- Cabeçalho ---------- */
  U.navItems = () => [
    { id: 'p02', label: t('nav.christmas'), desc: t('menu.christmasDesc'), star: true },
    { id: 'p08', label: t('nav.books'), desc: t('menu.booksDesc') },
    { id: 'p10', label: t('nav.mission'), desc: t('menu.missionDesc') },
    { id: 'p11', label: t('nav.churches'), desc: t('menu.churchesDesc') },
    { id: 'p12', label: t('nav.help'), desc: t('menu.helpDesc') },
  ];
  U.current = (id) => (S.page === id || (id === 'p08' && S.page === 'p09') ? ' aria-current="page"' : '');
  U.lang = (cls) =>
    '<div class="lang ' + (cls || '') + '" role="group" aria-label="' + t('nav.lang') + '">' +
    NL.activeLocales().map((c) => {
      const L = NL.locales[c].meta;
      const on = c === S.locale;
      return '<a href="' + NL.href(S.page, { locale: c }) + '" lang="' + L.htmlLang + '" hreflang="' + L.htmlLang + '"' + (on ? ' aria-current="true"' : '') + ' title="' + L.label + '">' + L.short + '</a>';
    }).join('') + '</div>';

  U.header = function () {
    return (
      '<header class="site-header"><div class="wrap site-header__in">' +
      '<a class="brand" href="' + NL.href('p01') + '" aria-label="' + t('nav.home') + '"><img src="' + NL.assets.logo + '" alt="NerLev" width="1584" height="413"></a>' +
      '<nav class="nav" aria-label="' + t('nav.label') + '">' +
      U.navItems().map((n) => '<a href="' + NL.href(n.id) + '"' + U.current(n.id) + '>' + (n.star ? '<span class="nav__star" aria-hidden="true"></span>' : '') + n.label + '</a>').join('') +
      '</nav>' +
      '<div class="header-actions">' + (U.countryBtn ? U.countryBtn('country-btn--header') : '') + U.lang('lang--header') +
      '<a class="btn btn--primary btn--sm btn--reserve" href="' + NL.href('p02', { sec: 'reservas' }) + '">' + t('nav.reserve') + '</a>' +
      '<button class="menu-btn" type="button" data-act="menu-open" aria-haspopup="dialog" aria-expanded="' + (S.menuOpen ? 'true' : 'false') + '" aria-controls="mnav">' + ic('menu') + '<span class="lbl">' + t('nav.menu') + '</span></button>' +
      '</div></div></header>'
    );
  };

  U.menu = function () {
    return (
      '<div class="mnav" id="mnav" role="dialog" aria-modal="true" aria-label="' + t('menu.title') + '" data-trap>' +
      '<div class="wrap mnav__top"><a class="brand" href="' + NL.href('p01') + '" aria-label="' + t('nav.home') + '"><img src="' + NL.assets.logo + '" alt="NerLev" width="1584" height="413"></a>' +
      '<button class="menu-btn" style="display:inline-flex" type="button" data-act="menu-close">' + ic('x') + '<span>' + t('common.close') + '</span></button></div>' +
      '<div class="wrap mnav__body">' +
      '<ul class="mnav__main">' + U.navItems().map((n) => '<li><a href="' + NL.href(n.id) + '"' + U.current(n.id) + '><strong>' + n.label + '</strong><span>' + n.desc + '</span></a></li>').join('') + '</ul>' +
      '<div class="mnav__cta"><a class="btn btn--primary btn--block" href="' + NL.href('p02', { sec: 'reservas' }) + '">' + t('nav.reserve') + '</a>' +
      '<a class="btn btn--secondary btn--block" href="' + NL.href('p03') + '">' + ic('book') + t('common.readSample') + '</a></div>' +
      '<div><p class="mnav__label">' + t('menu.more') + '</p><ul class="mnav__more">' +
      '<li><a href="' + NL.href('p15') + '">' + t('menu.quiz') + '</a></li>' +
      '<li><a href="' + NL.href('p13') + '">' + t('footer.terms') + '</a></li>' +
      '<li><a href="' + NL.href('p14') + '">' + t('footer.privacy') + '</a></li>' +
      '<li><button type="button" data-act="cookie-open">' + t('footer.cookies') + '</button></li>' +
      '</ul></div>' +
      '<div><p class="mnav__label">' + t('market.label') + '</p>' + U.countryBtn() + '</div>' +
      '<div><p class="mnav__label">' + t('nav.lang') + '</p>' + U.lang() + '</div>' +
      '</div></div>'
    );
  };

  U.readerHeader = function () {
    return (
      '<header class="reader-header"><div class="wrap reader-header__in">' +
      '<a class="back" href="' + NL.href('p02') + '">' + ic('arrow-left') + t('common.backToBook') + '</a>' +
      '<p class="reader-header__title">' + t('p03.shortTitle') + ' <span>· ' + t('p03.sampleLabel') + '</span></p>' +
      '<div class="reader-header__actions"><a class="brand" href="' + NL.href('p01') + '" aria-label="' + t('nav.home') + '"><img src="' + NL.assets.icon + '" alt="NerLev" width="240" height="317" style="height:34px;width:auto"></a></div>' +
      '</div></header>'
    );
  };

  /* ---------- Rodapé ---------- */
  U.footer = function () {
    return (
      '<footer class="site-footer"><div class="wrap">' +
      '<div class="footer-grid">' +
      '<div class="footer-brand"><a class="brand" href="' + NL.href('p01') + '" aria-label="' + t('nav.home') + '"><img src="' + NL.assets.logo + '" alt="NerLev" width="1584" height="413"></a><p class="footer-tag">' + t('footer.tagline') + '</p></div>' +
      '<div class="footer-col"><h2>' + t('footer.colBooks') + '</h2><ul>' +
      '<li><a href="' + NL.href('p08') + '">' + t('footer.catalog') + '</a></li>' +
      '<li><a href="' + NL.href('p02') + '">' + t('nav.christmas') + '</a></li>' +
      '<li><a href="' + NL.href('p09') + '">' + t('pageNames.p09') + '</a></li>' +
      '<li><a href="' + NL.href('p15') + '">' + t('footer.quiz') + '</a></li></ul></div>' +
      '<div class="footer-col"><h2>' + t('footer.colNerlev') + '</h2><ul>' +
      '<li><a href="' + NL.href('p10') + '">' + t('nav.mission') + '</a></li>' +
      '<li><a href="' + NL.href('p11') + '">' + t('footer.partners') + '</a></li></ul></div>' +
      '<div class="footer-col"><h2>' + t('footer.colSupport') + '</h2><ul>' +
      '<li><a href="' + NL.href('p12') + '">' + t('common.help') + '</a></li>' +
      '<li><a href="' + NL.href('p13') + '">' + t('footer.terms') + '</a></li>' +
      '<li><a href="' + NL.href('p14') + '">' + t('footer.privacy') + '</a></li>' +
      '<li><button type="button" data-act="cookie-open">' + t('footer.cookies') + '</button></li></ul></div>' +
      '</div>' +
      '<div class="footer-bottom"><span>' + t('footer.brand') + ' ' + U.tbd(t('footer.seller')) + '</span>' + U.lang() + '</div>' +
      '</div></footer>'
    );
  };
  U.footerCompact = function () {
    return (
      '<footer class="site-footer site-footer--compact"><div class="wrap footer-compact">' +
      '<ul><li><a href="' + NL.href('p12') + '">' + t('common.help') + '</a></li><li><a href="' + NL.href('p13') + '">' + t('footer.terms') + '</a></li>' +
      '<li><a href="' + NL.href('p14') + '">' + t('footer.privacy') + '</a></li><li><button type="button" data-act="cookie-open">' + t('footer.cookies') + '</button></li></ul>' +
      '<span>' + t('footer.brand') + ' ' + U.tbd(t('footer.seller')) + '</span></div></footer>'
    );
  };

  /* ---------- Cookies ---------- */
  U.cookieBanner = function () {
    return (
      '<section class="cookie" role="region" aria-labelledby="cookie-h">' +
      '<h2 id="cookie-h">' + t('cookie.title') + '</h2><p>' + t('cookie.body') + '</p>' +
      '<div class="cookie__actions"><button class="btn btn--secondary btn--sm" type="button" data-act="cookie-reject">' + t('cookie.reject') + '</button>' +
      '<button class="btn btn--secondary btn--sm" type="button" data-act="cookie-open">' + t('cookie.choose') + '</button>' +
      '<button class="btn btn--primary btn--sm" type="button" data-act="cookie-accept">' + t('cookie.accept') + '</button></div></section>'
    );
  };
  U.cookieDialog = function () {
    const c = S.cookiesDraft || S.cookies || { analytics: false, marketing: false };
    const row = (id, h, p, checked, disabled) =>
      '<div class="toggle-row"><div><h3 id="ck-' + id + '-h">' + h + '</h3><p>' + p + '</p></div><div><label class="switch"><input type="checkbox" id="ck-' + id + '" data-cookie="' + id + '"' +
      (checked ? ' checked' : '') + (disabled ? ' disabled' : '') + ' aria-labelledby="ck-' + id + '-h"><span></span></label>' +
      '<p class="switch__state">' + (disabled ? t('cookie.always') : checked ? t('cookie.on') : t('cookie.off')) + '</p></div></div>';
    return (
      '<div class="dialog-backdrop" data-act="cookie-close-bg"><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="ck-title" data-trap>' +
      '<div class="dialog__head"><h2 id="ck-title">' + t('cookie.dialogTitle') + '</h2><button class="icon-btn icon-btn--light" type="button" data-act="cookie-close" aria-label="' + t('common.close') + '">' + ic('x') + '</button></div>' +
      '<p>' + t('cookie.dialogIntro') + '</p><div>' +
      row('necessary', t('cookie.necessary'), t('cookie.necessaryDesc'), true, true) +
      row('analytics', t('cookie.analytics'), t('cookie.analyticsDesc'), c.analytics) +
      row('marketing', t('cookie.marketing'), t('cookie.marketingDesc'), c.marketing) +
      '</div><div class="row"><button class="btn btn--primary" type="button" data-act="cookie-save">' + t('cookie.save') + '</button>' +
      '<button class="btn btn--secondary" type="button" data-act="cookie-reject">' + t('cookie.reject') + '</button></div></div></div>'
    );
  };

  /* ---------- Livro e imagens ---------- */
  U.media = function (src, alt, attrs) {
    attrs = attrs || {};
    return (
      '<div class="media ' + (attrs.cls || '') + '"' + (attrs.style ? ' style="' + attrs.style + '"' : '') + '>' +
      '<img src="' + src + '"' + (attrs.srcset ? ' srcset="' + attrs.srcset + '" sizes="' + (attrs.sizes || '100vw') + '"' : '') +
      ' alt="' + esc(alt) + '"' + (attrs.w ? ' width="' + attrs.w + '" height="' + attrs.h + '"' : '') + (attrs.eager ? '' : ' loading="lazy"') + ' decoding="async">' +
      '<span class="media__state media__state--loading" role="status">' + t('common.loadingImg') + '</span>' +
      '<span class="media__state media__state--error">' + ic('image-off') + t('common.imgError') +
      (attrs.noRetry ? '' : '<button class="btn btn--secondary btn--sm" type="button" data-act="img-retry">' + ic('refresh') + t('common.tryAgain') + '</button>') + '</span>' +
      '</div>'
    );
  };
  U.book3d = function (w, eager) {
    const b = NL.books.s01;
    return (
      '<div class="book3d" style="--w:' + w + '"><div class="book3d__in"><span class="book3d__back" aria-hidden="true"></span>' +
      '<div class="book3d__cover">' + U.media(b.cover.lg, t('book.s01CoverAlt'), { srcset: b.cover.sm + ' 600w, ' + b.cover.lg + ' 1200w', sizes: '(max-width: 899px) 70vw, 420px', w: 1200, h: 1218, eager }) + '</div>' +
      '<span class="book3d__pages" aria-hidden="true"></span></div></div>'
    );
  };
  U.spread = function (i, opts) {
    opts = opts || {};
    const s = NL.sample[i];
    return (
      '<figure class="spread">' +
      U.media(s.img.sm, t('p03.alt')[i], { cls: 'spread__img', srcset: s.img.sm + ' 1200w, ' + s.img.lg + ' 2400w', sizes: '(max-width: 1240px) 96vw, 1200px', w: 1200, h: 609 }) +
      (opts.folios ? '<div class="folios" aria-hidden="true"><span>' + s.pages[0] + '</span><span>' + s.pages[1] + '</span></div>' : '') +
      (opts.caption ? '<figcaption class="spread__cap"><span>' + opts.caption + '</span><span>' + t('book.pagesOf', { a: s.pages[0], b: s.pages[1] }) + '</span></figcaption>' : '') +
      '</figure>'
    );
  };

  /* ---------- Cartão de livro ---------- */
  U.s01Status = () => (S.presale === 'open'
    ? '<span class="chip chip--presale">' + ic('star') + t('book.statusPresale') + '</span>'
    : '<span class="chip chip--interest">' + ic('heart') + t('book.statusInterest') + '</span>');
  U.bookCard = function (id, feature) {
    const b = NL.books[id];
    const isS01 = id === 's01';
    const cover = '<a href="' + NL.href(isS01 ? 'p02' : 'p09') + '" tabindex="-1" aria-hidden="true" class="bcard__cover">' +
      U.media(b.cover.sm, '', { w: 600, h: 609 }) + '</a>';
    const status = isS01 ? U.s01Status() : '<span class="chip chip--amazon">' + ic('external') + t('book.statusAmazon') + '</span>';
    const actions = isS01
      ? '<a class="btn btn--primary btn--sm" href="' + NL.href('p02') + '">' + t('common.knowBook') + '</a><a class="link-btn" href="' + NL.href('p03') + '">' + t('common.readSample') + '</a>'
      : '<a class="btn btn--secondary btn--sm ext" href="' + b.amazon.pt + '" target="_blank" rel="noopener">' + t('book.onAmazon') + '<span class="sr-only"> ' + t('common.newWindow') + '</span></a><a class="link-btn" href="' + NL.href('p09') + '">' + t('book.details') + '</a>';
    return (
      '<article class="bcard' + (feature ? ' bcard--feature' : '') + '">' + cover +
      '<div class="bcard__body">' +
      (isS01 ? '<span class="eyebrow">' + t('book.badge') + '</span>' : '<span class="bcard__meta">' + t('book.collection') + '</span>') +
      '<h3 class="bcard__title"><a href="' + NL.href(isS01 ? 'p02' : 'p09') + '" style="text-decoration:none">' + b.title + '</a></h3>' +
      '<p class="bcard__sub">' + b.subtitle + '</p>' +
      U.editionGloss(id) +
      '<p>' + (isS01 ? t('book.s01Short') : t('book.b01Short')) + '</p>' +
      '<p class="bcard__meta">' + (isS01 ? t('book.age') : t('p09.sheet.age') + ': ' + U.tbd('')) + '</p>' +
      '<div class="bcard__foot">' + status + actions + '</div>' +
      '</div></article>'
    );
  };
  /* Nota de edição para idiomas cuja interface não corresponde à língua do livro */
  U.editionGloss = (id) => {
    const g = t('book.gloss');
    if (!g || typeof g !== 'object') return '';
    const v = (NL.market && NL.market() === 'intl' && g[id + 'Intl']) || g[id];
    return v ? '<p class="bcard__meta">' + v + '</p>' : '';
  };

  /* ---------- Opções de reserva ---------- */
  U.options = function (compact) {
    const point = (p, icon) => '<li>' + ic(icon || 'check') + '<span>' + p + '</span></li>';
    const free =
      '<article class="opt' + (compact ? ' opt--compact' : '') + '"><div class="opt__top"><span class="chip chip--free">' + ic('heart') + t('options.free.tag') + '</span></div>' +
      '<h3>' + t('options.free.title') + '</h3><p>' + t('options.free.desc') + '</p>' +
      '<div class="opt__price"><strong>' + NL.money(0) + '</strong><span class="muted">' + t('p04.zero') + '</span></div>' +
      (compact ? '' : '<ul class="opt__list">' + t('options.free.points').map((p, i) => point(p, i === 2 ? 'info' : 'check')).join('') + '</ul>') +
      '<div class="opt__cta"><a class="btn btn--secondary btn--block" href="' + NL.href('p04') + '">' + t('options.free.cta') + '</a></div></article>';
    const paid = S.presale === 'open'
      ? '<article class="opt opt--paid' + (compact ? ' opt--compact' : '') + '"><div class="opt__top"><span class="chip chip--interest">' + ic('euro') + t('options.paid.tag') + '</span></div>' +
        '<h3>' + t('options.paid.title') + '</h3><p>' + t('options.paid.desc') + '</p>' +
        '<div class="opt__price"><strong>' + NL.money(NL.books.s01.unitPrice) + '</strong><span>' + t('options.paid.priceUnit') + '</span></div>' +
        '<p class="small muted">' + t('options.paid.priceNote') + '</p>' +
        (compact ? '' : '<ul class="opt__list">' + t('options.paid.points').map((p, i) => point(p, i === 0 ? 'lock' : i === 2 ? 'info' : 'check')).join('') + '</ul>') +
        '<div class="opt__cta"><a class="btn btn--light btn--block" href="' + NL.href('p05') + '">' + t('options.paid.cta') + '</a></div></article>'
      : '<article class="opt opt--closed' + (compact ? ' opt--compact' : '') + '"><div class="opt__top"><span class="chip chip--closed">' + t('options.closed.tag') + '</span><span class="chip chip--prep">' + ic('clock') + t('options.closed.status') + '</span></div>' +
        '<h3>' + t('options.closed.title') + '</h3><p>' + t('options.closed.desc') + '</p><p class="small muted">' + t('options.closed.note') + '</p>' +
        '<div class="opt__cta"><a class="btn btn--primary btn--block" href="' + NL.href('p04') + '">' + t('options.closed.cta') + '</a></div></article>';
    return '<div class="options">' + free + paid + '</div>';
  };

  /* ---------- Campos de formulário ---------- */
  // f: { id, model, label, type, value, req, hint, err, autocomplete, placeholder, inputmode }
  U.field = function (f) {
    const desc = [f.hint ? f.id + '-hint' : '', f.err ? f.id + '-err' : ''].filter(Boolean).join(' ');
    const tag = f.req ? '<span class="field__tag field__tag--req">' + t('common.required') + '</span>' : f.opt ? '<span class="field__tag">' + t('common.optional') + '</span>' : '';
    let control;
    const common = ' id="' + f.id + '" name="' + f.id + '" data-model="' + f.model + '"' + (desc ? ' aria-describedby="' + desc + '"' : '') + (f.err ? ' aria-invalid="true"' : '') + (f.req ? ' aria-required="true"' : '');
    if (f.type === 'textarea') control = '<textarea class="textarea"' + common + (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : '') + ' rows="5">' + esc(f.value) + '</textarea>';
    else if (f.type === 'select') control = '<select class="select"' + common + '>' + f.options.map(([v, l]) => '<option value="' + v + '"' + (String(f.value) === v ? ' selected' : '') + '>' + l + '</option>').join('') + '</select>';
    else control = '<input class="input" type="' + (f.type || 'text') + '"' + common + ' value="' + esc(f.value) + '"' + (f.autocomplete ? ' autocomplete="' + f.autocomplete + '"' : '') + (f.inputmode ? ' inputmode="' + f.inputmode + '"' : '') + (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : '') + ' spellcheck="false">';
    return (
      '<div class="field' + (f.err ? ' is-invalid' : '') + (f.cls ? ' ' + f.cls : '') + '">' +
      '<label class="field__label" for="' + f.id + '">' + f.label + tag + '</label>' +
      (f.hint ? '<p class="field__hint" id="' + f.id + '-hint">' + f.hint + '</p>' : '') + control +
      '<p class="field__error" id="' + f.id + '-err">' + ic('alert') + '<span>' + (f.err || '') + '</span></p>' +
      (f.after || '') + '</div>'
    );
  };
  U.stepper = function (f) {
    const desc = [f.hint ? f.id + '-hint' : '', f.err ? f.id + '-err' : ''].filter(Boolean).join(' ');
    return (
      '<div class="field' + (f.err ? ' is-invalid' : '') + '">' +
      '<label class="field__label" for="' + f.id + '">' + f.label + '<span class="field__tag field__tag--req">' + t('common.required') + '</span></label>' +
      (f.hint ? '<p class="field__hint" id="' + f.id + '-hint">' + f.hint + '</p>' : '') +
      '<div class="stepper"><button type="button" data-act="qty" data-model="' + f.model + '" data-delta="-1" aria-label="' + f.dec + '" aria-controls="' + f.id + '">' + ic('minus') + '</button>' +
      '<input type="number" inputmode="numeric" min="1" step="1" id="' + f.id + '" name="' + f.id + '" data-model="' + f.model + '" value="' + esc(f.value) + '"' + (desc ? ' aria-describedby="' + desc + '"' : '') + (f.err ? ' aria-invalid="true"' : '') + '>' +
      '<button type="button" data-act="qty" data-model="' + f.model + '" data-delta="1" aria-label="' + f.inc + '" aria-controls="' + f.id + '">' + ic('plus') + '</button></div>' +
      '<p class="field__error" id="' + f.id + '-err">' + ic('alert') + '<span>' + (f.err || '') + '</span></p>' + (f.after || '') + '</div>'
    );
  };
  U.check = function (f) {
    return (
      '<div class="field' + (f.err ? ' is-invalid' : '') + '"><label class="check" for="' + f.id + '"><input type="checkbox" id="' + f.id + '" data-model="' + f.model + '"' + (f.value ? ' checked' : '') +
      (f.err ? ' aria-invalid="true" aria-describedby="' + f.id + '-err"' : '') + '><span>' + f.label + (f.opt ? ' <span class="field__tag">(' + t('common.optional') + ')</span>' : '') +
      (f.hint ? '<span class="check__hint">' + f.hint + '</span>' : '') + '</span></label>' +
      '<p class="field__error" id="' + f.id + '-err">' + ic('alert') + '<span>' + (f.err || '') + '</span></p></div>'
    );
  };
  U.errorSummary = function (errors, map) {
    const keys = Object.keys(errors).filter((k) => errors[k]);
    if (keys.length < 2) return '';
    return (
      '<div class="notice notice--error" role="alert" tabindex="-1" id="err-summary">' + ic('alert') + '<div><p class="notice__title">' + t('common.errorsTitle', { n: keys.length }) + '</p><ul>' +
      keys.map((k) => '<li><button type="button" data-focus="' + map[k] + '">' + errors[k] + '</button></li>').join('') + '</ul></div></div>'
    );
  };
  U.notice = function (kind, title, body, actions, live) {
    const icon = { info: 'info', error: 'alert', success: 'check-circle', warn: 'clock' }[kind];
    return (
      '<div class="notice notice--' + kind + '"' + (live ? ' role="' + (kind === 'error' ? 'alert' : 'status') + '"' : '') + '>' + ic(icon) + '<div>' +
      (title ? '<p class="notice__title">' + title + '</p>' : '') + (body ? '<p>' + body + '</p>' : '') +
      (actions ? '<div class="notice__actions">' + actions + '</div>' : '') + '</div></div>'
    );
  };
  U.submitBtn = (label, busyLabel, busy, cls) =>
    '<button class="btn btn--primary ' + (cls || '') + (busy ? ' is-busy' : '') + '" type="submit"' + (busy ? ' aria-disabled="true" data-busy="1"' : '') + '>' +
    (busy ? '<span class="spinner" aria-hidden="true"></span><span role="status">' + busyLabel + '</span>' : label) + '</button>';

  /* ---------- FAQ ---------- */
  U.faq = function (keys) {
    return '<div class="faq">' + keys.map((k) => {
      const f = t('faq.' + k);
      return '<details><summary>' + f.q + ic('plus') + '</summary><div class="faq__a">' + f.a.map((p) => '<p>' + p + '</p>').join('') +
        (k === 'sample' ? '<p><a href="' + NL.href('p03') + '">' + t('common.readSample') + '</a></p>' : '') +
        (k === 'institution' ? '<p><a href="' + NL.href('p11') + '">' + t('common.askInstitution') + '</a></p>' : '') +
        (k === 'cancel' ? '<p><a href="' + NL.href('p13', { sec: 'cancelamento' }) + '">' + t('pageNames.p13') + '</a></p>' : '') +
        '</div></details>';
    }).join('') + '</div>';
  };

  /* ---------- Resumo do livro (P04/P05/P06) ---------- */
  U.summaryBook = function (sub) {
    const b = NL.books.s01;
    return '<div class="summary__book"><img src="' + b.cover.sm + '" alt="" width="600" height="609"><div><h2>' + b.title + '</h2><p>' + b.subtitle + '</p><p>' + (sub || t('common.editionPt')) + '</p></div></div>';
  };

  /* ---------- Linha do tempo da tiragem ---------- */
  U.timeline = function (currentIndex) {
    const steps = t('p02.steps');
    return '<ol class="timeline" style="--n:' + steps.length + '">' + steps.map((s, i) => {
      const cls = i < currentIndex ? 'is-done' : i === currentIndex ? 'is-current' : '';
      const state = i < currentIndex ? t('p02.stDone') : i === currentIndex ? t('p02.stCurrent') : i === currentIndex + 1 ? t('p02.stNext') : t('p02.stLater');
      return '<li class="' + cls + '"' + (i === currentIndex ? ' aria-current="step"' : '') + '><span class="timeline__dot">' + (i < currentIndex ? ic('check') : i + 1) + '</span>' +
        '<span class="timeline__state">' + state + '</span><h3>' + s.h + '</h3><p>' + s.p + '</p></li>';
    }).join('') + '</ol>';
  };

  /* ---------- Página de layout ---------- */
  U.layout = function (P, body) {
    const o = P.chrome || {};
    let html = '';
    html += '<button class="skip" type="button" data-focus="conteudo">' + t('common.skip') + '</button>';
    if (o.header === 'reader') html += U.readerHeader();
    else if (o.header !== 'none') html += U.header();
    if (o.header !== 'none' && U.campaignRibbon) html += U.campaignRibbon();
    html += '<main id="conteudo" tabindex="-1" data-imgsim="' + S.imgsim + '">' + body + '</main>';
    if (o.footer === 'compact') html += U.footerCompact();
    else if (o.footer !== 'none') html += U.footer();
    if (o.sticky) html += o.sticky();
    if (S.menuOpen) html += U.menu();
    if (S.cookies === null && !S.frame && !S.cookieDialog) html += U.cookieBanner();
    if (S.cookieDialog) html += U.cookieDialog();
    if (S.countryDialog) html += U.countryDialog();
    return html;
  };
})();

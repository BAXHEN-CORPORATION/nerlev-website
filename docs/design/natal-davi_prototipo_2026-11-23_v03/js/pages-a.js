/* v02 · Primeiro lote: P01–P07 e a transição para o prestador, com país de compra e levantamento em igrejas. */
(function () {
  'use strict';
  const NL = window.NL;
  const S = NL.S;
  const t = NL.t;
  const ic = NL.icon;
  const esc = NL.esc;
  const U = NL.ui;
  const P = NL.pages;
  const B = () => NL.books.s01;

  const demoReservation = () => ({ name: '', email: 'familia@example.com', qty: 2, country: S.country || 'PT', pref: 'ex-a', prefOther: '', news: false, ref: 'R-DEMO-0001' });
  const curOrder = () => NL.orders.cur(); // v03: um único pedido simulado para P05, prestador, P07, P19 e P20
  const faqFor = (pt, intl, unset) => U.faq(NL.market() === 'pt' ? pt : NL.market() === 'intl' ? intl : unset);

  /* =================== P01 Início =================== */
  P.p01 = {
    init: () => ({}),
    apply(st) {
      if (st === 'loading') S.imgsim = 'loading';
      if (st === 'menu') S.menuOpen = true;
    },
    render() {
      const hero =
        '<section class="hero" aria-labelledby="h1"><div class="wrap hero__grid">' +
        '<div class="hero__text">' +
        '<p class="brandline"><img src="' + NL.assets.icon + '" alt="" width="240" height="317">' + t('p01.brandline') + '</p>' +
        '<span class="eyebrow">' + t('p01.eyebrow') + '</span>' +
        '<h1 class="hero__title" id="h1">' + t('p01.title') + '</h1>' +
        '<p class="lead measure">' + t('p01.lead') + '</p>' +
        '<div class="hero__ctas"><a class="btn btn--primary" href="' + NL.href('p02') + '">' + t('p01.cta1') + ic('arrow-right') + '</a>' +
        '<a class="btn btn--secondary" href="' + NL.href('p03') + '">' + ic('book') + t('p01.cta2') + '</a></div>' +
        (NL.market() === 'pt' ? U.synth() : '') +
        '<p class="hero__meta">' + t('p01.meta') + '</p>' +
        '</div>' +
        '<div class="hero__visual"><div class="arch"><span class="arch__star" aria-hidden="true"></span>' + U.book3d('clamp(220px, 62vw, 360px)', true) + '</div></div>' +
        '</div></section>';

      const open =
        '<section class="sec sec--sand" aria-labelledby="h-open"><div class="wrap">' +
        '<div class="split" style="align-items:end;margin-bottom:clamp(24px,3vw,40px)"><div class="stack"><span class="eyebrow">' + t('p01.sampleCap') + '</span><h2 id="h-open">' + t('p01.openTitle') + '</h2></div>' +
        '<p class="lead">' + t('p01.openText') + '</p></div>' +
        U.spread(0, { folios: true }) +
        '<div class="row" style="justify-content:space-between;margin-top:24px"><p class="small muted">' + t('p01.sampleCap') + ' · ' + t('book.pagesOf', { a: 4, b: 5 }) + '</p>' +
        '<div class="row"><a class="btn btn--primary" href="' + NL.href('p03') + '">' + t('p01.openCta') + ic('arrow-right') + '</a>' +
        '<a class="link-btn" href="' + NL.href('p03', { st: 'text' }) + '">' + ic('text') + t('p01.openText2') + '</a></div></div>' +
        '</div></section>';

      const ideas =
        '<section class="sec" aria-labelledby="h-ideas"><div class="wrap">' +
        '<div class="sec-head"><h2 id="h-ideas">' + t('p01.ideasTitle') + '</h2><p class="lead">' + t('p01.ideasLead') + '</p></div>' +
        '<ul class="ideas">' + t('p01.ideas').map((i) => '<li>' + ic(i.icon) + '<h3>' + i.h + '</h3><p>' + i.p + '</p></li>').join('') + '</ul>' +
        '</div></section>';

      const options =
        '<section class="sec sec--paper" id="opcoes" aria-labelledby="h-opts"><div class="wrap">' +
        '<div class="sec-head"><span class="eyebrow">' + t('p02.chooseEyebrow') + '</span><h2 id="h-opts">' + t('p01.optionsTitle') + '</h2><p class="lead">' + t('p01.optionsLead') + '</p></div>' +
        U.options() + '</div></section>';

      const mission =
        '<section class="sec" aria-labelledby="h-mission"><div class="wrap mission-teaser">' +
        '<img src="' + NL.assets.icon + '" alt="" width="240" height="317">' +
        '<div class="stack stack--lg"><div class="stack"><span class="eyebrow">' + t('p01.missionEyebrow') + '</span><h2 id="h-mission">' + t('p01.missionTitle') + '</h2><p class="lead measure">' + t('p01.missionText') + '</p></div>' +
        '<div class="pillars"><div class="pillar"><h3>' + t('p01.pillar1') + '</h3><p>' + t('p01.pillar1Text') + '</p></div><div class="pillar"><h3>' + t('p01.pillar2') + '</h3><p>' + t('p01.pillar2Text') + '</p></div></div>' +
        '<p><a class="link-btn" href="' + NL.href('p10') + '">' + t('p01.missionCta') + ic('arrow-right') + '</a></p></div>' +
        '</div></section>';

      const church =
        '<section class="sec sec--blue" aria-labelledby="h-church"><div class="wrap band">' +
        '<div class="stack stack--lg"><div class="stack"><span class="eyebrow">' + t('p01.churchEyebrow') + '</span><h2 id="h-church">' + t('p01.churchTitle') + '</h2></div><p>' + t('p01.churchText') + '</p>' +
        '<div class="row"><a class="btn btn--gold" href="' + NL.href('p11') + '">' + t('p01.churchCta') + ic('arrow-right') + '</a></div></div>' +
        U.media(NL.sample[1].img.sm, t('p01.churchImgAlt'), { cls: 'band__img', w: 1200, h: 609 }) +
        '</div></section>';

      const catalog =
        '<section class="sec sec--sand" aria-labelledby="h-cat"><div class="wrap">' +
        '<div class="row" style="justify-content:space-between;align-items:end;margin-bottom:28px"><h2 id="h-cat">' + t('p01.catalogTitle') + '</h2><a class="link-btn" href="' + NL.href('p08') + '">' + t('p01.catalogAll') + ic('arrow-right') + '</a></div>' +
        '<div class="cards2">' + U.bookCard('s01') + U.bookCard('b01') + '</div></div></section>';

      const faq =
        '<section class="sec" aria-labelledby="h-faq"><div class="wrap wrap--narrow">' +
        '<h2 id="h-faq" style="margin-bottom:20px">' + t('p01.faqTitle') + '</h2>' +
        faqFor(['diff', 'pickup', 'days'], ['intlBuy', 'intlPresale', 'sample'], ['country', 'diff', 'sample']) +
        '<p style="margin-top:20px"><a class="link-btn" href="' + NL.href('p12') + '">' + t('p01.faqMore') + ic('arrow-right') + '</a></p>' +
        '</div></section>';

      const final =
        '<section class="sec sec--paper"><div class="wrap final">' +
        '<span class="eyebrow">' + t('book.badge') + '</span><h2>' + t('p01.finalTitle') + '</h2><p class="lead measure">' + t('p01.finalText') + '</p>' +
        '<a class="btn btn--primary" href="' + NL.href('p02') + '">' + t('common.knowBook') + ic('arrow-right') + '</a></div></section>';

      return hero + open + ideas + options + mission + church + catalog + faq + final;
    },
  };

  /* =================== P02 Natal de Davi =================== */
  P.p02 = {
    init: () => ({ feat: 0 }),
    apply(st) {
      if (st === 'progress') S.progress = 'authorized';
      if (st === 'loading') S.imgsim = 'loading';
      if (st === 'error') S.imgsim = 'error';
    },
    chrome: {
      sticky: () =>
        '<div class="sticky-cta" id="sticky"><a class="btn btn--secondary" href="' + NL.href('p03') + '">' + ic('book') + t('p02.stickySample') + '</a>' +
        '<a class="btn btn--primary" href="' + NL.href('p02', { sec: 'reservas' }) + '">' + t('p02.stickyReserve') + '</a></div>',
    },
    render() {
      const b = B();
      const ps = NL.ps('p02');
      const m = NL.market();
      const gloss = t('book.gloss');
      const hero =
        '<section class="hero-s01" aria-labelledby="h1"><div class="wrap">' +
        '<ol class="crumbs"><li><a href="' + NL.href('p08') + '">' + t('p02.crumbs') + '</a></li><li aria-current="page" lang="pt-PT">' + b.title + '</li></ol>' +
        '<div class="hero__grid">' +
        '<div class="hero-s01__book">' + U.book3d('clamp(230px, 34vw, 430px)', true) + '</div>' +
        '<div class="hero__text">' +
        '<span class="eyebrow">' + t('book.badge') + '</span>' +
        '<div class="stack stack--sm"><h1 id="h1" lang="pt-PT">' + b.title + '</h1><p class="hero-s01__sub" lang="pt-PT">' + b.subtitle + '</p></div>' +
        '<p class="hero-s01__by">' + t('book.by', { author: b.author }) + ' · ' + t('book.collection') + '</p>' +
        (gloss && gloss.s01 ? '<p class="hero-s01__by">' + gloss.s01 + '</p>' : '') +
        '<p class="lead">' + t('p02.lead') + '</p>' +
        '<div class="hero__ctas"><a class="btn btn--gold" href="' + NL.href('p03') + '">' + ic('book') + t('p02.cta1') + '</a>' +
        '<a class="btn btn--ghost-light" href="' + NL.href('p02', { sec: 'reservas' }) + '">' + t('p02.cta2') + ic('chevron-down') + '</a></div>' +
        (m === 'pt' ? '<p class="hero-s01__by" style="display:flex;gap:8px;align-items:center">' + ic('church') + t('market.synth') + '</p>' : '') +
        '</div></div></div></section>' +
        '<div class="wrap"><ul class="facts" aria-label="' + t('p09.sheetH') + '">' +
        [['book', 0], ['file', 1], ['square', 2], ['users', 3], ['talk', 4]].map(([i, k]) => '<li>' + ic(i) + t('book.facts')[k] + '</li>').join('') +
        '<li>' + ic('globe') + t('p02.edition') + '</li></ul></div>';

      const question =
        '<section class="sec" aria-labelledby="h-q"><div class="wrap split">' +
        '<div class="stack stack--lg"><div class="stack"><span class="eyebrow">' + t('p02.questionEyebrow') + '</span><h2 id="h-q">' + t('p02.questionTitle') + '</h2></div>' +
        '<div class="synopsis">' + t('p02.synopsis').map((p) => '<p>' + p + '</p>').join('') + '</div></div>' +
        '<figure class="stack stack--sm" style="margin:0">' + U.media(NL.sample[0].img.lg, t('p02.page5Alt'), { cls: 'page-crop', w: 2400, h: 1218 }) +
        '<figcaption class="small muted" style="font-family:var(--f-ui)">' + t('p02.page5Cap') + '</figcaption></figure>' +
        '</div></section>';

      /* Miniaturas: uma única ação por miniatura; estados de imagem fora do rótulo; nova tentativa fora do seletor. */
      const thumbState = S.imgsim;
      const thumbs = '<div class="thumbs" role="group" aria-label="' + t('p02.beginTitle') + '">' + NL.sample.map((s, i) => {
        const label = t('p02.thumbLabel', { n: i + 1, a: s.pages[0], b: s.pages[1] });
        return '<div class="thumb">' +
          '<button class="thumb__btn" type="button" data-act="feat" data-i="' + i + '" aria-pressed="' + (i === ps.feat) + '">' +
          '<span class="thumb__img" data-state="' + thumbState + '">' + (thumbState === 'ok' ? '<img src="' + s.img.sm + '" alt="" width="1200" height="609" loading="lazy" decoding="async">' : thumbState === 'error' ? ic('image-off') : '') + '</span>' +
          '<span class="thumb__label">' + label + '</span></button>' +
          (thumbState === 'loading' ? '<p class="thumb__state" role="status">' + t('common.loadingImg') + '</p>' : '') +
          (thumbState === 'error' ? '<p class="thumb__state">' + t('p02.thumbError') + ' <button class="link-btn" type="button" data-act="img-retry">' + t('common.tryAgain') + '</button></p>' : '') +
          '</div>';
      }).join('') + '</div>';
      const begin =
        '<section class="sec sec--sand" aria-labelledby="h-begin"><div class="wrap">' +
        '<div class="sec-head"><span class="eyebrow">' + t('p03.sampleLabel') + '</span><h2 id="h-begin">' + t('p02.beginTitle') + '</h2><p class="lead">' + t('p02.beginLead') + '</p></div>' +
        U.spread(ps.feat, { caption: t('p02.spreadN', { n: ps.feat + 1 }) }) +
        '<div class="row" style="margin-top:18px"><a class="btn btn--primary" href="' + NL.href('p03', { d: ps.feat + 1 }) + '">' + t('p02.openReader') + ic('arrow-right') + '</a>' +
        '<a class="btn btn--secondary" href="' + NL.href('p03', { d: ps.feat + 1, st: 'zoom' }) + '">' + ic('zoom-in') + t('p02.enlarge') + '</a>' +
        '<a class="link-btn" href="' + NL.href('p03', { d: ps.feat + 1, st: 'text' }) + '">' + ic('text') + t('p03.text') + '</a></div>' +
        thumbs + '</div></section>';

      const reading =
        '<section class="sec" aria-labelledby="h-read"><div class="wrap">' +
        '<div class="sec-head"><h2 id="h-read">' + t('p02.readingTitle') + '</h2><p class="lead">' + t('p02.readingLead') + '</p></div>' +
        '<ul class="ideas">' + t('p02.reading').map((i) => '<li>' + ic(i.icon) + '<h3>' + i.h + '</h3><p>' + i.p + '</p></li>').join('') + '</ul>' +
        '</div></section>';

      const c = t('p02.cmp');
      const open = S.presale === 'open';
      const pointsOk = NL.activePoints().length > 0;
      const row = (label, free, paid) => '<tr><th scope="row">' + label + '</th><td>' + free + '</td>' + (paid === null ? '' : '<td class="is-paid">' + paid + '</td>') + '</tr>';
      const paidCta = open && pointsOk ? '<a class="btn btn--primary btn--block" href="' + NL.href('p05') + '">' + t('options.paid.cta') + '</a>' : '<a class="btn btn--primary btn--block" href="' + NL.href('p04') + '">' + t('options.closed.cta') + '</a>';
      const table =
        '<table class="compare"><caption class="sr-only">' + t('p02.chooseTitle') + '</caption><thead><tr><td></td>' +
        '<th scope="col"><span class="chip chip--free">' + ic('heart') + t('options.free.tag') + '</span><br>' + t('options.free.title') + '</th>' +
        '<th scope="col" class="is-paid"><span class="chip chip--interest">' + ic('church') + t('options.paid.tag') + '</span><br>' + (open ? (pointsOk ? t('options.paid.title') : t('pickup.noneTitle')) : t('options.closed.title')) + '</th></tr></thead><tbody>' +
        (open && pointsOk
          ? row(c.what, c.freeWhat, c.paidWhat) + row(c.now, c.freeNow, c.paidNow) + row(c.pickup, c.freePickup, c.paidPickup) + row(c.confirms, c.freeConfirms, c.paidConfirms) + row(c.not, c.freeNot, c.paidNot)
          : '<tr><th scope="row">' + c.what + '</th><td>' + c.freeWhat + '</td><td class="is-paid" rowspan="5"><p>' + (open ? t('pickup.noneText') : c.closedAll) + '</p></td></tr>' +
            row(c.now, c.freeNow, null) + row(c.pickup, c.freePickup, null) + row(c.confirms, c.freeConfirms, null) + row(c.not, c.freeNot, null)) +
        '<tr><td></td><td><a class="btn btn--secondary btn--block" href="' + NL.href('p04') + '">' + t('options.free.cta') + '</a></td><td class="is-paid">' + paidCta + '</td></tr>' +
        '</tbody></table>';
      const choose =
        '<section class="sec sec--paper" id="reservas" aria-labelledby="h-choose"><div class="wrap">' +
        '<div class="sec-head"><span class="eyebrow">' + t('p02.chooseEyebrow') + '</span><h2 id="h-choose">' + t('p02.chooseTitle') + '</h2><p class="lead">' + t('p02.chooseLead') + '</p></div>' +
        (m === 'pt'
          ? U.countryBar('cb-p02') + U.synth() + table + '<div class="compare__mobile">' + U.options() + '</div>' +
            '<p class="small muted" style="margin-top:12px">' + t('market.noPost') + '</p>' +
            '<p style="margin-top:12px">' + t('p02.instLine') + ' <a href="' + NL.href('p11') + '">' + t('common.askInstitution') + '</a></p>'
          : U.options()) +
        '</div></section>';

      const how = m === 'pt'
        ? '<section class="sec" aria-labelledby="h-how"><div class="wrap">' +
          '<div class="sec-head"><span class="eyebrow">' + t('pickup.method') + '</span><h2 id="h-how">' + t('pickup.howTitle') + '</h2><p class="lead">' + t('pickup.howLead') + '</p></div>' +
          '<ol class="howto">' + t('pickup.how').map((s, i) => '<li><span class="howto__n">' + (i + 1) + '</span><h3>' + s.h + '</h3><p>' + s.p + '</p></li>').join('') + '</ol>' +
          '<div class="split" style="margin-top:28px;align-items:start"><div class="panel stack"><h3>' + ic('church') + ' ' + t('pickup.pointsH') + '</h3>' +
          (NL.activePoints().length ? NL.activePoints().map((p) => U.pointCard(p)).join('') : '<p>' + t('pickup.noneText') + '</p>') +
          '<p class="small muted">' + t('pickup.pointsNote') + '</p></div>' +
          U.notice('info', '', t('p02.printNote')) + '</div>' +
          '</div></section>'
        : '';

      const cur = open ? 1 : 0;
      const progress = S.progress === 'authorized'
        ? '<div class="progress-card" style="margin-top:32px"><h3>' + t('p02.progressTitle') + '</h3>' +
          '<p>' + t('p02.progressLine', { v: U.tbd('€'), m: U.tbd('€') }) + '</p>' +
          '<div class="progress-bar" role="img" aria-label="' + t('common.tbd') + '"><span style="width:0"></span></div>' +
          '<p class="small muted">' + t('p02.progressUpdated', { d: U.tbd('') }) + ' · ' + t('p02.progressNote') + '</p></div>'
        : '';
      const run = m !== 'intl'
        ? '<section class="sec' + (m === 'pt' ? ' sec--sand' : '') + '" aria-labelledby="h-run"><div class="wrap">' +
          '<div class="sec-head"><span class="eyebrow">' + t('p02.runEyebrow') + '</span><h2 id="h-run">' + t('p02.runTitle') + '</h2><p class="lead">' + t('p02.runLead') + '</p>' +
          '<p><span class="chip ' + (open ? 'chip--presale' : 'chip--interest') + '">' + (open ? t('p02.runStateOpen') : t('p02.runStateInterest')) + '</span></p></div>' +
          U.timeline(cur) + progress +
          '<div style="margin-top:28px">' + U.notice('info', '', t('p02.printNote')) + '</div>' +
          '</div></section>'
        : '';

      const delivery =
        '<section class="sec' + (m === 'pt' ? '' : ' sec--sand') + '" aria-labelledby="h-del"><div class="wrap">' +
        '<div class="sec-head"><span class="eyebrow">' + t('p02.deliveryEyebrow') + '</span><h2 id="h-del">' + t('p02.deliveryTitle') + '</h2></div>' +
        '<div class="split" style="align-items:start">' +
        (m === 'pt'
          ? '<div class="panel stack"><h3>' + ic('church') + ' ' + t('pickup.method') + '</h3><p>' + t('market.noPost') + '</p><p>' + t('pickup.when') + '</p>' +
            '<p>' + U.tbd(t('p02.pickupTbd')) + '</p><p><a class="link-btn" href="' + NL.href('p13') + '">' + t('p02.termsLink') + ic('arrow-right') + '</a></p></div>'
          : m === 'intl'
            ? '<div class="panel stack"><h3>' + ic('globe') + ' ' + t('market.intlTag') + '</h3><p>' + t('market.intlNoLocal') + '</p>' + U.countryBar('cb-del') + '</div>'
            : '<div class="panel stack">' + U.countryBar('cb-del') + '</div>') +
        faqFor(['diff', 'pickup', 'days', 'christmas', 'cancel'], ['intlBuy', 'intlPresale', 'sample'], ['country', 'diff', 'days', 'sample']) +
        '</div></div></section>';

      const inst = m === 'intl' ? '' :
        '<section class="sec sec--blue" aria-labelledby="h-inst"><div class="wrap split">' +
        '<div class="stack"><span class="eyebrow">' + t('p02.instEyebrow') + '</span><h2 id="h-inst">' + t('p02.instTitle') + '</h2></div>' +
        '<div class="stack stack--lg"><p>' + t('p02.instText') + '</p><div class="row"><a class="btn btn--gold" href="' + NL.href('p11') + '">' + t('p02.instCta') + ic('arrow-right') + '</a></div></div>' +
        '</div></section>';

      const finalActions = m === 'pt'
        ? '<div class="row" style="justify-content:center"><a class="btn btn--secondary" href="' + NL.href('p04') + '">' + t('options.free.cta') + '</a>' +
          (NL.presaleEligible() ? '<a class="btn btn--primary" href="' + NL.href('p05') + '">' + t('options.paid.cta') + '</a>' : '') + '</div>'
        : m === 'intl'
          ? (NL.amazonFor('s01') ? '<a class="btn btn--primary ext" href="' + NL.amazonFor('s01').url + '" target="_blank" rel="noopener">' + t('market.amazonBtn') + '</a><p class="small muted">' + t('market.amazonExit') + '</p>' : '<a class="btn btn--primary" href="' + NL.href('p04') + '">' + t('market.newsCountry') + '</a>')
          : '<div style="width:100%;max-width:640px;text-align:left">' + U.countryBar('cb-final') + '</div>';
      const final =
        '<section class="sec sec--paper"><div class="wrap final">' +
        '<h2>' + t('p02.finalTitle') + '</h2><p class="lead measure">' + t(m === 'pt' ? 'p02.finalText' : 'p02.finalTextOther') + '</p>' + finalActions + '</div></section>';

      return hero + question + begin + reading + choose + how + run + delivery + inst + final;
    },
    after() {
      document.body.classList.add('has-sticky');
      const bar = document.getElementById('sticky');
      if (!bar || !('IntersectionObserver' in window)) return;
      const targets = [document.getElementById('reservas'), document.querySelector('.site-footer'), document.querySelector('.hero-s01')].filter(Boolean);
      const vis = new Map();
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => vis.set(e.target, e.isIntersecting));
        bar.classList.toggle('is-hidden', [...vis.values()].some(Boolean));
      }, { threshold: 0.05 });
      targets.forEach((el) => io.observe(el));
      NL._observers.push(io);
    },
  };

  /* =================== P03 Leitor da amostra =================== */
  P.p03 = {
    // v02: no telemóvel (< 600 px) o leitor abre em modo página; dupla, texto e ampliação continuam disponíveis.
    init: () => ({ d: 0, mode: window.innerWidth < 600 ? 'page' : 'spread', text: false, zoom: false, zl: 1, end: false, half: 0 }),
    chrome: { header: 'reader', footer: 'compact' },
    apply(st, q) {
      const ps = NL.ps('p03');
      if (q.d) { ps.d = Math.max(0, Math.min(NL.sample.length - 1, parseInt(q.d, 10) - 1 || 0)); ps.end = false; }
      if (st === 'text') ps.text = true;
      if (st === 'page') ps.mode = 'page';
      if (st === 'spread') ps.mode = 'spread';
      if (st === 'zoom') { ps.zoom = true; ps.zl = window.innerWidth < 900 ? 3 : 1.5; }
      if (st === 'end') ps.end = true;
      if (st === 'loading') S.imgsim = 'loading';
      if (st === 'error') S.imgsim = 'error';
    },
    render() {
      const ps = NL.ps('p03');
      const s = NL.sample[ps.d];
      const total = NL.sample.length;
      const first = ps.d === 0 && (ps.mode === 'spread' || ps.half === 0);
      const countMain = ps.end ? t('p03.endEyebrow') : t('p03.count', { n: ps.d + 1, t: total });
      const countSub = ps.end ? '' : ps.mode === 'page' && !ps.text ? t('p03.countPage', { p: s.pages[ps.half], n: ps.d + 1, t: total }) : t('p03.countPages', { a: s.pages[0], b: s.pages[1] });
      const camp = NL.originCampaign();
      let stage;
      if (ps.end) {
        stage =
          '<section class="reader-end" aria-labelledby="h-end"><div class="stack"><span class="eyebrow">' + t('p03.endEyebrow') + '</span><h1 id="h-end" tabindex="-1">' + t('p03.endTitle') + '</h1><p class="lead">' + t(NL.market() === 'intl' ? 'p03.endTextIntl' : 'p03.endText') + '</p></div>' +
          U.options(true) +
          '<div class="row"><button class="btn btn--secondary" type="button" data-act="reader-restart">' + ic('refresh') + t('p03.restart') + '</button><a class="link-btn" href="' + NL.href('p02') + '">' + t('common.backToBook') + '</a>' +
          (camp ? '<a class="link-btn" href="' + NL.href('p18', { c: S.campaign }) + '">' + t('pickup.backCampaign', { c: esc(camp.church) }) + '</a>' : '') + '</div></section>';
      } else if (ps.text) {
        stage =
          '<section class="transcript" aria-labelledby="h-tr">' +
          '<div class="stack stack--sm">' + U.media(s.img.sm, t('p03.alt')[ps.d], { cls: 'spread__img', w: 1200, h: 609 }) + '<p class="transcript__note">' + t('p03.transcriptNote') + '</p></div>' +
          '<div class="transcript__pages"><h1 class="sr-only" id="h-tr">' + t('p03.shortTitle') + ' · ' + t('p03.countPages', { a: s.pages[0], b: s.pages[1] }) + '</h1>' +
          s.pages.map((p) => '<div class="transcript__page" lang="pt-BR"><h2 lang="' + NL.loc().meta.htmlLang + '">' + t('p03.pageH', { p }) + '</h2>' +
            (s.text[p].length ? s.text[p].map((l) => '<p>' + esc(l) + '</p>').join('') : '<p class="muted" lang="' + NL.loc().meta.htmlLang + '"><em>' + t('p03.noText') + '</em></p>') + '</div>').join('') +
          '</div></section>';
      } else if (ps.mode === 'page') {
        stage =
          '<h1 class="sr-only">' + t('p03.shortTitle') + ' · ' + countSub + '</h1>' +
          '<div class="reader__pagewin" id="pagewin" tabindex="0" role="region" aria-label="' + t('p03.countPages', { a: s.pages[0], b: s.pages[1] }) + '">' +
          '<div style="position:relative;height:100%;width:max-content">' + U.media(s.img.lg, t('p03.alt')[ps.d], { w: 2400, h: 1218, eager: true, style: 'height:100%' }) +
          '<span class="reader__snap" style="left:0"></span><span class="reader__snap" style="left:50%"></span></div></div>' +
          '<p class="small muted center" style="font-family:var(--f-ui)">' + t('p03.pageHint') + '</p>';
      } else {
        stage =
          '<h1 class="sr-only">' + t('p03.shortTitle') + ' · ' + countSub + '</h1>' +
          '<div class="reader__frame" id="frame">' + U.media(s.img.sm, t('p03.alt')[ps.d], { srcset: s.img.sm + ' 1200w, ' + s.img.lg + ' 2400w', sizes: '(max-width: 1240px) 96vw, 1200px', w: 1200, h: 609, eager: true }) + '</div>';
      }
      const controls = ps.end ? '' :
        '<div class="reader__controls">' +
        '<button class="btn btn--secondary" type="button" data-act="reader-prev"' + (first ? ' disabled' : '') + ' aria-label="' + t('p03.prev') + '">' + ic('chevron-left') + '<span class="lbl">' + t('p03.prev') + '</span></button>' +
        '<p class="reader__count" id="reader-count" aria-live="polite">' + countMain + '<span>' + countSub + '</span></p>' +
        '<button class="btn btn--primary" type="button" data-act="reader-next" aria-label="' + t('p03.next') + '"><span class="lbl">' + t('p03.next') + '</span>' + ic('chevron-right') + '</button></div>' +
        '<div class="reader__tools">' +
        (ps.text ? '' : '<div class="seg seg--pagemode" role="group" aria-label="' + t('p03.modeLabel') + '"><button type="button" data-act="reader-mode" data-m="page" aria-pressed="' + (ps.mode === 'page') + '">' + ic('page') + t('p03.modePage') + '</button><button type="button" data-act="reader-mode" data-m="spread" aria-pressed="' + (ps.mode === 'spread') + '">' + ic('spread') + t('p03.modeSpread') + '</button></div>') +
        '<button class="btn btn--secondary btn--sm" type="button" data-act="reader-text" aria-pressed="' + ps.text + '">' + ic(ps.text ? 'spread' : 'text') + (ps.text ? t('p03.image') : t('p03.text')) + '</button>' +
        '<button class="btn btn--secondary btn--sm" type="button" data-act="reader-zoom" id="zoom-btn">' + ic('zoom-in') + t('p03.zoom') + '</button></div>' +
        '<p class="small muted center only-desktop" style="font-family:var(--f-ui)">' + t('p03.keyHint') + '</p>';
      const zoom = ps.zoom
        ? '<div class="zoom" role="dialog" aria-modal="true" aria-labelledby="zoom-t" data-trap><div class="zoom__bar"><span id="zoom-t">' + t('p03.zoomTitle', { a: s.pages[0], b: s.pages[1] }) + '</span>' +
          '<div class="zoom__tools"><button class="icon-btn" type="button" data-act="zoom-out" aria-label="' + t('p03.zoomOut') + '"' + (ps.zl <= 1 ? ' disabled' : '') + '>' + ic('zoom-out') + '</button>' +
          '<button class="icon-btn" type="button" data-act="zoom-in" aria-label="' + t('p03.zoomIn') + '"' + (ps.zl >= 4 ? ' disabled' : '') + '>' + ic('zoom-in') + '</button>' +
          '<button class="icon-btn" type="button" data-act="zoom-close">' + ic('x') + t('p03.zoomClose') + '</button></div></div>' +
          '<div class="zoom__view" tabindex="0" role="region" aria-label="' + t('p03.zoomTitle', { a: s.pages[0], b: s.pages[1] }) + '"><img src="' + s.img.lg + '" alt="' + esc(t('p03.alt')[ps.d]) + '" style="width:calc(' + ps.zl + ' * 100% - 32px)"></div></div>'
        : '';
      return '<div class="reader"><div class="wrap reader__stage">' + stage + controls + '</div></div>' + zoom;
    },
    after() {
      const ps = NL.ps('p03');
      const win = document.getElementById('pagewin');
      if (win) {
        win.scrollLeft = ps.half ? win.scrollWidth - win.clientWidth : 0;
        win.addEventListener('scroll', () => {
          const half = win.scrollLeft > (win.scrollWidth - win.clientWidth) / 2 ? 1 : 0;
          if (half !== ps.half) {
            ps.half = half;
            const s = NL.sample[ps.d];
            const c = document.getElementById('reader-count');
            if (c) c.innerHTML = t('p03.count', { n: ps.d + 1, t: NL.sample.length }) + '<span>' + t('p03.countPage', { p: s.pages[half], n: ps.d + 1, t: NL.sample.length }) + '</span>';
            const prev = document.querySelector('[data-act="reader-prev"]');
            if (prev) prev.disabled = ps.d === 0 && half === 0;
          }
        }, { passive: true });
      }
      const frame = document.getElementById('frame');
      if (frame) {
        let x0 = null;
        frame.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
        frame.addEventListener('touchend', (e) => {
          if (x0 === null) return;
          const dx = e.changedTouches[0].clientX - x0;
          x0 = null;
          if (Math.abs(dx) > 50) NL.actions[dx < 0 ? 'reader-next' : 'reader-prev']();
        }, { passive: true });
      }
      if (ps.zoom) { const v = document.querySelector('.zoom__view'); if (v) v.focus(); }
    },
  };

  /* =================== P04 Interesse gratuito / novidades no país =================== */
  const blank4 = () => ({ form: { name: '', email: '', qty: 1, pref: 'unknown', prefOther: '', news: false }, errors: {}, status: 'idle' });
  P.p04 = {
    init() {
      const ps = blank4();
      const c = NL.originCampaign();
      if (c && NL.pointOk(c.point)) ps.form.pref = c.point;
      return ps;
    },
    chrome: { footer: 'compact' },
    apply(st) {
      const ps = NL.resetPage('p04');
      if (st === 'empty' || !st) return;
      if (st === 'intl') { S.country = S.country && S.country !== 'PT' ? S.country : 'BR'; ps.form.email = 'familia@example.com'; return; }
      if (st === 'unset') { S.country = null; return; }
      if (!S.country) S.country = 'PT';
      ps.form = Object.assign(ps.form, { name: 'Maria Exemplo', email: 'familia@example.com', qty: 2 });
      if (st === 'notlisted') { ps.form.pref = 'other'; ps.form.prefOther = 'Igreja da minha localidade (exemplo)'; }
      if (st === 'email') { ps.form.email = 'familia@example'; ps.errors = { email: t('p04.errEmail') }; }
      if (st === 'qty') { ps.form.qty = 0; ps.errors = { qty: t('p04.errQty') }; }
      if (st === 'errors') { ps.form.email = ''; ps.form.qty = 0; ps.errors = { email: t('p04.errEmailEmpty'), qty: t('p04.errQty') }; }
      if (st === 'submitting') ps.status = 'submitting';
      if (st === 'duplicate') ps.status = 'duplicate';
      if (st === 'network') ps.status = 'network';
    },
    validate(f) {
      const e = {};
      if (!S.country) e.country = t('p04.errCountry');
      if (!String(f.email).trim()) e.email = t('p04.errEmailEmpty');
      else if (!NL.isEmail(f.email)) e.email = t('p04.errEmail');
      if (NL.market() === 'pt') { const q = Number(f.qty); if (!Number.isInteger(q) || q < 1) e.qty = t('p04.errQty'); }
      return e;
    },
    render() {
      const ps = NL.ps('p04');
      const f = ps.form;
      const m = NL.market();
      const intl = m === 'intl';
      const busy = ps.status === 'submitting';
      const notices =
        (ps.status === 'network' ? U.notice('error', '', t('p04.netError'), '<button class="link-btn" type="submit" form="f4">' + ic('refresh') + t('common.tryAgain') + '</button><a class="link-btn" href="' + NL.href('p12') + '">' + t('common.needHelp') + '</a>', true) : '') +
        (ps.status === 'duplicate' ? U.notice('warn', t('p04.duplicateTitle'), t('p04.duplicate'), '<a class="link-btn" href="' + NL.href('p06') + '">' + t('p04.seeConfirmation') + '</a><a class="link-btn" href="' + NL.href('p12') + '">' + t('p04.talkToUs') + '</a>', true) : '') +
        U.errorSummary(ps.errors, { country: 'f4-country', email: 'f4-email', qty: 'f4-qty' });
      const countryField =
        '<div class="field' + (ps.errors.country ? ' is-invalid' : '') + '"><label class="field__label" for="f4-country">' + t('market.label') + '<span class="field__tag field__tag--req">' + t('common.required') + '</span></label>' +
        '<p class="field__hint" id="f4-country-hint">' + t('p04.countryHint') + '</p>' +
        '<select class="select" id="f4-country" data-country-field aria-describedby="f4-country-hint' + (ps.errors.country ? ' f4-country-err' : '') + '">' + U.countryOptions(S.country, !S.country) + '</select>' +
        '<p class="field__error" id="f4-country-err">' + ic('alert') + '<span>' + (ps.errors.country || '') + '</span></p></div>';
      let fields;
      if (m === 'unset') {
        fields = countryField + '<p class="muted">' + t('p04.unsetNote') + '</p>';
      } else if (intl) {
        fields = countryField +
          U.field({ id: 'f4-email', model: 'p04.form.email', label: t('common.email'), req: true, hint: t('p04.intlEmailHint'), value: f.email, type: 'email', autocomplete: 'email', inputmode: 'email', placeholder: t('common.exampleEmail'), err: ps.errors.email }) +
          U.field({ id: 'f4-name', model: 'p04.form.name', label: t('p04.name'), opt: true, value: f.name, autocomplete: 'name' }) +
          '<p class="honest">' + ic('info') + '<span>' + t('p04.intlHonest') + '</span></p>';
      } else {
        const pts = NL.activePoints();
        const prefOpts = [['unknown', t('p04.prefUnknown')]].concat(pts.map((p) => [p, NL.points[p].name])).concat([['other', t('p04.prefOther')]]);
        fields = countryField +
          U.field({ id: 'f4-name', model: 'p04.form.name', label: t('p04.name'), opt: true, hint: t('p04.nameHint'), value: f.name, autocomplete: 'name' }) +
          U.field({ id: 'f4-email', model: 'p04.form.email', label: t('common.email'), req: true, hint: t('p04.emailHint'), value: f.email, type: 'email', autocomplete: 'email', inputmode: 'email', placeholder: t('common.exampleEmail'), err: ps.errors.email }) +
          '<div class="field"><span class="field__label" id="f4-ed-l">' + t('common.edition') + '</span><p class="field__hint">' + t('p04.editionHint') + '</p><div class="field__fixed" aria-labelledby="f4-ed-l">' + ic('book') + t('common.editionPt') + '</div></div>' +
          U.stepper({ id: 'f4-qty', model: 'p04.form.qty', label: t('p04.qty'), hint: t('p04.qtyHint'), value: f.qty, err: ps.errors.qty, dec: t('p04.qtyDec'), inc: t('p04.qtyInc'),
            after: Number(f.qty) > 20 ? '<p class="field__hint">' + t('p04.qtyMany', { href: NL.href('p11') }) + '</p>' : '' }) +
          U.field({ id: 'f4-pref', model: 'p04.form.pref', label: t('p04.pref'), opt: true, hint: t('p04.prefHint'), type: 'select', value: f.pref, options: prefOpts,
            after: f.pref === 'other' ? U.field({ id: 'f4-prefother', model: 'p04.form.prefOther', label: t('p04.prefOtherLabel'), opt: true, hint: t('p04.prefOtherHint'), value: f.prefOther }) : '' }) +
          U.check({ id: 'f4-news', model: 'p04.form.news', label: t('common.newsletterLabel'), hint: t('common.newsletterHint'), opt: true, value: f.news }) +
          '<p class="honest">' + ic('info') + '<span>' + t('p04.honest') + '</span></p>';
      }
      const form =
        '<form class="form panel" id="f4" data-submit="p04" novalidate aria-labelledby="h1">' + fields +
        (m === 'unset' ? '' : '<div class="form-foot">' + U.submitBtn(intl ? t('market.newsCountry') : t('p04.submit'), t('p04.submitting'), busy, 'btn--block') +
          '<p class="small muted">' + t('common.privacyNote', { href: NL.href('p14') }) + '</p></div>') + '</form>';
      const aside = intl
        ? '<aside class="flow__aside" aria-label="' + t('market.intlTag') + '">' + U.amazonBlock('s01', true) + '</aside>'
        : '<aside class="flow__aside" aria-label="' + t('p05.sumH') + '"><div class="summary">' + U.summaryBook() +
          '<div class="zero"><span>' + t('p04.zero') + '</span><strong>' + NL.money(0) + '</strong></div>' +
          '<div class="summary--full stack stack--sm"><h3 style="font-size:1.05rem">' + t('p04.whatTitle') + '</h3><ul class="opt__list">' +
          t('p04.what').map((w, i) => '<li>' + ic(i === 0 ? 'check' : 'info') + '<span>' + w + '</span></li>').join('') + '</ul></div></div></aside>';
      const c = NL.originCampaign();
      return (
        '<section class="sec sec--tight"><div class="wrap">' +
        '<a class="back" href="' + NL.href('p02') + '">' + ic('arrow-left') + '<span lang="pt-PT">' + t('p04.back') + '</span></a>' +
        '<div class="flow__head"><span class="eyebrow">' + (intl ? t('market.intlTag') : t('p04.eyebrow')) + '</span><h1 id="h1">' + (intl ? t('p04.intlTitle') : t('p04.title')) + '</h1><p class="lead">' + (intl ? t('p04.intlLead', { c: esc(NL.countryName(S.country)) }) : t('p04.lead')) + '</p>' +
        (c && m === 'pt' ? '<p class="small muted">' + t('pickup.origin', { c: esc(c.church) }) + ' ' + t('p04.originPref') + '</p>' : '') + '</div>' +
        '<div class="flow"><div class="stack stack--lg">' + notices + form +
        (NL.presaleEligible() ? '<p>' + t('p04.preferPaid') + ' <a href="' + NL.href('p05') + '">' + t('options.paid.cta') + '</a></p>' : '') +
        '</div>' + aside + '</div></div></section>'
      );
    },
    submit() {
      const ps = NL.ps('p04');
      if (ps.status === 'submitting') return;
      ps.errors = P.p04.validate(ps.form);
      if (Object.keys(ps.errors).length) { ps.status = 'idle'; NL.render({ focusError: true }); return; }
      ps.status = 'submitting';
      NL.render({ keepScroll: true, focusSel: '#f4 button[type=submit]' });
      NL.later(1100, () => {
        if (S.page !== 'p04') return;
        const email = String(ps.form.email).trim().toLowerCase();
        if (S.net === 'fail') { ps.status = 'network'; NL.render({ keepScroll: true, focusSel: '.notice' }); return; }
        if (S.registered.includes(email + S.country)) { ps.status = 'duplicate'; NL.render({ keepScroll: true, focusSel: '.notice' }); return; }
        S.registered.push(email + S.country);
        S.lastReservation = Object.assign({}, ps.form, { qty: Number(ps.form.qty), country: S.country, market: NL.market(), origin: S.campaign, ref: 'R-DEMO-000' + S.registered.length });
        ps.status = 'idle';
        NL.go('p06', { st: 'confirmed' });
      });
    },
  };

  /* =================== P05 Pré-venda em Portugal =================== */
  const blank5 = () => ({ form: { qty: 1, name: '', email: '', point: null, accept: false, news: false }, errors: {}, status: 'idle', fromInterest: null, changed: false });
  P.p05 = {
    init() {
      const ps = blank5();
      const c = NL.originCampaign();
      if (c && c.point) ps.form.point = c.point;
      return ps;
    },
    chrome: { footer: 'compact' },
    apply(st) {
      const ps = NL.ps('p05');
      if (st === 'closed') { S.presale = 'closed'; return; }
      if (st === 'open') { S.presale = 'open'; return; }
      if (st === 'nopoints') { S.noPoints = true; if (!S.country) S.country = 'PT'; return; }
      if (st === 'unset') { S.country = null; return; }
      Object.assign(ps, P.p05.init());
      if (!st) return;
      if (st === 'intl') { ps.form = { qty: 2, name: 'Maria Exemplo', email: 'familia@example.com', point: 'ex-a', accept: false, news: false }; ps.changed = true; S.country = 'BR'; return; }
      S.country = 'PT';
      if (st === 'nopoint') { ps.form = { qty: 2, name: 'Maria Exemplo', email: 'familia@example.com', point: null, accept: true, news: false }; ps.errors = { point: t('pickup.errPoint') }; return; }
      ps.form = { qty: 2, name: 'Maria Exemplo', email: 'familia@example.com', point: 'ex-a', accept: true, news: false };
      if (st === 'qty') { ps.form.qty = 0; ps.errors = { qty: t('p05.errQty') }; }
      if (st === 'terms') { ps.form.accept = false; ps.errors = { accept: t('p05.errAccept') }; }
      if (st === 'suspended') ps.form.point = 'ex-c';
      if (st === 'originab') { S.campaign = 'igreja-exemplo'; ps.form.point = 'ex-b'; }
      if (st === 'frominterest') {
        const r = S.lastReservation;
        ps.form.accept = false;
        ps.fromInterest = r ? r.ref : 'R-DEMO-0001';
        if (r) Object.assign(ps.form, { qty: r.qty || 1, email: r.email || '', name: r.name || '', point: NL.pointOk(r.pref) ? r.pref : null });
      }
      if (st === 'creating') ps.status = 'creating';
      if (st === 'network') ps.status = 'network';
      if (st === 'cancelled') ps.status = 'cancelled';
    },
    validate(f) {
      const e = {};
      const q = Number(f.qty);
      if (!Number.isInteger(q) || q < 1) e.qty = t('p05.errQty');
      if (!NL.pointOk(f.point)) e.point = t('pickup.errPoint');
      if (!String(f.name).trim()) e.name = t('p05.errName');
      if (!String(f.email).trim()) e.email = t('p05.errEmailEmpty');
      else if (!NL.isEmail(f.email)) e.email = t('p05.errEmail');
      if (!f.accept) e.accept = t('p05.errAccept');
      return e;
    },
    head(eyebrowKey) {
      return '<a class="back" href="' + NL.href('p02') + '">' + ic('arrow-left') + '<span lang="pt-PT">' + t('p05.back') + '</span></a>' +
        '<div class="flow__head">' + U.steps(0) + '<span class="eyebrow">' + t(eyebrowKey || 'p05.eyebrow') + '</span><h1 id="h1">' + t('p05.title') + '</h1><p class="lead">' + t('p05.lead') + '</p>' + U.synth() + '</div>';
    },
    render() {
      const m = NL.market();
      if (m === 'unset') return P.p05.renderGate('unset');
      if (m === 'intl') return P.p05.renderGate('intl');
      if (S.presale !== 'open') return P.p05.renderClosed();
      if (!NL.activePoints().length) return P.p05.renderGate('nopoints');
      const ps = NL.ps('p05');
      const f = ps.form;
      const b = B();
      const q = Number(f.qty);
      const qOk = Number.isInteger(q) && q >= 1;
      const busy = ps.status === 'creating';
      const cond = t('p05.cond');
      const camp = NL.originCampaign();
      const selSuspended = f.point && !NL.pointOk(f.point);
      const notices =
        (ps.fromInterest ? U.notice('info', t('p05.fromInterestTitle', { r: ps.fromInterest }), t('p05.fromInterest')) : '') +
        (ps.status === 'cancelled' ? U.notice('warn', t('p07.states.cancelled.title'), t('p05.cancelReturn'), '<a class="link-btn" href="' + NL.href('p04') + '">' + t('options.free.cta') + '</a>', true) : '') +
        (ps.status === 'network' ? U.notice('error', '', t('p05.netError'), '<button class="link-btn" type="submit" form="f5">' + ic('refresh') + t('common.tryAgain') + '</button><a class="link-btn" href="' + NL.href('p12') + '">' + t('common.needHelp') + '</a>', true) : '') +
        (selSuspended ? U.notice('warn', t('pickup.suspendedTitle'), t('pickup.suspendedText'), '<a class="link-btn" href="' + NL.href('p04') + '">' + t('options.free.cta') + '</a>', true) : '') +
        U.errorSummary(ps.errors, { qty: 'f5-qty', point: 'f5-point-0', name: 'f5-name', email: 'f5-email', accept: 'f5-accept' });
      const pts = NL.activePoints();
      const pointBlock =
        '<fieldset class="panel stack' + (ps.errors.point ? ' field is-invalid' : '') + '"' + (ps.errors.point ? ' aria-describedby="f5-point-err"' : '') + '>' +
        '<legend class="sr-only">' + t('pickup.where') + '</legend><h2 aria-hidden="true">' + t('pickup.where') + '</h2><p class="field__hint">' + t('pickup.whereHint') + '</p>' +
        (camp ? '<div class="origin-note">' + ic('church') + '<div><p><strong>' + t('pickup.origin', { c: esc(camp.church) }) + '</strong></p><p class="small">' + (camp.point && f.point === camp.point ? t('pickup.suggested') + ' ' : '') + t('pickup.originNote') + '</p></div></div>' : '') +
        '<div class="radio-cards">' + pts.map((p, i) =>
          '<label class="radio-card radio-card--point" for="f5-point-' + i + '"><input type="radio" name="f5-point" id="f5-point-' + i + '" value="' + p + '" data-model="p05.form.point"' + (f.point === p ? ' checked' : '') + '>' +
          '<span class="stack stack--sm"><strong>' + esc(NL.points[p].name) + '</strong><span class="small muted">' + t('pickup.locality') + ': ' + U.tbd(t('pickup.localityTbd')) + '</span></span></label>').join('') + '</div>' +
        '<p class="field__error" id="f5-point-err">' + ic('alert') + '<span>' + (ps.errors.point || '') + '</span></p>' +
        (NL.pointOk(f.point) ? '<div class="point-detail"><p class="mnav__label">' + t('pickup.selected') + '</p>' + U.pointCard(f.point, { full: true }) + '<p class="small">' + t('pickup.when') + '</p></div>' : '') +
        '<p class="small"><strong>' + t('pickup.notListed') + '</strong> ' + t('pickup.notListedText') + ' <a href="' + NL.href('p04', { st: 'notlisted' }) + '">' + t('options.free.cta') + '</a></p>' +
        '</fieldset>';
      const main =
        '<div class="stack stack--lg">' + notices +
        '<div class="panel stack"><h2>' + t('p05.bookH') + '</h2>' +
        U.summaryBook(t('p05.format') + ' · ' + t('p05.unit', { p: NL.money(b.unitPrice) }) + ' ' + U.tbd(t('p05.unitTbd'))) +
        U.stepper({ id: 'f5-qty', model: 'p05.form.qty', label: t('p05.qty'), hint: t('p05.qtyHint'), value: f.qty, err: ps.errors.qty, dec: t('p04.qtyDec'), inc: t('p04.qtyInc') }) +
        '<p class="small">' + t('p02.instLine') + ' <a href="' + NL.href('p11') + '">' + t('common.askInstitution') + '</a></p></div>' +
        pointBlock +
        '<div class="panel stack"><h2>' + t('p05.whoH') + '</h2>' +
        U.field({ id: 'f5-name', model: 'p05.form.name', label: t('p05.nameLabel'), req: true, hint: t('p05.nameHint'), value: f.name, autocomplete: 'name', err: ps.errors.name }) +
        U.field({ id: 'f5-email', model: 'p05.form.email', label: t('p05.emailLabel'), req: true, hint: t('p05.emailHint'), value: f.email, type: 'email', autocomplete: 'email', inputmode: 'email', placeholder: t('common.exampleEmail'), err: ps.errors.email }) +
        '<p class="small muted">' + t('p05.billingNote') + '</p></div>' +
        '<div class="panel stack"><h2>' + t('p05.condH') + '</h2><dl class="dl">' +
        '<div style="display:block"><dt>' + cond.prod + '</dt><dd style="text-align:left;font-weight:500">' + cond.prodText + '</dd></div>' +
        '<div style="display:block"><dt>' + cond.pickup + '</dt><dd style="text-align:left;font-weight:500">' + t('market.noPost') + ' ' + U.tbd(cond.pickupTbd) + '</dd></div>' +
        '<div style="display:block"><dt>' + cond.campaign + '</dt><dd style="text-align:left">' + U.tbd(cond.campaignTbd) + '</dd></div>' +
        '<div style="display:block"><dt>' + cond.refund + '</dt><dd style="text-align:left">' + U.tbd(cond.refundTbd) + ' <a href="' + NL.href('p13', { sec: 'cancelamento' }) + '">' + cond.readTerms + '</a></dd></div>' +
        '<div style="display:block"><dt>' + cond.seller + '</dt><dd style="text-align:left">' + U.tbd(cond.sellerTbd) + '</dd></div></dl>' +
        U.check({ id: 'f5-accept', model: 'p05.form.accept', label: t('p05.accept', { href: NL.href('p13') }), value: f.accept, err: ps.errors.accept }) +
        U.check({ id: 'f5-news', model: 'p05.form.news', label: t('common.newsletterLabel'), hint: t('common.newsletterHint'), opt: true, value: f.news }) +
        '</div>' +
        '<p>' + t('p05.preferFree') + ' <a href="' + NL.href('p04') + '">' + t('options.free.cta') + '</a></p></div>';
      const pointName = NL.pointOk(f.point) ? esc(NL.points[f.point].name) : null;
      const aside =
        '<aside class="flow__aside" aria-labelledby="sum-h"><div class="summary"><h2 id="sum-h" style="font-size:1.3rem">' + t('p05.sumH') + '</h2>' +
        '<dl class="dl" id="sum5"><div><dt>' + t('p05.sumUnit') + '</dt><dd>' + NL.money(b.unitPrice) + '</dd></div>' +
        '<div><dt>' + t('p05.sumQty') + '</dt><dd data-sum="qty">' + (qOk ? q : '—') + '</dd></div>' +
        '<div><dt>' + t('pickup.method') + '</dt><dd data-sum="point">' + (pointName || t('pickup.chooseFirst')) + '</dd></div>' +
        '<div class="dl__total"><dt>' + t('p05.sumTotal') + '</dt><dd data-sum="sub">' + (qOk ? NL.money(q * b.unitPrice) : '—') + '</dd></div></dl>' +
        '<p class="before" data-sum="before">' + (pointName && qOk ? t('pickup.before', { q: U.plural('common.copies', q), p: pointName }) : t('pickup.beforeEmpty')) + '</p>' +
        U.submitBtn(t('p05.submit') + ic('arrow-right'), t('p05.submitting'), busy, 'btn--block') +
        '<p class="small muted" style="display:flex;gap:8px">' + ic('lock') + '<span>' + t('p05.secure') + '</span></p></div>' +
        '<p class="small">' + t('common.needHelp') + ' <a href="' + NL.href('p12') + '">' + t('common.help') + '</a></p></aside>';
      return (
        '<section class="sec sec--tight"><div class="wrap">' + P.p05.head() +
        '<form id="f5" data-submit="p05" novalidate aria-labelledby="h1"><div class="flow flow--end">' + main + aside + '</div></form>' +
        '</div></section>'
      );
    },
    renderGate(kind) {
      const ps = NL.ps('p05');
      let body;
      if (kind === 'unset') {
        body = '<p class="lead">' + t('p05.gateUnset') + '</p>' + U.countryBar('cb-p05') + '<p class="small muted">' + t('market.noPost') + '</p>';
      } else if (kind === 'intl') {
        body =
          (ps.changed || (ps.form && (ps.form.email || ps.form.name)) ? U.notice('warn', t('p05.changedTitle'), t('p05.changedText'), '', true) : '') +
          '<p class="lead">' + t('p05.gateIntl', { c: esc(NL.countryName(S.country)) }) + '</p>' +
          '<div class="row"><button class="btn btn--secondary" type="button" data-act="country-set" data-v="PT">' + ic('globe') + t('p05.backToPT') + '</button><button class="link-btn" type="button" data-act="country-open">' + t('market.change') + '</button></div>' +
          '<div class="options" style="margin-top:12px">' + U.amazonBlock('s01') +
          '<article class="opt"><h3>' + t('market.newsCountry') + '</h3><p>' + t('market.newsCountryText', { c: esc(NL.countryName(S.country)) }) + '</p><div class="opt__cta"><a class="btn btn--secondary btn--block" href="' + NL.href('p04') + '">' + t('market.newsCountry') + '</a></div></article></div>';
      } else {
        body = U.notice('info', t('pickup.noneTitle'), t('pickup.noneText')) +
          '<div class="row"><a class="btn btn--primary" href="' + NL.href('p04') + '">' + t('options.free.cta') + '</a><a class="btn btn--secondary" href="' + NL.href('p03') + '">' + ic('book') + t('common.readSample') + '</a></div>';
      }
      return (
        '<section class="sec sec--tight"><div class="wrap wrap--mid">' +
        '<a class="back" href="' + NL.href('p02') + '">' + ic('arrow-left') + '<span lang="pt-PT">' + t('p05.back') + '</span></a>' +
        '<div class="stack stack--lg" style="margin-top:12px"><div class="stack"><span class="eyebrow">' + t('p05.eyebrow') + '</span><h1 id="h1">' + t('p05.gateTitle.' + kind) + '</h1></div>' + body + '</div>' +
        '</div></section>'
      );
    },
    renderClosed() {
      return (
        '<section class="sec"><div class="wrap wrap--mid">' +
        '<a class="back" href="' + NL.href('p02') + '">' + ic('arrow-left') + '<span lang="pt-PT">' + t('p05.back') + '</span></a>' +
        '<div class="split" style="margin-top:16px"><div class="stack stack--lg">' +
        '<div class="stack"><span class="eyebrow">' + t('p05.closedEyebrow') + '</span><span class="chip chip--prep" style="align-self:flex-start">' + ic('clock') + t('options.closed.status') + '</span>' +
        '<h1 id="h1">' + t('p05.closedTitle') + '</h1><p class="lead">' + t('p05.closedText') + '</p></div>' + U.synth() +
        U.notice('info', '', t('p05.closedNote')) +
        '<div class="row"><a class="btn btn--primary" href="' + NL.href('p04') + '">' + t('options.closed.cta') + ic('arrow-right') + '</a><a class="btn btn--secondary" href="' + NL.href('p03') + '">' + ic('book') + t('common.readSample') + '</a></div>' +
        '<p>' + t('p05.closedHelp') + ' <a href="' + NL.href('p12') + '">' + t('common.help') + '</a></p></div>' +
        '<div style="display:flex;justify-content:center">' + U.book3d('clamp(200px, 50vw, 320px)', true) + '</div></div></div></section>'
      );
    },
    submit() {
      const ps = NL.ps('p05');
      if (ps.status === 'creating') return;
      ps.errors = P.p05.validate(ps.form);
      if (Object.keys(ps.errors).length) { ps.status = 'idle'; NL.render({ focusError: true }); return; }
      ps.status = 'creating';
      NL.render({ keepScroll: true, focusSel: '#f5 button[type=submit]' });
      NL.later(1100, () => {
        if (S.page !== 'p05') return;
        if (S.net === 'fail') { ps.status = 'network'; NL.render({ keepScroll: true, focusSel: '.notice' }); return; }
        NL.orders.create({ qty: Number(ps.form.qty), email: ps.form.email, name: ps.form.name, point: ps.form.point, origin: S.campaign, fromInterest: ps.fromInterest });
        ps.status = 'idle';
        NL.go('checkout');
      });
    },
  };

  /* =================== Transição para o prestador =================== */
  P.checkout = {
    init: () => ({}),
    chrome: { header: 'none', footer: 'none' },
    render() {
      const o = curOrder();
      const sim = (r, label) => '<button class="pbtn" type="button" data-act="sim-pay" data-r="' + r + '">' + label + '</button>';
      return (
        '<section class="sec sec--tight"><div class="wrap wrap--mid stack stack--lg">' +
        '<div class="row" style="justify-content:space-between"><img src="' + NL.assets.logo + '" alt="NerLev" width="1584" height="413" style="height:30px;width:auto">' + U.steps(1) + '</div>' +
        U.notice('info', '', t('checkout.leaving')) +
        '<div class="summary"><h2 style="font-size:1.2rem">' + t('checkout.recapH') + '</h2><dl class="dl">' +
        '<div><dt>' + t('p07.orderRef') + '</dt><dd>' + o.ref + '</dd></div>' +
        '<div><dt>' + t('p19.pickupName') + '</dt><dd>' + esc(o.name) + '</dd></div>' +
        '<div><dt>' + t('pickup.bookLabel') + '</dt><dd lang="pt-PT">' + B().title + '</dd></div>' +
        '<div><dt>' + t('common.quantity') + '</dt><dd>' + U.plural('common.copies', o.qty) + '</dd></div>' +
        '<div><dt>' + t('pickup.method') + '</dt><dd>' + esc((NL.points[o.point] || {}).name || '—') + '</dd></div>' +
        '<div class="dl__total"><dt>' + t('p05.sumTotal') + '</dt><dd>' + NL.money(o.qty * B().unitPrice) + '</dd></div></dl></div>' +
        '<div class="hosted" aria-labelledby="h1"><span class="hosted__label">' + t('checkout.label') + '</span>' +
        '<h1 id="h1">' + t('checkout.title') + '</h1><p>' + t('checkout.what') + '</p><ul>' + t('checkout.list').map((l) => '<li>' + l + '</li>').join('') + '</ul>' +
        '<p>' + t('checkout.note') + '</p>' +
        '<div class="hosted__sim"><span style="width:100%;font-weight:700">' + t('checkout.sim') + '</span>' +
        sim('paid', t('checkout.simPaid')) + sim('pending', t('checkout.simPending')) + sim('cancel', t('checkout.simCancel')) + sim('fail', t('checkout.simFail')) + sim('unknown', t('checkout.simUnknown')) +
        '</div></div></div></section>'
      );
    },
  };

  /* =================== P06 Confirmação do interesse =================== */
  P.p06 = {
    init: () => ({ state: 'confirmed' }),
    chrome: { footer: 'compact' },
    apply(st) {
      if (st === 'intl') { S.lastReservation = Object.assign(demoReservation(), { country: 'BR', market: 'intl', qty: 0, pref: null }); if (!S.country || S.country === 'PT') S.country = 'BR'; NL.ps('p06').state = 'confirmed'; return; }
      if (st) NL.ps('p06').state = st;
    },
    render() {
      const ps = NL.ps('p06');
      const r = S.lastReservation || demoReservation();
      if (ps.state === 'invalid') {
        return '<section class="sec"><div class="wrap wrap--narrow status status--neutral"><span class="status__icon">' + ic('help') + '</span>' +
          '<h1 id="h1">' + t('p06.invalidTitle') + '</h1><p class="lead">' + t('p06.invalidText') + '</p>' +
          '<div class="row"><a class="btn btn--primary" href="' + NL.href('p12') + '">' + t('p06.invalidHelp') + '</a><a class="btn btn--secondary" href="' + NL.href('p02') + '">' + t('common.backToBook') + '</a></div></div></section>';
      }
      const intl = r.market === 'intl' || (r.country && r.country !== 'PT');
      const email = NL.maskEmail(r.email);
      const emailLine = ps.state === 'processing' ? U.notice('info', '', t('p06.emailProcessing', { e: email }), '', true)
        : ps.state === 'emailfail' ? U.notice('warn', t('p06.emailFailedTitle'), t('p06.emailFailed', { r: r.ref }), '<a class="link-btn" href="' + NL.href('p12') + '">' + t('common.help') + '</a>', true)
        : U.notice('success', '', t('p06.emailSent', { e: email }), '', true);
      const prefName = r.pref === 'other' ? esc(r.prefOther || t('p04.prefOther')) : r.pref && NL.points[r.pref] ? esc(NL.points[r.pref].name) : t('p04.prefUnknown');
      const rows = intl
        ? '<div><dt>' + t('market.label') + '</dt><dd>' + esc(NL.countryName(r.country)) + '</dd></div><div><dt>' + t('common.email') + '</dt><dd>' + email + '</dd></div>'
        : '<div><dt>' + t('common.edition') + '</dt><dd>' + t('common.editionPt') + '</dd></div>' +
          '<div><dt>' + t('common.quantity') + '</dt><dd>' + U.plural('common.copies', r.qty) + '</dd></div>' +
          '<div><dt>' + t('market.label') + '</dt><dd>' + esc(NL.countryName(r.country)) + '</dd></div>' +
          '<div><dt>' + t('p06.prefLabel') + '</dt><dd>' + prefName + '</dd></div>' +
          '<div><dt>' + t('common.email') + '</dt><dd>' + email + '</dd></div>';
      const next = intl ? t('p06.nextIntl') : t('p06.next');
      const buyCta = !intl && NL.presaleEligible() ? '<a class="btn btn--primary" href="' + NL.href('p05', { st: 'frominterest' }) + '">' + t('options.paid.cta') + '</a>' : '';
      return (
        '<section class="sec sec--tight"><div class="wrap wrap--mid">' +
        '<div class="split" style="align-items:start">' +
        '<div class="status status--ok"><span class="status__icon">' + ic('check') + '</span><span class="status__label">' + t(intl ? 'p06.labelIntl' : 'p06.label') + '</span>' +
        '<h1 id="h1">' + t(intl ? 'p06.titleIntl' : 'p06.title') + '</h1><p class="lead">' + t(intl ? 'p06.leadIntl' : 'p06.lead', { c: esc(NL.countryName(r.country)) }) + '</p>' + emailLine +
        (r.news ? '<p class="small muted">' + t('p06.newsletterYes') + '</p>' : '') + '</div>' +
        '<div class="summary"><h2 style="font-size:1.3rem">' + t(intl ? 'p06.sumHIntl' : 'p06.sumH') + '</h2>' + (intl ? '' : U.summaryBook()) +
        '<dl class="dl">' + rows + '<div><dt>' + t('common.refLabel') + '</dt><dd><span class="ref">' + r.ref + '</span></dd></div></dl>' +
        '<p class="honest">' + ic('info') + '<span>' + t(intl ? 'p06.noPayIntl' : 'p06.noPay') + '</span></p></div></div>' +
        '<div class="split" style="align-items:start;margin-top:48px">' +
        '<div class="stack"><h2 style="font-size:1.5rem">' + t('p06.nextH') + '</h2><ol class="stack" style="padding-left:20px">' + next.map((n) => '<li>' + n + '</li>').join('') + '</ol>' +
        '<div class="row">' + buyCta + '<a class="btn btn--secondary" href="' + NL.href('p02') + '">' + t('common.backToBook') + '</a><a class="link-btn" href="' + NL.href('p03') + '">' + t('common.readSample') + '</a></div></div>' +
        (intl && NL.amazonFor('s01') ? U.amazonBlock('s01', true) :
          '<div class="panel stack"><h2>' + t('p06.shareH') + '</h2><p>' + t('p06.shareText') + '</p><div><button class="btn btn--secondary" type="button" data-act="share-book">' + ic('copy') + t('p06.shareBtn') + '</button></div></div>') +
        '</div></div></section>'
      );
    },
  };

  /* =================== P07 Resultado do pagamento =================== */
  P.p07 = {
    init: () => ({ state: 'confirming', busy: false }),
    chrome: { footer: 'compact' },
    apply(st) {
      if (!st) return;
      NL.ps('p07').state = st;
      // O estado do pagamento é o do MESMO pedido em foco.
      const o = curOrder();
      const pay = { confirming: 'confirming', confirmed: 'paid', pending: 'pending', cancelled: 'cancelled', failed: 'failed', unknown: 'unknown' }[st];
      if (pay) { o.pay = pay; if (pay === 'paid' && o.stage === 'none') o.stage = 'awaiting'; }
    },
    render() {
      const ps = NL.ps('p07');
      const o = curOrder();
      const key = ps.state;
      const st = t('p07.states.' + key);
      const look = { confirming: ['wait', 'hourglass'], confirmed: ['ok', 'check'], pending: ['pending', 'clock'], cancelled: ['neutral', 'x-circle'], failed: ['error', 'alert'], unknown: ['neutral', 'help'] }[key];
      const point = NL.points[o.point];
      const pointName = point ? esc(point.name) : '—';
      const refreshBtn = '<button class="btn btn--primary" type="button" data-act="pay-refresh"' + (ps.busy ? ' aria-disabled="true"' : '') + '>' + (ps.busy ? '<span class="spinner" aria-hidden="true"></span>' + t('p07.refreshing') : ic('refresh') + t('p07.refresh')) + '</button>';
      const actions = {
        confirming: refreshBtn + '<a class="btn btn--secondary" href="' + NL.href('p12') + '">' + t('common.help') + '</a>',
        confirmed: '<a class="btn btn--primary" href="' + NL.href('p19', { st: 'paid' }) + '">' + t('p19.cta') + ic('arrow-right') + '</a><a class="btn btn--secondary" href="' + NL.href('p02') + '">' + t('common.backToBook') + '</a>',
        pending: refreshBtn + '<a class="btn btn--secondary" href="' + NL.href('p12') + '">' + t('common.help') + '</a>',
        cancelled: '<a class="btn btn--primary" href="' + NL.href('p05') + '">' + t('p07.backPresale') + '</a><a class="btn btn--secondary" href="' + NL.href('p04') + '">' + t('options.free.cta') + '</a>',
        failed: '<a class="btn btn--primary" href="' + NL.href('p05') + '">' + t('p07.retry') + '</a><a class="btn btn--secondary" href="' + NL.href('p12') + '">' + t('common.help') + '</a>',
        unknown: '<a class="btn btn--primary" href="' + NL.href('p12', { st: 'ref' }) + '">' + t('p07.askRef') + '</a><a class="btn btn--secondary" href="' + NL.href('p02') + '">' + t('common.backToBook') + '</a>',
      }[key];
      const statusBlock =
        '<div class="status status--' + look[0] + '" role="status"><span class="status__icon">' + ic(look[1]) + '</span><span class="status__label">' + st.label + '</span>' +
        '<h1 id="h1">' + st.title + '</h1><p class="lead">' + (key === 'confirmed' ? t('p07.paidPickup', { p: pointName }) : st.text) + '</p>' +
        (key === 'pending' ? '<p>' + U.tbd(t('p07.pendingTbd')) + '</p><p class="small">' + t('p07.pendingNoPickup') + '</p>' : '') +
        '<p><span class="ref">' + (key === 'confirmed' ? t('p07.orderRef') : t('p07.ref')) + ': ' + o.ref + '</span></p>' +
        '<div class="row">' + actions + '</div></div>';
      const today = new Intl.DateTimeFormat(NL.loc().meta.intl, { dateStyle: 'long' }).format(new Date());
      const confirmed = key === 'confirmed'
        ? '<div class="summary"><h2 style="font-size:1.3rem">' + t('p07.sumH') + '</h2>' + U.summaryBook() +
          '<dl class="dl"><div><dt>' + t('p07.edition') + '</dt><dd>' + t('common.editionPt') + '</dd></div>' +
          '<div><dt>' + t('common.quantity') + '</dt><dd>' + U.plural('common.copies', o.qty) + '</dd></div>' +
          '<div><dt>' + t('pickup.method') + '</dt><dd>' + pointName + '</dd></div>' +
          '<div class="dl__total"><dt>' + t('p07.total') + '</dt><dd>' + NL.money(o.qty * B().unitPrice) + '</dd></div>' +
          '<div><dt>' + t('p07.date') + '</dt><dd>' + today + '</dd></div>' +
          '<div><dt>' + t('p07.method') + '</dt><dd>' + U.tbd(t('p07.methodTbd')) + '</dd></div></dl></div>'
        : '';
      const stages = key === 'confirmed'
        ? '<div class="stack" style="margin-top:48px"><h2 style="font-size:1.5rem">' + t('p07.followH') + '</h2><p>' + t('p07.paidNotReady') + '</p>' + U.trackTimeline('paid') + '<p class="small muted">' + t('p07.follow') + '</p></div>'
        : '';
      return (
        '<section class="sec sec--tight"><div class="wrap wrap--mid">' +
        '<div style="margin-bottom:28px">' + U.steps(key === 'confirmed' ? 2 : 1, key === 'confirmed') + '</div>' +
        (confirmed ? '<div class="split" style="align-items:start">' + statusBlock + confirmed + '</div>' : '<div style="max-width:680px">' + statusBlock + '</div>') +
        stages +
        '<p class="small" style="margin-top:36px">' + t('p07.contact', { r: o.ref, href: NL.href('p12', { st: 'ref' }) }) + '</p>' +
        '</div></section>'
      );
    },
  };
})();

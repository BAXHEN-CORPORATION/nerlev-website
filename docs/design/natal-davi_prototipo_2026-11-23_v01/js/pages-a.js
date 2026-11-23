/* Primeiro lote: P01–P07 e a transição para o prestador. */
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

  const demoReservation = () => ({ name: '', email: 'familia@example.com', qty: 2, country: 'PT', news: false, ref: 'R-DEMO-0001' });
  const demoOrder = () => ({ qty: 2, email: 'familia@example.com', ref: 'P-DEMO-0001' });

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
        '<section class="sec sec--paper" aria-labelledby="h-opts"><div class="wrap">' +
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
        '<h2 id="h-faq" style="margin-bottom:20px">' + t('p01.faqTitle') + '</h2>' + U.faq(['diff', 'presale', 'days']) +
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
    },
    chrome: {
      sticky: () =>
        '<div class="sticky-cta" id="sticky"><a class="btn btn--secondary" href="' + NL.href('p03') + '">' + ic('book') + t('p02.stickySample') + '</a>' +
        '<a class="btn btn--primary" href="' + NL.href('p02', { sec: 'reservas' }) + '">' + t('p02.stickyReserve') + '</a></div>',
    },
    render() {
      const b = B();
      const ps = NL.ps('p02');
      const gloss = t('book.gloss');
      const hero =
        '<section class="hero-s01" aria-labelledby="h1"><div class="wrap">' +
        '<ol class="crumbs"><li><a href="' + NL.href('p08') + '">' + t('p02.crumbs') + '</a></li><li aria-current="page">' + b.title + '</li></ol>' +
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

      const begin =
        '<section class="sec sec--sand" aria-labelledby="h-begin"><div class="wrap">' +
        '<div class="sec-head"><span class="eyebrow">' + t('p03.sampleLabel') + '</span><h2 id="h-begin">' + t('p02.beginTitle') + '</h2><p class="lead">' + t('p02.beginLead') + '</p></div>' +
        U.spread(ps.feat, { caption: t('p02.spreadN', { n: ps.feat + 1 }) }) +
        '<div class="row" style="margin-top:18px"><a class="btn btn--primary" href="' + NL.href('p03', { d: ps.feat + 1 }) + '">' + t('p02.openReader') + ic('arrow-right') + '</a>' +
        '<a class="btn btn--secondary" href="' + NL.href('p03', { d: ps.feat + 1, st: 'zoom' }) + '">' + ic('zoom-in') + t('p02.enlarge') + '</a>' +
        '<a class="link-btn" href="' + NL.href('p03', { d: ps.feat + 1, st: 'text' }) + '">' + ic('text') + t('p03.text') + '</a></div>' +
        '<div class="thumbs" role="group" aria-label="' + t('p02.beginTitle') + '">' + NL.sample.map((s, i) =>
          '<button class="thumb" type="button" data-act="feat" data-i="' + i + '" aria-pressed="' + (i === ps.feat) + '">' +
          U.media(s.img.sm, '', { w: 1200, h: 609 }) + '<span>' + t('p02.spreadN', { n: i + 1 }) + ' · ' + t('p02.thumbPages', { a: s.pages[0], b: s.pages[1] }) + '</span></button>').join('') + '</div>' +
        '</div></section>';

      const reading =
        '<section class="sec" aria-labelledby="h-read"><div class="wrap">' +
        '<div class="sec-head"><h2 id="h-read">' + t('p02.readingTitle') + '</h2><p class="lead">' + t('p02.readingLead') + '</p></div>' +
        '<ul class="ideas">' + t('p02.reading').map((i) => '<li>' + ic(i.icon) + '<h3>' + i.h + '</h3><p>' + i.p + '</p></li>').join('') + '</ul>' +
        '</div></section>';

      const c = t('p02.cmp');
      const open = S.presale === 'open';
      const row = (label, free, paid) => '<tr><th scope="row">' + label + '</th><td>' + free + '</td>' + (paid === null ? '' : '<td class="is-paid">' + paid + '</td>') + '</tr>';
      const table =
        '<table class="compare"><caption class="sr-only">' + t('p02.chooseTitle') + '</caption><thead><tr><td></td>' +
        '<th scope="col"><span class="chip chip--free">' + ic('heart') + t('options.free.tag') + '</span><br>' + t('options.free.title') + '</th>' +
        '<th scope="col" class="is-paid"><span class="chip chip--interest">' + ic('euro') + t('options.paid.tag') + '</span><br>' + (open ? t('options.paid.title') : t('options.closed.title')) + '</th></tr></thead><tbody>' +
        (open
          ? row(c.what, c.freeWhat, c.paidWhat) + row(c.now, c.freeNow, c.paidNow) + row(c.confirms, c.freeConfirms, c.paidConfirms) + row(c.not, c.freeNot, c.paidNot)
          : '<tr><th scope="row">' + c.what + '</th><td>' + c.freeWhat + '</td><td class="is-paid" rowspan="4"><p>' + c.closedAll + '</p></td></tr>' +
            row(c.now, c.freeNow, null) + row(c.confirms, c.freeConfirms, null) + row(c.not, c.freeNot, null)) +
        '<tr><td></td><td><a class="btn btn--secondary btn--block" href="' + NL.href('p04') + '">' + t('common.reserveFree') + '</a></td>' +
        '<td class="is-paid">' + (open ? '<a class="btn btn--primary btn--block" href="' + NL.href('p05') + '">' + t('common.buyPresale') + '</a>' : '<a class="btn btn--primary btn--block" href="' + NL.href('p04') + '">' + t('common.notifyMe') + '</a>') + '</td></tr>' +
        '</tbody></table>';
      const choose =
        '<section class="sec sec--paper" id="reservas" aria-labelledby="h-choose"><div class="wrap">' +
        '<div class="sec-head"><span class="eyebrow">' + t('p02.chooseEyebrow') + '</span><h2 id="h-choose">' + t('p02.chooseTitle') + '</h2><p class="lead">' + t('p02.chooseLead') + '</p></div>' +
        table + '<div class="compare__mobile">' + U.options() + '</div>' +
        '<p style="margin-top:20px">' + t('p02.instLine') + ' <a href="' + NL.href('p11') + '">' + t('common.askInstitution') + '</a></p>' +
        '</div></section>';

      const cur = open ? 1 : 0;
      const progress = S.progress === 'authorized'
        ? '<div class="progress-card" style="margin-top:32px"><h3>' + t('p02.progressTitle') + '</h3>' +
          '<p>' + t('p02.progressLine', { v: U.tbd('€'), m: U.tbd('€') }) + '</p>' +
          '<div class="progress-bar" role="img" aria-label="' + t('common.tbd') + '"><span style="width:0"></span></div>' +
          '<p class="small muted">' + t('p02.progressUpdated', { d: U.tbd('') }) + ' · ' + t('p02.progressNote') + '</p></div>'
        : '';
      const run =
        '<section class="sec" aria-labelledby="h-run"><div class="wrap">' +
        '<div class="sec-head"><span class="eyebrow">' + t('p02.runEyebrow') + '</span><h2 id="h-run">' + t('p02.runTitle') + '</h2><p class="lead">' + t('p02.runLead') + '</p>' +
        '<p><span class="chip ' + (open ? 'chip--presale' : 'chip--interest') + '">' + (open ? t('p02.runStateOpen') : t('p02.runStateInterest')) + '</span></p></div>' +
        U.timeline(cur) + progress +
        '<div style="margin-top:28px">' + U.notice('info', '', t('p02.printNote')) + '</div>' +
        '</div></section>';

      const delivery =
        '<section class="sec sec--sand" aria-labelledby="h-del"><div class="wrap">' +
        '<div class="sec-head"><span class="eyebrow">' + t('p02.deliveryEyebrow') + '</span><h2 id="h-del">' + t('p02.deliveryTitle') + '</h2></div>' +
        '<div class="split" style="align-items:start">' +
        '<div class="panel stack"><h3>' + ic('truck') + ' ' + t('p02.deliveryH') + '</h3><p>' + t('p02.deliveryText') + '</p><p>' + U.tbd(t('p02.deliveryTbd')) + '</p>' +
        '<p>' + t('p02.printNote') + '</p><p><a class="link-btn" href="' + NL.href('p13') + '">' + t('p02.termsLink') + ic('arrow-right') + '</a></p></div>' +
        U.faq(['diff', 'days', 'christmas', 'cancel', 'sample']) +
        '</div></div></section>';

      const inst =
        '<section class="sec sec--blue" aria-labelledby="h-inst"><div class="wrap split">' +
        '<div class="stack"><span class="eyebrow">' + t('p02.instEyebrow') + '</span><h2 id="h-inst">' + t('p02.instTitle') + '</h2></div>' +
        '<div class="stack stack--lg"><p>' + t('p02.instText') + '</p><div class="row"><a class="btn btn--gold" href="' + NL.href('p11') + '">' + t('p02.instCta') + ic('arrow-right') + '</a></div></div>' +
        '</div></section>';

      const final =
        '<section class="sec sec--paper"><div class="wrap final">' +
        '<h2>' + t('p02.finalTitle') + '</h2><p class="lead measure">' + t('p02.finalText') + '</p>' +
        '<div class="row" style="justify-content:center"><a class="btn btn--secondary" href="' + NL.href('p04') + '">' + t('common.reserveFree') + '</a>' +
        (open ? '<a class="btn btn--primary" href="' + NL.href('p05') + '">' + t('common.buyPresale') + '</a>' : '<a class="btn btn--primary" href="' + NL.href('p04') + '">' + t('common.notifyMe') + '</a>') +
        '</div></div></section>';

      return hero + question + begin + reading + choose + run + delivery + inst + final;
    },
    after() {
      document.body.classList.add('has-sticky');
      const bar = document.getElementById('sticky');
      if (!bar || !('IntersectionObserver' in window)) return;
      const targets = [document.getElementById('reservas'), document.querySelector('.site-footer'), document.querySelector('.hero-s01')].filter(Boolean);
      const vis = new Map();
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => vis.set(e.target, e.isIntersecting));
        const hide = [...vis.values()].some(Boolean);
        bar.classList.toggle('is-hidden', hide);
      }, { threshold: 0.05 });
      targets.forEach((el) => io.observe(el));
      NL._observers.push(io);
    },
  };

  /* =================== P03 Leitor da amostra =================== */
  P.p03 = {
    init: () => ({ d: 0, mode: 'spread', text: false, zoom: false, zl: 1, end: false, half: 0 }),
    chrome: { header: 'reader', footer: 'compact' },
    apply(st, q) {
      const ps = NL.ps('p03');
      if (q.d) { ps.d = Math.max(0, Math.min(NL.sample.length - 1, parseInt(q.d, 10) - 1 || 0)); ps.end = false; }
      if (st === 'text') ps.text = true;
      if (st === 'page') ps.mode = 'page';
      if (st === 'zoom') { ps.zoom = true; ps.zl = 1.75; }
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
      let stage;
      if (ps.end) {
        stage =
          '<section class="reader-end" aria-labelledby="h-end"><div class="stack"><span class="eyebrow">' + t('p03.endEyebrow') + '</span><h1 id="h-end">' + t('p03.endTitle') + '</h1><p class="lead">' + t('p03.endText') + '</p></div>' +
          U.options(true) +
          '<div class="row"><button class="btn btn--secondary" type="button" data-act="reader-restart">' + ic('refresh') + t('p03.restart') + '</button><a class="link-btn" href="' + NL.href('p02') + '">' + t('common.backToBook') + '</a></div></section>';
      } else if (ps.text) {
        stage =
          '<section class="transcript" aria-labelledby="h-tr">' +
          '<div class="stack stack--sm">' + U.media(s.img.sm, t('p03.alt')[ps.d], { cls: 'spread__img', w: 1200, h: 609 }) + '<p class="transcript__note">' + t('p03.transcriptNote') + '</p></div>' +
          '<div class="transcript__pages"><h1 class="sr-only" id="h-tr">' + t('p03.shortTitle') + ' · ' + t('p03.countPages', { a: s.pages[0], b: s.pages[1] }) + '</h1>' +
          s.pages.map((p) => '<div class="transcript__page" lang="pt-BR"><h2>' + t('p03.pageH', { p }) + '</h2>' +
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
        '<button class="btn btn--secondary" type="button" data-act="reader-prev"' + (first ? ' disabled' : '') + '>' + ic('chevron-left') + '<span class="lbl">' + t('p03.prev') + '</span><span class="sr-only only-mobile">' + t('p03.prev') + '</span></button>' +
        '<p class="reader__count" id="reader-count" aria-live="polite">' + countMain + '<span>' + countSub + '</span></p>' +
        '<button class="btn btn--primary" type="button" data-act="reader-next"><span class="lbl">' + t('p03.next') + '</span><span class="sr-only only-mobile">' + t('p03.next') + '</span>' + ic('chevron-right') + '</button></div>' +
        '<div class="reader__tools">' +
        (ps.text ? '' : '<div class="seg seg--pagemode" role="group" aria-label="' + t('p03.modeLabel') + '"><button type="button" data-act="reader-mode" data-m="spread" aria-pressed="' + (ps.mode === 'spread') + '">' + ic('spread') + t('p03.modeSpread') + '</button><button type="button" data-act="reader-mode" data-m="page" aria-pressed="' + (ps.mode === 'page') + '">' + ic('page') + t('p03.modePage') + '</button></div>') +
        '<button class="btn btn--secondary btn--sm" type="button" data-act="reader-text" aria-pressed="' + ps.text + '">' + ic(ps.text ? 'spread' : 'text') + (ps.text ? t('p03.image') : t('p03.text')) + '</button>' +
        '<button class="btn btn--secondary btn--sm" type="button" data-act="reader-zoom" id="zoom-btn">' + ic('zoom-in') + t('p03.zoom') + '</button></div>' +
        '<p class="small muted center only-desktop" style="font-family:var(--f-ui)">' + t('p03.keyHint') + '</p>';
      const zoom = ps.zoom
        ? '<div class="zoom" role="dialog" aria-modal="true" aria-labelledby="zoom-t" data-trap><div class="zoom__bar"><span id="zoom-t">' + t('p03.zoomTitle', { a: s.pages[0], b: s.pages[1] }) + '</span>' +
          '<div class="zoom__tools"><button class="icon-btn" type="button" data-act="zoom-out" aria-label="' + t('p03.zoomOut') + '"' + (ps.zl <= 1 ? ' disabled' : '') + '>' + ic('zoom-out') + '</button>' +
          '<button class="icon-btn" type="button" data-act="zoom-in" aria-label="' + t('p03.zoomIn') + '"' + (ps.zl >= 2.5 ? ' disabled' : '') + '>' + ic('zoom-in') + '</button>' +
          '<button class="icon-btn" type="button" data-act="zoom-close">' + ic('x') + t('p03.zoomClose') + '</button></div></div>' +
          '<div class="zoom__view" tabindex="0" role="region" aria-label="' + t('p03.zoomTitle', { a: s.pages[0], b: s.pages[1] }) + '"><img src="' + s.img.lg + '" alt="' + esc(t('p03.alt')[ps.d]) + '" style="width:calc(' + ps.zl + ' * 100% - 32px)"></div></div>'
        : '';
      return '<div class="reader"><div class="wrap reader__stage">' + stage + controls + '</div></div>' + zoom;
    },
    after() {
      const ps = NL.ps('p03');
      const win = document.getElementById('pagewin');
      if (win) {
        const target = ps.half ? win.scrollWidth - win.clientWidth : 0;
        win.scrollLeft = target;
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
      if (ps.zoom) {
        const v = document.querySelector('.zoom__view');
        if (v) v.focus();
      }
    },
  };

  /* =================== P04 Reserva gratuita =================== */
  const blank4 = () => ({ form: { name: '', email: '', qty: 1, country: 'PT', news: false }, errors: {}, status: 'idle' });
  const filled4 = () => ({ name: 'Maria Exemplo', email: 'familia@example.com', qty: 2, country: 'PT', news: false });
  P.p04 = {
    init: blank4,
    chrome: { footer: 'compact' },
    apply(st) {
      const ps = NL.resetPage('p04');
      if (st === 'empty' || !st) return;
      ps.form = filled4();
      if (st === 'email') { ps.form.email = 'familia@example'; ps.errors = { email: t('p04.errEmail') }; }
      if (st === 'qty') { ps.form.qty = 0; ps.errors = { qty: t('p04.errQty') }; }
      if (st === 'errors') { ps.form.email = ''; ps.form.qty = 0; ps.errors = { email: t('p04.errEmailEmpty'), qty: t('p04.errQty') }; }
      if (st === 'submitting') ps.status = 'submitting';
      if (st === 'duplicate') ps.status = 'duplicate';
      if (st === 'network') ps.status = 'network';
    },
    validate(f) {
      const e = {};
      if (!String(f.email).trim()) e.email = t('p04.errEmailEmpty');
      else if (!NL.isEmail(f.email)) e.email = t('p04.errEmail');
      const q = Number(f.qty);
      if (!Number.isInteger(q) || q < 1) e.qty = t('p04.errQty');
      return e;
    },
    render() {
      const ps = NL.ps('p04');
      const f = ps.form;
      const busy = ps.status === 'submitting';
      const notices =
        (ps.status === 'network' ? U.notice('error', '', t('p04.netError'), '<button class="link-btn" type="submit" form="f4">' + ic('refresh') + t('common.tryAgain') + '</button><a class="link-btn" href="' + NL.href('p12') + '">' + t('common.needHelp') + '</a>', true) : '') +
        (ps.status === 'duplicate' ? U.notice('warn', t('p04.duplicateTitle'), t('p04.duplicate'), '<a class="link-btn" href="' + NL.href('p06') + '">' + t('p04.seeConfirmation') + '</a><a class="link-btn" href="' + NL.href('p12') + '">' + t('p04.talkToUs') + '</a>', true) : '') +
        U.errorSummary(ps.errors, { email: 'f4-email', qty: 'f4-qty' });
      const notPT = f.country !== 'PT';
      const form =
        '<form class="form panel" id="f4" data-submit="p04" novalidate aria-labelledby="h1">' +
        U.field({ id: 'f4-name', model: 'p04.form.name', label: t('p04.name'), opt: true, hint: t('p04.nameHint'), value: f.name, autocomplete: 'name' }) +
        U.field({ id: 'f4-email', model: 'p04.form.email', label: t('common.email'), req: true, hint: t('p04.emailHint'), value: f.email, type: 'email', autocomplete: 'email', inputmode: 'email', placeholder: t('common.exampleEmail'), err: ps.errors.email }) +
        '<div class="field"><span class="field__label" id="f4-ed-l">' + t('common.edition') + '</span><p class="field__hint">' + t('p04.editionHint') + '</p><div class="field__fixed" aria-labelledby="f4-ed-l">' + ic('book') + t('common.editionPt') + '</div></div>' +
        U.stepper({ id: 'f4-qty', model: 'p04.form.qty', label: t('p04.qty'), hint: t('p04.qtyHint'), value: f.qty, err: ps.errors.qty, dec: t('p04.qtyDec'), inc: t('p04.qtyInc'),
          after: Number(f.qty) > 20 ? '<p class="field__hint">' + t('p04.qtyMany', { href: NL.href('p11') }) + '</p>' : '' }) +
        U.field({ id: 'f4-country', model: 'p04.form.country', label: t('common.country'), req: true, type: 'select', value: f.country, options: t('p04.countries'), autocomplete: 'country',
          after: notPT ? U.notice('info', '', t('p04.countryOther')) : '' }) +
        U.check({ id: 'f4-news', model: 'p04.form.news', label: t('common.newsletterLabel'), hint: t('common.newsletterHint'), opt: true, value: f.news }) +
        '<div class="form-foot"><p class="honest">' + ic('info') + '<span>' + t('p04.honest') + '</span></p>' +
        U.submitBtn(t('p04.submit'), t('p04.submitting'), busy, 'btn--block') +
        '<p class="small muted">' + t('common.privacyNote', { href: NL.href('p14') }) + '</p></div></form>';
      const aside =
        '<aside class="flow__aside" aria-label="' + t('p05.sumH') + '"><div class="summary">' + U.summaryBook() +
        '<div class="zero"><span>' + t('p04.zero') + '</span><strong>' + NL.money(0) + '</strong></div>' +
        '<div class="summary--full stack stack--sm"><h3 style="font-size:1.05rem">' + t('p04.whatTitle') + '</h3><ul class="opt__list">' +
        t('p04.what').map((w, i) => '<li>' + ic(i === 0 ? 'check' : 'info') + '<span>' + w + '</span></li>').join('') + '</ul></div></div></aside>';
      return (
        '<section class="sec sec--tight"><div class="wrap">' +
        '<a class="back" href="' + NL.href('p02') + '">' + ic('arrow-left') + t('p04.back') + '</a>' +
        '<div class="flow__head"><span class="eyebrow">' + t('p04.eyebrow') + '</span><h1 id="h1">' + t('p04.title') + '</h1><p class="lead">' + t('p04.lead') + '</p></div>' +
        '<div class="flow"><div class="stack stack--lg">' + notices + form +
        (S.presale === 'open' ? '<p>' + t('p04.preferPaid') + ' <a href="' + NL.href('p05') + '">' + t('p04.preferPaidLink') + '</a></p>' : '') +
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
        if (S.registered.includes(email)) { ps.status = 'duplicate'; NL.render({ keepScroll: true, focusSel: '.notice' }); return; }
        S.registered.push(email);
        S.lastReservation = Object.assign({}, ps.form, { qty: Number(ps.form.qty), ref: 'R-DEMO-000' + S.registered.length });
        ps.status = 'idle';
        NL.go('p06', { st: 'confirmed' });
      });
    },
  };

  /* =================== P05 Reserva paga =================== */
  const blank5 = () => ({ form: { qty: 1, email: '', accept: false, news: false }, errors: {}, status: 'idle' });
  P.p05 = {
    init: blank5,
    chrome: { footer: 'compact' },
    apply(st) {
      const ps = NL.ps('p05');
      if (st === 'closed') { S.presale = 'closed'; return; }
      if (st === 'open') { S.presale = 'open'; return; }
      Object.assign(ps, blank5());
      if (!st) return;
      ps.form = { qty: 2, email: 'familia@example.com', accept: true, news: false };
      if (st === 'qty') { ps.form.qty = 0; ps.errors = { qty: t('p05.errQty') }; }
      if (st === 'terms') { ps.form.accept = false; ps.errors = { accept: t('p05.errAccept') }; }
      if (st === 'creating') ps.status = 'creating';
      if (st === 'network') ps.status = 'network';
      if (st === 'cancelled') ps.status = 'cancelled';
    },
    validate(f) {
      const e = {};
      const q = Number(f.qty);
      if (!Number.isInteger(q) || q < 1) e.qty = t('p05.errQty');
      if (!String(f.email).trim()) e.email = t('p05.errEmailEmpty');
      else if (!NL.isEmail(f.email)) e.email = t('p05.errEmail');
      if (!f.accept) e.accept = t('p05.errAccept');
      return e;
    },
    render() {
      if (S.presale !== 'open') return P.p05.renderClosed();
      const ps = NL.ps('p05');
      const f = ps.form;
      const b = B();
      const q = Number(f.qty);
      const qOk = Number.isInteger(q) && q >= 1;
      const busy = ps.status === 'creating';
      const cond = t('p05.cond');
      const notices =
        (ps.status === 'cancelled' ? U.notice('warn', t('p07.states.cancelled.title'), t('p05.cancelReturn'), '<a class="link-btn" href="' + NL.href('p04') + '">' + t('common.reserveFree') + '</a>', true) : '') +
        (ps.status === 'network' ? U.notice('error', '', t('p05.netError'), '<button class="link-btn" type="submit" form="f5">' + ic('refresh') + t('common.tryAgain') + '</button><a class="link-btn" href="' + NL.href('p12') + '">' + t('common.needHelp') + '</a>', true) : '') +
        U.errorSummary(ps.errors, { qty: 'f5-qty', email: 'f5-email', accept: 'f5-accept' });
      const main =
        '<div class="stack stack--lg">' + notices +
        '<div class="panel stack"><h2>' + t('p05.bookH') + '</h2>' +
        U.summaryBook(t('p05.format') + ' · ' + t('p05.unit', { p: NL.money(b.unitPrice) }) + ' ' + U.tbd(t('p05.unitTbd'))) +
        U.stepper({ id: 'f5-qty', model: 'p05.form.qty', label: t('p05.qty'), hint: t('p05.qtyHint'), value: f.qty, err: ps.errors.qty, dec: t('p04.qtyDec'), inc: t('p04.qtyInc') }) +
        '<p class="small">' + t('p02.instLine') + ' <a href="' + NL.href('p11') + '">' + t('common.askInstitution') + '</a></p></div>' +
        '<div class="panel stack">' + U.field({ id: 'f5-email', model: 'p05.form.email', label: t('p05.emailLabel'), req: true, hint: t('p05.emailHint'), value: f.email, type: 'email', autocomplete: 'email', inputmode: 'email', placeholder: t('common.exampleEmail'), err: ps.errors.email }) + '</div>' +
        '<div class="panel stack"><h2>' + ic('truck') + ' ' + t('p05.deliveryH') + '</h2><p>' + t('p05.delivery') + '</p><p>' + U.tbd(t('p05.deliveryTbd')) + '</p></div>' +
        '<div class="panel stack"><h2>' + t('p05.condH') + '</h2><dl class="dl">' +
        '<div style="display:block"><dt>' + cond.prod + '</dt><dd style="text-align:left;font-weight:500">' + cond.prodText + ' ' + U.tbd(cond.prodTbd) + '</dd></div>' +
        '<div style="display:block"><dt>' + cond.campaign + '</dt><dd style="text-align:left">' + U.tbd(cond.campaignTbd) + '</dd></div>' +
        '<div style="display:block"><dt>' + cond.refund + '</dt><dd style="text-align:left">' + U.tbd(cond.refundTbd) + ' <a href="' + NL.href('p13', { sec: 'cancelamento' }) + '">' + cond.readTerms + '</a></dd></div>' +
        '<div style="display:block"><dt>' + cond.seller + '</dt><dd style="text-align:left">' + U.tbd(cond.sellerTbd) + '</dd></div></dl>' +
        U.check({ id: 'f5-accept', model: 'p05.form.accept', label: t('p05.accept', { href: NL.href('p13') }), value: f.accept, err: ps.errors.accept }) +
        U.check({ id: 'f5-news', model: 'p05.form.news', label: t('common.newsletterLabel'), hint: t('common.newsletterHint'), opt: true, value: f.news }) +
        '</div>' +
        '<p>' + t('p05.preferFree') + ' <a href="' + NL.href('p04') + '">' + t('p05.preferFreeLink') + '</a></p></div>';
      const aside =
        '<aside class="flow__aside" aria-labelledby="sum-h"><div class="summary"><h2 id="sum-h" style="font-size:1.3rem">' + t('p05.sumH') + '</h2>' +
        '<dl class="dl" id="sum5"><div><dt>' + t('p05.sumUnit') + '</dt><dd>' + NL.money(b.unitPrice) + '</dd></div>' +
        '<div><dt>' + t('p05.sumQty') + '</dt><dd data-sum="qty">' + (qOk ? q : '—') + '</dd></div>' +
        '<div><dt>' + t('p05.sumSubtotal') + '</dt><dd data-sum="sub">' + (qOk ? NL.money(q * b.unitPrice) : '—') + '</dd></div>' +
        '<div><dt>' + t('p05.sumShipping') + '</dt><dd>' + t('p05.sumShippingVal') + '</dd></div>' +
        '<div class="dl__total"><dt>' + t('p05.sumTotal') + '</dt><dd>' + t('p05.sumTotalVal') + '</dd></div></dl>' +
        U.submitBtn(t('p05.submit') + ic('arrow-right'), t('p05.submitting'), busy, 'btn--block') +
        '<p class="small muted" style="display:flex;gap:8px">' + ic('lock') + '<span>' + t('p05.secure') + '</span></p></div>' +
        '<p class="small">' + t('common.needHelp') + ' <a href="' + NL.href('p12') + '">' + t('common.help') + '</a></p></aside>';
      return (
        '<section class="sec sec--tight"><div class="wrap">' +
        '<a class="back" href="' + NL.href('p02') + '">' + ic('arrow-left') + t('p05.back') + '</a>' +
        '<div class="flow__head"><ol class="steps" aria-label="' + t('p05.stepsLabel') + '">' + t('p05.steps').map((s, i) => '<li' + (i === 0 ? ' aria-current="step"' : '') + '><span class="steps__n">' + (i + 1) + '</span>' + s + '</li>').join('') + '</ol>' +
        '<span class="eyebrow">' + t('p05.eyebrow') + '</span><h1 id="h1">' + t('p05.title') + '</h1><p class="lead">' + t('p05.lead') + '</p></div>' +
        '<form id="f5" data-submit="p05" novalidate aria-labelledby="h1"><div class="flow flow--end">' + main + aside + '</div></form>' +
        '</div></section>'
      );
    },
    renderClosed() {
      return (
        '<section class="sec"><div class="wrap wrap--mid">' +
        '<a class="back" href="' + NL.href('p02') + '">' + ic('arrow-left') + t('p05.back') + '</a>' +
        '<div class="split" style="margin-top:16px"><div class="stack stack--lg">' +
        '<div class="stack"><span class="eyebrow">' + t('p05.closedEyebrow') + '</span><span class="chip chip--prep" style="align-self:flex-start">' + ic('clock') + t('options.closed.status') + '</span>' +
        '<h1 id="h1">' + t('p05.closedTitle') + '</h1><p class="lead">' + t('p05.closedText') + '</p></div>' +
        U.notice('info', '', t('p05.closedNote')) +
        '<div class="row"><a class="btn btn--primary" href="' + NL.href('p04') + '">' + t('common.notifyMe') + ic('arrow-right') + '</a><a class="btn btn--secondary" href="' + NL.href('p03') + '">' + ic('book') + t('common.readSample') + '</a></div>' +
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
        S.lastOrder = { qty: Number(ps.form.qty), email: ps.form.email, ref: 'P-DEMO-0001' };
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
      const sim = (r, label) => '<button class="pbtn" type="button" data-act="sim-pay" data-r="' + r + '">' + label + '</button>';
      return (
        '<section class="sec sec--tight"><div class="wrap wrap--mid stack stack--lg">' +
        '<div class="row" style="justify-content:space-between"><img src="' + NL.assets.logo + '" alt="NerLev" width="1584" height="413" style="height:30px;width:auto">' +
        '<ol class="steps" aria-label="' + t('p05.stepsLabel') + '">' + t('p05.steps').map((s, i) => '<li class="' + (i === 0 ? 'is-done' : '') + '"' + (i === 1 ? ' aria-current="step"' : '') + '><span class="steps__n">' + (i === 0 ? '✓' : i + 1) + '</span>' + s + '</li>').join('') + '</ol></div>' +
        U.notice('info', '', t('checkout.leaving')) +
        '<div class="hosted" aria-labelledby="h1"><span class="hosted__label">' + t('checkout.label') + '</span>' +
        '<h1 id="h1">' + t('checkout.title') + '</h1><p>' + t('checkout.what') + '</p><ul>' + t('checkout.list').map((l) => '<li>' + l + '</li>').join('') + '</ul>' +
        '<p>' + t('checkout.note') + '</p>' +
        '<div class="hosted__sim"><span style="width:100%;font-weight:700">' + t('checkout.sim') + '</span>' +
        sim('paid', t('checkout.simPaid')) + sim('pending', t('checkout.simPending')) + sim('cancel', t('checkout.simCancel')) + sim('fail', t('checkout.simFail')) + sim('unknown', t('checkout.simUnknown')) +
        '</div></div></div></section>'
      );
    },
  };

  /* =================== P06 Confirmação gratuita =================== */
  P.p06 = {
    init: () => ({ state: 'confirmed' }),
    chrome: { footer: 'compact' },
    apply(st) { if (st) NL.ps('p06').state = st; },
    render() {
      const ps = NL.ps('p06');
      const r = S.lastReservation || demoReservation();
      if (ps.state === 'invalid') {
        return '<section class="sec"><div class="wrap wrap--narrow status status--neutral"><span class="status__icon">' + ic('help') + '</span>' +
          '<h1 id="h1">' + t('p06.invalidTitle') + '</h1><p class="lead">' + t('p06.invalidText') + '</p>' +
          '<div class="row"><a class="btn btn--primary" href="' + NL.href('p12') + '">' + t('p06.invalidHelp') + '</a><a class="btn btn--secondary" href="' + NL.href('p02') + '">' + t('common.backToBook') + '</a></div></div></section>';
      }
      const email = NL.maskEmail(r.email);
      const emailLine = ps.state === 'processing' ? U.notice('info', '', t('p06.emailProcessing', { e: email }), '', true)
        : ps.state === 'emailfail' ? U.notice('warn', t('p06.emailFailedTitle'), t('p06.emailFailed', { r: r.ref }), '<a class="link-btn" href="' + NL.href('p12') + '">' + t('common.help') + '</a>', true)
        : U.notice('success', '', t('p06.emailSent', { e: email }), '', true);
      const country = (t('p04.countries').find((c) => c[0] === r.country) || ['', r.country])[1];
      return (
        '<section class="sec sec--tight"><div class="wrap wrap--mid">' +
        '<div class="split" style="align-items:start">' +
        '<div class="status status--ok"><span class="status__icon">' + ic('check') + '</span><span class="status__label">' + t('p06.label') + '</span>' +
        '<h1 id="h1">' + t('p06.title') + '</h1><p class="lead">' + t('p06.lead') + '</p>' + emailLine +
        (r.news ? '<p class="small muted">' + t('p06.newsletterYes') + '</p>' : '') + '</div>' +
        '<div class="summary"><h2 style="font-size:1.3rem">' + t('p06.sumH') + '</h2>' + U.summaryBook() +
        '<dl class="dl"><div><dt>' + t('common.edition') + '</dt><dd>' + t('common.editionPt') + '</dd></div>' +
        '<div><dt>' + t('common.quantity') + '</dt><dd>' + U.plural('common.copies', r.qty) + '</dd></div>' +
        '<div><dt>' + t('common.country') + '</dt><dd>' + esc(country) + '</dd></div>' +
        '<div><dt>' + t('common.email') + '</dt><dd>' + email + '</dd></div>' +
        '<div><dt>' + t('common.refLabel') + '</dt><dd><span class="ref">' + r.ref + '</span></dd></div></dl>' +
        '<p class="honest">' + ic('info') + '<span>' + t('p06.noPay') + '</span></p></div></div>' +
        '<div class="split" style="align-items:start;margin-top:48px">' +
        '<div class="stack"><h2 style="font-size:1.5rem">' + t('p06.nextH') + '</h2><ol class="stack" style="padding-left:20px">' + t('p06.next').map((n) => '<li>' + n + '</li>').join('') + '</ol>' +
        '<div class="row"><a class="btn btn--primary" href="' + NL.href('p02') + '">' + t('common.backToBook') + '</a><a class="btn btn--secondary" href="' + NL.href('p03') + '">' + ic('book') + t('common.readSample') + '</a>' +
        (S.presale === 'open' ? '<a class="link-btn" href="' + NL.href('p05') + '">' + t('p06.knowPaid') + '</a>' : '') + '</div></div>' +
        '<div class="panel stack"><h2>' + t('p06.shareH') + '</h2><p>' + t('p06.shareText') + '</p><div><button class="btn btn--secondary" type="button" data-act="share-book">' + ic('copy') + t('p06.shareBtn') + '</button></div></div>' +
        '</div></div></section>'
      );
    },
  };

  /* =================== P07 Resultado do pagamento =================== */
  P.p07 = {
    init: () => ({ state: 'confirming', busy: false }),
    chrome: { footer: 'compact' },
    apply(st) { if (st) NL.ps('p07').state = st; },
    render() {
      const ps = NL.ps('p07');
      const o = S.lastOrder || demoOrder();
      const key = ps.state;
      const st = t('p07.states.' + key);
      const look = { confirming: ['wait', 'hourglass'], confirmed: ['ok', 'check'], pending: ['pending', 'clock'], cancelled: ['neutral', 'x-circle'], failed: ['error', 'alert'], unknown: ['neutral', 'help'] }[key];
      const refreshBtn = '<button class="btn btn--primary" type="button" data-act="pay-refresh"' + (ps.busy ? ' aria-disabled="true"' : '') + '>' + (ps.busy ? '<span class="spinner" aria-hidden="true"></span>' + t('p07.refreshing') : ic('refresh') + t('p07.refresh')) + '</button>';
      const actions = {
        confirming: refreshBtn + '<a class="btn btn--secondary" href="' + NL.href('p12') + '">' + t('common.help') + '</a>',
        confirmed: '<a class="btn btn--primary" href="' + NL.href('p02') + '">' + t('common.backToBook') + '</a><a class="btn btn--secondary" href="' + NL.href('p12') + '">' + t('common.help') + '</a>',
        pending: refreshBtn + '<a class="btn btn--secondary" href="' + NL.href('p12') + '">' + t('common.help') + '</a>',
        cancelled: '<a class="btn btn--primary" href="' + NL.href('p05') + '">' + t('p07.backPresale') + '</a><a class="btn btn--secondary" href="' + NL.href('p04') + '">' + t('common.reserveFree') + '</a>',
        failed: '<a class="btn btn--primary" href="' + NL.href('p05') + '">' + t('p07.retry') + '</a><a class="btn btn--secondary" href="' + NL.href('p12') + '">' + t('common.help') + '</a>',
        unknown: '<a class="btn btn--primary" href="' + NL.href('p12', { st: 'ref' }) + '">' + t('p07.askRef') + '</a><a class="btn btn--secondary" href="' + NL.href('p02') + '">' + t('common.backToBook') + '</a>',
      }[key];
      const statusBlock =
        '<div class="status status--' + look[0] + '" role="status"><span class="status__icon">' + ic(look[1]) + '</span><span class="status__label">' + st.label + '</span>' +
        '<h1 id="h1">' + st.title + '</h1><p class="lead">' + st.text + '</p>' +
        (key === 'pending' ? '<p>' + U.tbd(t('p07.pendingTbd')) + '</p>' : '') +
        '<p><span class="ref">' + (key === 'confirmed' ? t('p07.orderRef') : t('p07.ref')) + ': ' + o.ref + '</span></p>' +
        '<div class="row">' + actions + '</div></div>';
      const today = new Intl.DateTimeFormat(NL.loc().meta.intl, { dateStyle: 'long' }).format(new Date());
      const confirmed = key === 'confirmed'
        ? '<div class="summary"><h2 style="font-size:1.3rem">' + t('p07.sumH') + '</h2>' + U.summaryBook() +
          '<dl class="dl"><div><dt>' + t('p07.edition') + '</dt><dd>' + t('common.editionPt') + '</dd></div>' +
          '<div><dt>' + t('common.quantity') + '</dt><dd>' + U.plural('common.copies', o.qty) + '</dd></div>' +
          '<div><dt>' + t('p07.books') + '</dt><dd>' + NL.money(o.qty * B().unitPrice) + '</dd></div>' +
          '<div><dt>' + t('p07.shipping') + '</dt><dd>' + U.tbd(t('p07.valueTbd')) + '</dd></div>' +
          '<div class="dl__total"><dt>' + t('p07.total') + '</dt><dd>' + U.tbd(t('p07.valueTbd')) + '</dd></div>' +
          '<div><dt>' + t('p07.date') + '</dt><dd>' + today + '</dd></div>' +
          '<div><dt>' + t('p07.method') + '</dt><dd>' + U.tbd(t('p07.methodTbd')) + '</dd></div></dl></div>'
        : '';
      const stages = key === 'confirmed'
        ? '<div class="stack" style="margin-top:48px"><h2 style="font-size:1.5rem">' + t('p07.followH') + '</h2><p>' + t('p07.paidNotSent') + '</p>' + U.timeline(1) + '<p class="small muted">' + t('p07.follow') + '</p></div>'
        : '';
      return (
        '<section class="sec sec--tight"><div class="wrap wrap--mid">' +
        '<ol class="steps" aria-label="' + t('p05.stepsLabel') + '" style="margin-bottom:28px">' + t('p05.steps').map((s, i) => '<li class="' + (i < 2 && key === 'confirmed' ? 'is-done' : i === 0 ? 'is-done' : '') + '"' + (i === 2 && key === 'confirmed' ? ' aria-current="step"' : i === 1 && key !== 'confirmed' ? ' aria-current="step"' : '') + '><span class="steps__n">' + (i < 2 && key === 'confirmed' || i === 0 ? '✓' : i + 1) + '</span>' + s + '</li>').join('') + '</ol>' +
        (confirmed ? '<div class="split" style="align-items:start">' + statusBlock + confirmed + '</div>' : '<div style="max-width:680px">' + statusBlock + '</div>') +
        stages +
        '<p class="small" style="margin-top:36px">' + t('p07.contact', { r: o.ref, href: NL.href('p12', { st: 'ref' }) }) + '</p>' +
        '</div></section>'
      );
    },
  };
})();

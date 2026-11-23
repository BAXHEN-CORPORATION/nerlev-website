/* Segundo lote e continuidade: P08–P17. */
(function () {
  'use strict';
  const NL = window.NL;
  const S = NL.S;
  const t = NL.t;
  const ic = NL.icon;
  const esc = NL.esc;
  const U = NL.ui;
  const P = NL.pages;

  /* =================== P08 Catálogo =================== */
  P.p08 = {
    init: () => ({ email: '', status: 'idle', err: '' }),
    apply(st) { const ps = NL.resetPage('p08'); if (st === 'newsok') { ps.email = 'familia@example.com'; ps.status = 'ok'; } },
    render() {
      const ps = NL.ps('p08');
      const news = ps.status === 'ok'
        ? U.notice('success', '', t('p08.newsOk'), '', true)
        : '<form class="stack" data-submit="p08" novalidate>' +
          U.field({ id: 'f8-email', model: 'p08.email', label: t('common.email'), req: true, type: 'email', autocomplete: 'email', inputmode: 'email', placeholder: t('common.exampleEmail'), value: ps.email, err: ps.err }) +
          '<p class="small muted">' + t('p08.newsConsent') + '</p>' + U.submitBtn(t('p08.newsBtn'), t('common.sending'), ps.status === 'sending') + '</form>';
      return (
        '<section class="sec sec--tight"><div class="wrap">' +
        '<div class="sec-head"><span class="eyebrow">' + t('p08.eyebrow') + '</span><h1 id="h1">' + t('p08.title') + '</h1><p class="lead">' + t('p08.lead') + '</p></div>' +
        '<h2 class="sr-only">' + t('p08.featured') + '</h2>' + U.bookCard('s01', true) +
        '</div></section>' +
        '<section class="sec sec--sand" aria-labelledby="h-list"><div class="wrap">' +
        '<div class="sec-head"><h2 id="h-list">' + t('p08.listTitle') + '</h2><p>' + t('p08.channelsNote') + '</p>' + U.countryBar('cb-p08') + '</div>' +
        '<div class="cards2">' + U.bookCard('s01') + U.bookCard('b01') + '</div></div></section>' +
        '<section class="sec" aria-labelledby="h-news"><div class="wrap split" style="align-items:start">' +
        '<div class="stack"><h2 id="h-news">' + t('p08.newsTitle') + '</h2><p class="lead">' + t('p08.newsText') + '</p></div>' +
        '<div class="panel">' + news + '</div></div></section>' +
        '<section class="sec sec--blue" aria-labelledby="h-inst"><div class="wrap split">' +
        '<div class="stack"><span class="eyebrow">' + t('nav.churches') + '</span><h2 id="h-inst">' + t('p08.instTitle') + '</h2></div>' +
        '<div class="stack stack--lg"><p>' + t('p08.instText') + '</p><div class="row"><a class="btn btn--gold" href="' + NL.href('p11') + '">' + t('p08.instCta') + ic('arrow-right') + '</a></div></div></div></section>'
      );
    },
    submit() {
      const ps = NL.ps('p08');
      ps.err = NL.isEmail(ps.email) ? '' : t('p04.errEmail');
      if (ps.err) return NL.render({ focusError: true });
      ps.status = 'sending';
      NL.render({ keepScroll: true });
      NL.later(900, () => { ps.status = 'ok'; NL.render({ keepScroll: true, focusSel: '.notice' }); });
    },
  };

  /* =================== P09 Detalhe de outro livro (B01) =================== */
  P.p09 = {
    init: () => ({ channel: 'amazon', ptEmail: '', ptStatus: 'idle', ptErr: '' }),
    apply(st) {
      const ps = NL.resetPage('p09');
      ps.channel = st === 'nochannel' ? 'none' : 'amazon';
      if (st === 'ptnotify') { S.country = 'PT'; ps.ptEmail = 'familia@example.com'; ps.ptStatus = 'ok'; }
    },
    render() {
      const ps = NL.ps('p09');
      const b = NL.books.b01;
      const sh = t('p09.sheet');
      const m = NL.market();
      const amz = ps.channel === 'amazon' ? NL.amazonFor('b01') : null;
      let cta;
      let chip;
      if (ps.channel === 'none') {
        chip = '<span class="chip chip--prep">' + t('market.statusNoSale') + '</span>';
        cta = U.notice('info', '', t('p09.noChannel'), '<a class="link-btn" href="' + NL.href('p12') + '">' + t('common.help') + '</a>');
      } else if (m === 'pt') {
        chip = '<span class="chip chip--prep">' + t('market.statusPtNone') + '</span>';
        cta = '<div class="panel stack"><h2 style="font-size:1.2rem">' + t('p09.ptH') + '</h2><p>' + t('p09.ptText') + '</p>' +
          (ps.ptStatus === 'ok' ? U.notice('success', '', t('p09.ptOk'), '', true) :
            '<form class="stack" data-submit="p09" novalidate>' + U.field({ id: 'f9-email', model: 'p09.ptEmail', label: t('common.email'), req: true, type: 'email', autocomplete: 'email', inputmode: 'email', value: ps.ptEmail, err: ps.ptErr }) +
            '<p class="small muted">' + t('p09.ptConsent') + '</p><div>' + U.submitBtn(t('p09.ptBtn'), t('common.sending'), ps.ptStatus === 'sending') + '</div></form>') + '</div>';
      } else if (m === 'intl') {
        chip = amz ? '<span class="chip chip--amazon">' + ic('external') + t('market.statusIntlAmazon') + '</span>' : '<span class="chip chip--prep">' + t('market.statusNoSale') + '</span>';
        cta = amz
          ? '<div class="stack stack--sm"><div><a class="btn btn--primary ext" href="' + amz.url + '" target="_blank" rel="noopener">' + t('market.amazonBtn') + '<span class="sr-only"> ' + t('common.newWindow') + '</span></a></div><p class="small muted">' + t('market.amazonExit') + '</p></div>'
          : U.notice('info', t('market.noDestTitle', { c: esc(NL.countryName(S.country)) }), t('market.noDestText'), '<a class="link-btn" href="' + NL.href('p12') + '">' + t('common.help') + '</a>');
      } else {
        chip = '';
        cta = U.countryBar('cb-p09');
      }
      return (
        '<section class="sec sec--tight"><div class="wrap">' +
        '<ol class="crumbs crumbs--light"><li><a href="' + NL.href('p08') + '">' + t('p09.crumbs') + '</a></li><li aria-current="page" lang="pt-PT">' + b.title + '</li></ol>' +
        '<div class="split" style="align-items:start;margin-top:12px">' +
        '<div style="max-width:440px">' + U.media(b.cover.lg, t('book.b01CoverAlt'), { cls: 'book-flat', w: 1200, h: 1218, eager: true }) + '</div>' +
        '<div class="stack stack--lg"><div class="stack stack--sm"><span class="bcard__meta">' + t('p09.collection') + '</span>' +
        '<h1 id="h1" lang="pt-PT">' + b.title + '</h1><p class="hero-s01__sub" style="color:var(--muted)" lang="pt-PT">' + b.subtitle + '</p>' +
        '<p class="bcard__meta">' + t('book.by', { author: b.author }) + '</p>' + U.editionGloss('b01') + '</div>' +
        (chip ? '<div class="row">' + chip + '</div>' : '') + (m !== 'unset' && ps.channel !== 'none' ? U.countryBar('cb-p09') : '') +
        cta +
        '<div class="stack stack--sm"><h2 style="font-size:1.35rem">' + t('p09.synopsisH') + '</h2>' + U.tbdBlock(t('common.tbd'), t('p09.synopsisTbd'), 4) + '</div>' +
        '<div class="stack stack--sm"><h2 style="font-size:1.35rem">' + t('p09.sheetH') + '</h2><dl class="dl">' +
        '<div><dt>' + sh.edition + '</dt><dd>' + sh.editionVal + '</dd></div>' +
        '<div><dt>' + sh.format + '</dt><dd>' + U.tbd('') + '</dd></div>' +
        '<div><dt>' + sh.pages + '</dt><dd>' + U.tbd('') + '</dd></div>' +
        '<div><dt>' + sh.age + '</dt><dd>' + U.tbd('') + '</dd></div>' +
        '<div><dt>' + sh.channel + '</dt><dd>' + (amz ? sh.channelVal : '—') + '</dd></div></dl></div>' +
        '<div class="stack stack--sm"><h2 style="font-size:1.35rem">' + t('p09.sampleH') + '</h2><p class="muted">' + t('p09.sampleNone') + '</p></div>' +
        '</div></div></div></section>' +
        '<section class="sec sec--sand"><div class="wrap split" style="align-items:start">' +
        '<div class="pillar"><h2 style="font-size:1.4rem">' + t('p09.collH') + '</h2><p>' + t('p09.collText') + '</p></div>' +
        '<div class="pillar"><h2 style="font-size:1.4rem">' + t('p09.readH') + '</h2><p>' + t('p09.readText') + '</p></div></div></section>' +
        '<section class="sec" aria-labelledby="h-others"><div class="wrap"><h2 id="h-others" style="margin-bottom:24px">' + t('p09.othersH') + '</h2>' +
        '<div class="cards2">' + U.bookCard('s01') + '</div></div></section>'
      );
    },
    submit() {
      const ps = NL.ps('p09');
      ps.ptErr = NL.isEmail(ps.ptEmail) ? '' : t('p04.errEmail');
      if (ps.ptErr) return NL.render({ focusError: true });
      ps.ptStatus = 'sending';
      NL.render({ keepScroll: true });
      NL.later(900, () => { ps.ptStatus = 'ok'; NL.render({ keepScroll: true, focusSel: '.notice' }); });
    },
  };

  /* =================== P10 Nossa missão =================== */
  P.p10 = {
    init: () => ({}),
    apply(st) { S.midwives = st === 'midwives'; },
    render() {
      return (
        '<section class="hero"><div class="wrap hero__grid">' +
        '<div class="hero__text"><span class="eyebrow">' + t('p10.eyebrow') + '</span><h1 class="hero__title" id="h1">' + t('p10.title') + '</h1><p class="lead measure">' + t('p10.lead') + '</p></div>' +
        '<div class="hero__visual" style="display:flex;justify-content:center"><div class="arch arch--light" style="width:min(340px,80vw)"><img src="' + NL.assets.icon + '" alt="" width="240" height="317" style="position:relative;z-index:1;width:46%;margin-bottom:18%"></div></div>' +
        '</div></section>' +
        '<section class="sec sec--sand"><div class="wrap split" style="align-items:start">' +
        '<div class="stack"><h2>' + t('p10.whyH') + '</h2><p class="lead">' + t('p10.why') + '</p></div>' +
        '<div class="stack stack--lg"><h2>' + t('p10.pillarsH') + '</h2><div class="pillars"><div class="pillar"><h3>' + t('p10.pillar1') + '</h3><p>' + t('p10.pillar1Text') + '</p></div>' +
        '<div class="pillar"><h3>' + t('p10.pillar2') + '</h3><p>' + t('p10.pillar2Text') + '</p></div></div><p class="muted">' + t('p10.pillarsNote') + '</p></div></div></section>' +
        '<section class="sec"><div class="wrap split">' +
        '<div class="stack"><h2>' + t('p10.familyH') + '</h2><p class="lead">' + t('p10.family') + '</p></div>' +
        U.media(NL.sample[0].img.sm, t('p03.alt')[0], { cls: 'spread__img', w: 1200, h: 609 }) + '</div></section>' +
        '<section class="sec sec--paper" aria-labelledby="h-name"><div class="wrap">' +
        '<div class="sec-head"><h2 id="h-name">' + t('p10.nameH') + '</h2></div>' +
        '<div class="name-origin"><div class="word"><span class="word__heb" lang="he">נֵר</span><h3>Ner<span>' + t('p10.ner') + '</span></h3><p>' + t('p10.nerRef') + '</p></div>' +
        '<div class="word"><span class="word__heb" lang="he">לֵב</span><h3>Lev<span>' + t('p10.lev') + '</span></h3><p>' + t('p10.levRef') + '</p></div></div>' +
        '<p class="center" style="margin-top:32px;font-family:var(--f-display);font-style:italic;font-size:clamp(1.3rem,1.1rem + .8vw,1.8rem);color:var(--blue)">' + t('p10.synth') + '</p>' +
        '</div></section>' +
        (S.midwives ? '<section class="sec"><div class="wrap wrap--narrow stack"><h2>' + t('p10.midH') + '</h2><p class="lead">' + t('p10.mid') + '</p></div></section>' : '') +
        '<section class="sec sec--sand" aria-labelledby="h-future"><div class="wrap wrap--mid">' +
        '<div class="sec-head"><h2 id="h-future">' + t('p10.futureH') + '</h2><p class="lead">' + t('p10.futureLead') + '</p></div>' +
        '<ul class="stage-list">' + t('p10.future').map((f) => '<li><h3>' + f.h + '</h3><span class="chip chip--prep">' + f.s + '</span><p>' + f.p + '</p></li>').join('') + '</ul></div></section>' +
        '<section class="sec"><div class="wrap final"><h2>' + t('p10.inviteH') + '</h2><div class="row" style="justify-content:center">' +
        '<a class="btn btn--primary" href="' + NL.href('p08') + '">' + t('p10.inviteBooks') + '</a><a class="btn btn--secondary" href="' + NL.href('p11') + '">' + t('p10.inviteInst') + '</a></div></div></section>'
      );
    },
  };

  /* =================== Formulários de contacto (P11, P12) =================== */
  function simpleSubmit(pid, validate, okFocus) {
    const ps = NL.ps(pid);
    if (ps.status === 'sending') return;
    ps.errors = validate(ps.form);
    if (Object.keys(ps.errors).length) { ps.status = 'idle'; NL.render({ focusError: true }); return; }
    ps.status = 'sending';
    NL.render({ keepScroll: true });
    NL.later(1100, () => {
      if (S.page !== pid) return;
      if (S.net === 'fail') { ps.status = 'network'; NL.render({ keepScroll: true, focusSel: '.notice' }); return; }
      ps.status = 'success';
      NL.render({ focusSel: okFocus });
    });
  }

  /* =================== P11 Igrejas e parceiros =================== */
  const blank11 = () => ({ form: { org: '', person: '', email: '', phone: '', place: '', mode: '', qty: '', msg: '', news: false }, errors: {}, status: 'idle' });
  const filled11 = () => ({ promo: true, point: true, org: 'Igreja Exemplo — demonstração', person: 'Responsável Exemplo', email: 'igreja@example.com', phone: '', place: 'Lisboa, Portugal', mode: 'reading', qty: '40', msg: 'Gostaríamos de fazer um encontro de leitura de Natal com as famílias da igreja.', news: false });
  P.p11 = {
    init: blank11,
    apply(st) {
      const ps = NL.resetPage('p11');
      if (!st || st === 'empty') return;
      ps.form = filled11();
      if (st === 'errors') { ps.form = Object.assign(blank11().form, { org: 'Igreja Exemplo', email: 'igreja@' }); ps.errors = P.p11.validate(ps.form); }
      if (st === 'submitting') ps.status = 'sending';
      if (st === 'network') ps.status = 'network';
      if (st === 'success') ps.status = 'success';
    },
    validate(f) {
      const e = {};
      ['org', 'person', 'place', 'msg'].forEach((k) => { if (!String(f[k]).trim()) e[k] = t('p11.errRequired'); });
      if (!String(f.email).trim()) e.email = t('p11.errRequired');
      else if (!NL.isEmail(f.email)) e.email = t('p11.errEmail');
      if (!f.mode) e.mode = t('p11.errMode');
      const order = ['org', 'person', 'email', 'place', 'mode', 'msg'];
      return order.reduce((o, k) => (e[k] ? Object.assign(o, { [k]: e[k] }) : o), {});
    },
    render() {
      const ps = NL.ps('p11');
      const f = ps.form;
      const modes = t('p11.modes');
      let formBlock;
      if (ps.status === 'success') {
        const modeLabel = (modes.find((m) => m[0] === f.mode) || ['', '—'])[1];
        formBlock =
          '<div class="panel stack stack--lg" id="ok11"><div class="status status--ok"><span class="status__icon">' + ic('check') + '</span><span class="status__label">' + t('p11.okLabel') + '</span>' +
          '<h2 tabindex="-1" id="ok11-h">' + t('p11.okTitle') + '</h2><p>' + t('p11.okText') + '</p></div>' +
          '<dl class="dl"><div><dt>' + t('p11.org') + '</dt><dd>' + esc(f.org) + '</dd></div><div><dt>' + t('p11.mode') + '</dt><dd>' + modeLabel + '</dd></div>' +
          '<div><dt>' + t('p11.qty') + '</dt><dd>' + (esc(f.qty) || '—') + '</dd></div><div><dt>' + t('p11.rolesH') + '</dt><dd>' + ([f.promo ? t('p11.roleShortPromo') : '', f.point ? t('p11.roleShortPoint') : ''].filter(Boolean).join(' · ') || '—') + '</dd></div><div><dt>' + t('common.refLabel') + '</dt><dd><span class="ref">I-DEMO-0001</span></dd></div></dl>' +
          '<div class="row"><a class="btn btn--primary" href="' + NL.href('p02') + '">' + t('common.backToBook') + '</a><a class="btn btn--secondary" href="' + NL.href('p03') + '">' + t('common.readSample') + '</a>' +
          '<button class="link-btn" type="button" data-act="reset-page" data-p="p11">' + t('p11.okAnother') + '</button></div></div>';
      } else {
        formBlock =
          (ps.status === 'network' ? U.notice('error', '', t('p11.netError'), '<button class="link-btn" type="submit" form="f11">' + ic('refresh') + t('common.tryAgain') + '</button>', true) : '') +
          U.errorSummary(ps.errors, { org: 'f11-org', person: 'f11-person', email: 'f11-email', place: 'f11-place', mode: 'f11-mode-0', msg: 'f11-msg' }) +
          '<form class="form panel" id="f11" data-submit="p11" novalidate aria-labelledby="h-form"><div class="form-grid">' +
          U.field({ id: 'f11-org', model: 'p11.form.org', label: t('p11.org'), req: true, hint: t('p11.orgHint'), value: f.org, autocomplete: 'organization', err: ps.errors.org }) +
          U.field({ id: 'f11-person', model: 'p11.form.person', label: t('p11.person'), req: true, value: f.person, autocomplete: 'name', err: ps.errors.person }) +
          U.field({ id: 'f11-email', model: 'p11.form.email', label: t('common.email'), req: true, hint: t('p11.emailHint'), value: f.email, type: 'email', autocomplete: 'email', inputmode: 'email', err: ps.errors.email }) +
          U.field({ id: 'f11-phone', model: 'p11.form.phone', label: t('p11.phone'), opt: true, hint: t('p11.phoneHint'), value: f.phone, type: 'tel', autocomplete: 'tel', inputmode: 'tel' }) +
          U.field({ id: 'f11-place', model: 'p11.form.place', label: t('p11.place'), req: true, value: f.place, autocomplete: 'address-level2', err: ps.errors.place }) +
          U.field({ id: 'f11-qty', model: 'p11.form.qty', label: t('p11.qty'), opt: true, hint: t('p11.qtyHint'), value: f.qty, inputmode: 'numeric' }) +
          '<fieldset class="field span-2' + (ps.errors.mode ? ' is-invalid' : '') + '"' + (ps.errors.mode ? ' aria-describedby="f11-mode-err"' : '') + '><legend class="field__label" style="margin-bottom:8px">' + t('p11.mode') + '<span class="field__tag field__tag--req">' + t('common.required') + '</span></legend>' +
          '<div class="radio-cards">' + modes.map((m, i) => '<label class="radio-card" for="f11-mode-' + i + '"><input type="radio" name="f11-mode" id="f11-mode-' + i + '" value="' + m[0] + '" data-model="p11.form.mode"' + (f.mode === m[0] ? ' checked' : '') + '><span>' + m[1] + '</span></label>').join('') + '</div>' +
          '<p class="field__hint" style="margin-top:6px">' + t('p11.missionNote') + '</p>' +
          '<p class="field__error" id="f11-mode-err">' + ic('alert') + '<span>' + (ps.errors.mode || '') + '</span></p></fieldset>' +
          U.field({ id: 'f11-msg', model: 'p11.form.msg', label: t('p11.msg'), req: true, hint: t('p11.msgHint'), value: f.msg, type: 'textarea', err: ps.errors.msg, cls: 'span-2' }) +
          '<fieldset class="span-2 stack stack--sm"><legend class="field__label" style="margin-bottom:8px">' + t('p11.rolesH') + '<span class="field__tag">' + t('common.optional') + '</span></legend>' +
          U.check({ id: 'f11-promo', model: 'p11.form.promo', label: t('p11.rolePromo'), value: f.promo }) +
          U.check({ id: 'f11-point', model: 'p11.form.point', label: t('p11.rolePoint'), hint: t('p11.rolePointHint'), value: f.point }) + '</fieldset>' +
          '<div class="span-2">' + U.check({ id: 'f11-news', model: 'p11.form.news', label: t('common.newsletterLabel'), hint: t('common.newsletterHint'), opt: true, value: f.news }) + '</div>' +
          '</div><div class="form-foot">' + U.submitBtn(t('p11.submit'), t('common.sending'), ps.status === 'sending') +
          '<p class="small muted">' + t('p11.submitHint') + ' ' + t('common.privacyNote', { href: NL.href('p14') }) + '</p></div></form>';
      }
      const b = NL.books.s01;
      return (
        '<section class="hero"><div class="wrap hero__grid">' +
        '<div class="hero__text"><span class="eyebrow">' + t('p11.eyebrow') + '</span><h1 class="hero__title" id="h1">' + t('p11.title') + '</h1><p class="lead measure">' + t('p11.lead') + '</p>' +
        '<div class="hero__ctas"><a class="btn btn--primary" href="' + NL.href('p11', { sec: 'pedido' }) + '">' + t('p11.cta') + '</a><a class="btn btn--secondary" href="' + NL.href('p03') + '">' + ic('book') + t('common.readSample') + '</a></div></div>' +
        '<div class="hero__visual">' + U.media(NL.sample[1].img.sm, t('p03.alt')[1], { cls: 'spread__img', w: 1200, h: 609, eager: true }) + '</div></div></section>' +
        '<section class="sec sec--sand" aria-labelledby="h-book"><div class="wrap">' +
        '<div class="bcard bcard--feature" style="background:transparent;border:0;padding:0"><a class="bcard__cover" href="' + NL.href('p02') + '" tabindex="-1" aria-hidden="true">' + U.media(b.cover.sm, '', { w: 600, h: 609, noRetry: true }) + '</a>' +
        '<div class="bcard__body"><span class="eyebrow">' + t('p11.bookH') + '</span><h2 id="h-book">' + b.title + '</h2><p class="bcard__sub">' + b.subtitle + '</p><p>' + t('book.s01Short') + '</p>' +
        '<p class="bcard__meta">' + t('book.facts').join(' · ') + '</p><div class="row"><a class="btn btn--secondary btn--sm" href="' + NL.href('p02') + '">' + t('common.knowBook') + '</a><a class="link-btn" href="' + NL.href('p03') + '">' + t('common.readSample') + '</a></div></div></div>' +
        '</div></section>' +
        '<section class="sec" aria-labelledby="h-uses"><div class="wrap"><div class="sec-head"><h2 id="h-uses">' + t('p11.usesH') + '</h2></div>' +
        '<div class="grid4">' + t('p11.uses').map((u) => '<div>' + ic(u.icon) + '<h3 style="font-size:1.15rem">' + u.h + '</h3><p>' + u.p + '</p></div>').join('') + '</div></div></section>' +
        '<section class="sec sec--sand" aria-labelledby="h-roles"><div class="wrap"><div class="sec-head"><h2 id="h-roles">' + t('p11.twoH') + '</h2><p class="lead">' + t('p11.twoLead') + '</p></div>' +
        '<div class="pillars">' + t('p11.two').map((x) => '<div class="pillar"><h3>' + x.h + '</h3><p>' + x.p + '</p><p class="small muted">' + x.note + '</p></div>').join('') + '</div></div></section>' +
        '<section class="sec sec--paper" id="pedido" aria-labelledby="h-form"><div class="wrap flow flow--end">' +
        '<div class="stack stack--lg"><div class="stack"><h2 id="h-form">' + t('p11.formH') + '</h2><p>' + t('p11.formLead') + '</p></div>' + formBlock + '</div>' +
        '<aside class="flow__aside"><div class="summary"><h2 style="font-size:1.2rem">' + t('p11.nextH') + '</h2><ol class="stack" style="padding-left:20px">' + t('p11.next').map((n) => '<li>' + n + '</li>').join('') + '</ol></div>' +
        '<div class="summary"><h2 style="font-size:1.2rem">' + t('p11.modesH') + '</h2><ul class="opt__list">' + modes.map((m) => '<li>' + ic('check') + '<span>' + m[1] + '</span></li>').join('') + '</ul></div></aside>' +
        '</div></section>'
      );
    },
    submit() { simpleSubmit('p11', P.p11.validate, '#ok11-h'); },
  };

  /* =================== P12 Ajuda e contacto =================== */
  const blank12 = () => ({ form: { name: '', email: '', subject: 'free', ref: '', msg: '' }, errors: {}, status: 'idle' });
  P.p12 = {
    init: blank12,
    apply(st) {
      const ps = NL.resetPage('p12');
      if (st === 'ref') { ps.form.subject = 'paid'; ps.form.ref = (S.lastOrder && S.lastOrder.ref) || 'P-DEMO-0001'; return; }
      if (!st || st === 'empty') return;
      ps.form = { name: '', email: 'familia@example.com', subject: 'delivery', ref: '', msg: 'Queria saber se o livro chega antes do Natal.' };
      if (st === 'errors') { ps.form.email = 'familia@'; ps.form.msg = ''; ps.errors = P.p12.validate(ps.form); }
      if (st === 'submitting') ps.status = 'sending';
      if (st === 'network') ps.status = 'network';
      if (st === 'success') ps.status = 'success';
    },
    validate(f) {
      const e = {};
      if (!String(f.email).trim()) e.email = t('p12.errRequired');
      else if (!NL.isEmail(f.email)) e.email = t('p12.errEmail');
      if (!String(f.msg).trim()) e.msg = t('p12.errRequired');
      return e;
    },
    render() {
      const ps = NL.ps('p12');
      const f = ps.form;
      const intlMk = NL.market() === 'intl';
      const groups = t(intlMk ? 'p12.groupsIntl' : 'p12.groups');
      const form = ps.status === 'success'
        ? '<div class="panel stack" id="ok12"><div class="status status--ok"><span class="status__icon">' + ic('check') + '</span><h3 tabindex="-1" id="ok12-h">' + t('p12.okTitle') + '</h3><p>' + t('p12.okText', { r: '<span class="ref">M-DEMO-0001</span>' }) + '</p></div>' +
          '<div class="row"><button class="link-btn" type="button" data-act="reset-page" data-p="p12">' + t('p12.okAnother') + '</button></div></div>'
        : (ps.status === 'network' ? U.notice('error', '', t('p12.netError'), '<button class="link-btn" type="submit" form="f12">' + ic('refresh') + t('common.tryAgain') + '</button>', true) : '') +
          U.errorSummary(ps.errors, { email: 'f12-email', msg: 'f12-msg' }) +
          '<form class="form panel" id="f12" data-submit="p12" novalidate aria-labelledby="h-form">' +
          '<div class="form-grid">' +
          U.field({ id: 'f12-email', model: 'p12.form.email', label: t('common.email'), req: true, value: f.email, type: 'email', autocomplete: 'email', inputmode: 'email', err: ps.errors.email }) +
          U.field({ id: 'f12-name', model: 'p12.form.name', label: t('p04.name'), opt: true, value: f.name, autocomplete: 'name' }) +
          U.field({ id: 'f12-subject', model: 'p12.form.subject', label: t('p12.subject'), req: true, type: 'select', value: f.subject, options: t('p12.subjects') }) +
          U.field({ id: 'f12-ref', model: 'p12.form.ref', label: t('p12.ref'), opt: true, hint: t('p12.refHint'), value: f.ref }) +
          U.field({ id: 'f12-msg', model: 'p12.form.msg', label: t('p12.msg'), req: true, hint: t('p12.msgHint'), value: f.msg, type: 'textarea', err: ps.errors.msg, cls: 'span-2' }) +
          '</div><div class="form-foot">' + U.submitBtn(t('p12.submit'), t('common.sending'), ps.status === 'sending') +
          '<p class="small muted">' + t('common.privacyNote', { href: NL.href('p14') }) + '</p></div></form>';
      const flowBack = S.lastFlow ? '<p><a class="back" href="' + NL.href(S.lastFlow) + '">' + ic('arrow-left') + t('p12.backFlow') + '</a></p>' : '';
      return (
        '<section class="sec sec--tight"><div class="wrap">' + flowBack +
        '<div class="sec-head"><span class="eyebrow">' + t('p12.eyebrow') + '</span><h1 id="h1">' + t('p12.title') + '</h1><p class="lead">' + t('p12.lead') + '</p></div>' +
        '<nav class="shortcuts" aria-label="' + t('p12.eyebrow') + '">' + t(intlMk ? 'p12.shortcutsIntl' : 'p12.shortcuts').map((s) => '<a class="shortcut" href="' + NL.href('p12', { sec: s.id }) + '">' + ic(s.icon) + s.h + '<span>' + s.p + '</span></a>').join('') + '</nav>' +
        '</div></section>' +
        '<section class="sec sec--sand" aria-label="FAQ"><div class="wrap wrap--mid stack stack--lg">' +
        Object.entries(groups).map(([id, g]) => '<div class="stack" id="' + id + '"><h2 style="font-size:1.5rem">' + g.h + '</h2>' + U.faq(g.items) + '</div>').join('') +
        '</div></section>' +
        '<section class="sec" aria-labelledby="h-form"><div class="wrap flow flow--end">' +
        '<div class="stack stack--lg"><h2 id="h-form">' + t('p12.formH') + '</h2>' + form + '</div>' +
        '<aside class="flow__aside"><div class="summary"><h2 style="font-size:1.2rem">' + t('p12.channelH') + '</h2><p>' + U.tbd(t('p12.channelTbd')) + '</p></div>' +
        '<div class="summary"><h2 style="font-size:1.2rem">' + t('p12.legalH') + '</h2><p><a href="' + NL.href('p13') + '">' + t('footer.terms') + '</a></p><p><a href="' + NL.href('p14') + '">' + t('footer.privacy') + '</a></p></div></aside>' +
        '</div></section>'
      );
    },
    submit() { simpleSubmit('p12', P.p12.validate, '#ok12-h'); },
  };

  /* =================== P13 / P14 Páginas legais =================== */
  function legalPage(key, extraTop, sectionExtra) {
    const secs = t(key + '.sections');
    const toc = '<nav class="toc" aria-label="' + t(key + '.toc') + '"><p class="mnav__label toc__desk-label">' + t(key + '.toc') + '</p><details open><summary>' + t(key + '.toc') + ic('chevron-down') + '</summary><ol>' +
      secs.map((s, i) => '<li><a href="' + NL.href(S.page, { sec: s.id }) + '">' + (i + 1) + '. ' + s.h + '</a></li>').join('') + '</ol></details></nav>';
    return (
      '<section class="sec sec--tight"><div class="wrap">' +
      (S.lastFlow === 'p05' && key === 'p13' ? '<p><a class="back" href="' + NL.href('p05') + '">' + ic('arrow-left') + t('p13.backPresale') + '</a></p>' : '') +
      '<div class="sec-head"><h1 id="h1">' + t(key + '.title') + '</h1>' + (extraTop || '') +
      '<p class="bcard__meta">' + t('p13.version') + ': ' + U.tbd('') + ' · ' + t('p13.updated') + ': ' + U.tbd('') + '</p>' + U.notice('warn', '', t(key + '.draft')) + '</div>' +
      '<div class="legal">' + toc + '<div class="legal__body">' +
      secs.map((s, i) => '<section class="legal__sec" id="' + s.id + '" aria-labelledby="h-' + s.id + '"><h2 id="h-' + s.id + '"><span>' + String(i + 1).padStart(2, '0') + '</span>' + s.h + '</h2>' +
        (sectionExtra && sectionExtra[s.id] ? sectionExtra[s.id] : '') + U.tbdBlock(t(key + '.blockK'), s.d, 5) + '</section>').join('') +
      '<div class="panel stack"><h2>' + t('p13.contactH') + '</h2><p><a href="' + NL.href('p12') + '">' + t('common.help') + '</a></p></div>' +
      '</div></div></div></section>'
    );
  }
  P.p13 = { init: () => ({}), render: () => legalPage('p13') };
  P.p14 = {
    init: () => ({}),
    apply(st) { if (st === 'cookies') S.cookieDialog = true; },
    render() {
      const pu = t('p14.purposes');
      const table = '<div class="table-scroll"><table class="purposes"><caption class="sr-only">' + t('p14.purposesH') + '</caption><thead><tr>' + pu.head.map((h) => '<th scope="col">' + h + '</th>').join('') + '</tr></thead><tbody>' +
        pu.rows.map((r) => '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>').join('') + '</tbody></table></div>';
      return legalPage('p14', '<p class="lead">' + t('p14.lead') + '</p>', {
        responsavel: '<h3 style="font-size:1.15rem">' + t('p14.purposesH') + '</h3>' + table,
        cookies: '<div><button class="btn btn--secondary" type="button" data-act="cookie-open">' + ic('sliders') + t('p14.cookiesBtn') + '</button></div>',
      });
    },
  };

  /* =================== P15 Questionário =================== */
  P.p15 = {
    init: () => ({ step: 'intro', i: 0, answers: {}, open: { q1: '', q2: '', consent: false }, status: 'idle', warn: false }),
    apply(st) {
      const ps = NL.resetPage('p15');
      if (st === 'question') { ps.step = 'q'; ps.i = 1; ps.answers = { 'q1-age': 'age-5-7' }; }
      if (st === 'answered') { ps.step = 'q'; ps.i = 1; ps.answers = { 'q1-age': 'age-5-7', 'q2-fear-reaction': 'fear-cry-cling' }; }
      if (st === 'saving') { ps.step = 'q'; ps.i = 1; ps.answers = { 'q1-age': 'age-5-7', 'q2-fear-reaction': 'fear-cry-cling' }; ps.status = 'saving'; }
      if (st === 'error') { ps.step = 'q'; ps.i = 1; ps.answers = { 'q1-age': 'age-5-7', 'q2-fear-reaction': 'fear-cry-cling' }; ps.status = 'error'; }
      if (st === 'open') { ps.step = 'open'; ps.answers = Object.assign({}, NL.demoAnswers); }
    },
    render() {
      const ps = NL.ps('p15');
      const Q = NL.quiz.questions;
      if (ps.step === 'intro') {
        return (
          '<section class="sec"><div class="wrap quiz">' +
          '<span class="eyebrow">' + t('p15.eyebrow') + '</span><h1 id="h1">' + t('p15.title') + '</h1><p class="lead">' + t('p15.lead') + '</p>' +
          U.notice('info', '', t('p15.notDiag')) +
          '<ul class="row" style="list-style:none;gap:10px 24px;font-family:var(--f-ui);font-weight:600;font-size:.92rem;color:var(--blue-ink)">' + t('p15.meta').map((m, i) => '<li style="display:flex;gap:8px;align-items:center">' + ic(['file', 'clock', 'lock'][i]) + m + '</li>').join('') + '</ul>' +
          '<div class="row"><button class="btn btn--primary" type="button" data-act="quiz-start">' + t('p15.start') + ic('arrow-right') + '</button><a class="link-btn" href="' + NL.href('p08') + '">' + t('p15.preferBooks') + '</a></div>' +
          '</div></section>'
        );
      }
      if (ps.step === 'open') {
        const o = NL.quizOpen[S.locale] || NL.quizOpen.pt;
        return (
          '<section class="sec"><div class="wrap quiz"><form class="stack stack--lg" data-submit="p15" novalidate>' +
          '<div class="quiz__progress"><span>' + t('p15.openStep') + '</span><div class="quiz__bar"><span style="width:100%"></span></div></div>' +
          '<h1 id="h1" class="quiz__q">' + o.title + '</h1>' + U.notice('warn', '', o.privacyNotice) +
          U.field({ id: 'f15-q1', model: 'p15.open.q1', label: o.question1, opt: true, type: 'textarea', value: ps.open.q1 }) +
          U.field({ id: 'f15-q2', model: 'p15.open.q2', label: o.question2, opt: true, type: 'textarea', value: ps.open.q2 }) +
          U.check({ id: 'f15-consent', model: 'p15.open.consent', label: o.consentLabel, opt: true, value: ps.open.consent }) +
          '<div class="quiz__nav"><button class="btn btn--secondary" type="button" data-act="quiz-finish">' + t('p15.openSkip') + '</button>' +
          '<button class="btn btn--primary" type="submit">' + t('p15.openContinue') + ic('arrow-right') + '</button></div></form></div></section>'
        );
      }
      const q = Q[ps.i];
      const chosen = ps.answers[q.id];
      return (
        '<section class="sec"><div class="wrap quiz"><form class="stack stack--lg" data-submit="p15" novalidate>' +
        '<div class="quiz__progress"><span>' + t('p15.progress', { c: ps.i + 1, t: Q.length }) + '</span><div class="quiz__bar" role="progressbar" aria-valuemin="1" aria-valuemax="' + Q.length + '" aria-valuenow="' + (ps.i + 1) + '" aria-label="' + t('p15.progress', { c: ps.i + 1, t: Q.length }) + '"><span style="width:' + ((ps.i + 1) / Q.length) * 100 + '%"></span></div></div>' +
        '<fieldset class="stack stack--lg"><legend class="quiz__q" id="h1" style="font-family:var(--f-display);color:var(--blue);font-weight:600;line-height:1.2" lang="' + NL.quizLang() + '">' + NL.qt(q.prompt) + '</legend>' +
        '<div class="radio-cards">' + q.options.map((o, i) => '<label class="radio-card" for="q-' + i + '"><input type="radio" name="quiz-opt" id="q-' + i + '" value="' + o.id + '" data-act="quiz-pick"' + (chosen === o.id ? ' checked' : '') + '><span>' + NL.qt(o.label) + '</span></label>').join('') + '</div></fieldset>' +
        (ps.status === 'error' ? U.notice('error', '', t('p15.error'), '<button class="link-btn" type="submit">' + ic('refresh') + t('common.tryAgain') + '</button>', true) : '') +
        (ps.warn ? U.notice('warn', '', t('p15.chooseOne'), '', true) : '') +
        '<div class="quiz__nav"><button class="btn btn--secondary" type="button" data-act="quiz-prev"' + (ps.i === 0 ? ' disabled' : '') + '>' + ic('arrow-left') + t('p15.prev') + '</button>' +
        U.submitBtn(t('p15.next') + ic('arrow-right'), t('p15.saving'), ps.status === 'saving') + '</div>' +
        '</form></div></section>'
      );
    },
    submit() {
      const ps = NL.ps('p15');
      if (ps.step === 'open') return NL.actions['quiz-finish']();
      const q = NL.quiz.questions[ps.i];
      if (!ps.answers[q.id]) { ps.warn = true; return NL.render({ keepScroll: true, focusSel: '.notice' }); }
      ps.warn = false;
      ps.status = 'saving';
      NL.render({ keepScroll: true });
      NL.later(450, () => {
        if (S.page !== 'p15') return;
        if (S.net === 'fail') { ps.status = 'error'; return NL.render({ keepScroll: true, focusSel: '.notice' }); }
        ps.status = 'idle';
        if (ps.i < NL.quiz.questions.length - 1) ps.i += 1;
        else ps.step = 'open';
        NL.render({ focusSel: '#h1' });
      });
    },
  };

  /* =================== P16 Resultado =================== */
  P.p16 = {
    init: () => ({ state: 'valid', email: '', news: false, mail: 'idle', err: '' }),
    apply(st) {
      const ps = NL.resetPage('p16');
      if (st === 'nobook') { S.quizResult = { primary: 'guilt', secondary: 'truth' }; return; }
      if (!S.quizResult || st === 'valid') S.quizResult = NL.scoreQuiz(NL.demoAnswers);
      if (st === 'notfound') ps.state = 'notfound';
      if (st === 'sending') { ps.email = 'familia@example.com'; ps.mail = 'sending'; }
      if (st === 'sent') { ps.email = 'familia@example.com'; ps.mail = 'sent'; }
      if (st === 'emailfail') { ps.email = 'familia@example.com'; ps.mail = 'failed'; }
    },
    render() {
      const ps = NL.ps('p16');
      if (ps.state === 'notfound') {
        return '<section class="sec"><div class="recover"><img src="' + NL.assets.icon + '" alt="" width="240" height="317"><h1 id="h1">' + t('p16.notFoundTitle') + '</h1><p class="lead">' + t('p16.notFoundText') + '</p>' +
          '<div class="row" style="justify-content:center"><a class="btn btn--primary" href="' + NL.href('p15') + '">' + t('p16.retake') + '</a><a class="btn btn--secondary" href="' + NL.href('p01') + '">' + t('p16.home') + '</a></div></div></section>';
      }
      const r = S.quizResult || NL.scoreQuiz(NL.demoAnswers);
      const T1 = NL.themeById(r.primary);
      const T2 = r.secondary ? NL.themeById(r.secondary) : null;
      const book = NL.bookForTheme(r.primary);
      const tips = (th) => '<h3 style="font-size:1.1rem">' + t('p16.tips') + '</h3><ul class="tips" lang="' + NL.quizLang() + '">' + th.tips.map((x) => '<li>' + ic('check') + '<span>' + esc(NL.qt(x)) + '</span></li>').join('') + '</ul>';
      const bookBlock = book
        ? '<div class="stack"><h2 style="font-size:1.4rem">' + t('p16.bookH') + '</h2><div class="cards2">' + U.bookCard('b01') + '</div></div>'
        : '<div class="panel stack"><h2 style="font-size:1.3rem">' + t('p16.noBook') + '</h2><p>' + t('p16.noBookText') + '</p></div>';
      const mail = ps.mail === 'sent' ? U.notice('success', '', t('p16.emailSent', { e: NL.maskEmail(ps.email) }), '', true)
        : ps.mail === 'failed' ? U.notice('warn', t('p16.emailFailedTitle'), t('p16.emailFailed'), '', true)
        : '<form class="stack" data-submit="p16" novalidate>' +
          U.field({ id: 'f16-email', model: 'p16.email', label: t('common.email'), req: true, type: 'email', autocomplete: 'email', inputmode: 'email', placeholder: t('common.exampleEmail'), value: ps.email, err: ps.err }) +
          U.check({ id: 'f16-news', model: 'p16.news', label: t('common.newsletterLabel'), opt: true, value: ps.news }) +
          '<div>' + U.submitBtn(t('p16.emailBtn'), t('p16.emailSending'), ps.mail === 'sending') + '</div></form>';
      return (
        '<section class="sec sec--tight"><div class="wrap wrap--mid stack stack--lg">' +
        '<div class="stack"><span class="eyebrow">' + t('p16.eyebrow') + '</span><h1 id="h1">' + t('p16.title') + '</h1></div>' +
        '<div class="theme-block theme-block--primary"><span class="status__label" style="color:var(--gold-ink)">' + t('p16.primary') + '</span><h2>' + NL.qt(T1.label) + '</h2><p class="lead" lang="' + NL.quizLang() + '">' + esc(NL.qt(T1.explanation)) + '</p>' + tips(T1) + '</div>' +
        (T2 ? '<div class="theme-block"><span class="status__label" style="color:var(--muted)">' + t('p16.secondary') + '</span><h2 style="font-size:1.5rem">' + NL.qt(T2.label) + '</h2><p lang="' + NL.quizLang() + '">' + esc(NL.qt(T2.explanation)) + '</p>' + tips(T2) + '</div>' : '') +
        bookBlock +
        '<div class="panel stack"><h2 style="font-size:1.3rem">' + t('p16.emailH') + '</h2>' + mail + '</div>' +
        '</div></section>' +
        '<section class="sec sec--wine" aria-labelledby="h-s01"><div class="wrap band">' +
        '<div class="stack stack--lg"><span class="chip chip--interest" style="align-self:flex-start">' + t('p16.s01Tag') + '</span><h2 id="h-s01">' + t('p16.s01H') + '</h2><p>' + t('p16.s01Text') + '</p>' +
        '<div class="row"><a class="btn btn--gold" href="' + NL.href('p02') + '">' + t('common.knowBook') + '</a>' +
        (NL.presaleEligible() ? '<a class="btn btn--ghost-light" href="' + NL.href('p05') + '">' + t('options.paid.cta') + '</a>' : NL.market() === 'intl' && NL.amazonFor('s01') ? '<a class="btn btn--ghost-light ext" href="' + NL.amazonFor('s01').url + '" target="_blank" rel="noopener">' + t('market.amazonBtn') + '</a>' : '<a class="btn btn--ghost-light" href="' + NL.href('p08') + '">' + t('p16.allBooks') + '</a>') + '</div>' +
        (NL.market() === 'pt' ? '<p class="small">' + t('market.synth') + '</p>' : NL.market() === 'intl' && NL.amazonFor('s01') ? '<p class="small">' + t('market.amazonExit') + '</p>' : '') + '</div>' +
        '<div style="display:flex;justify-content:center">' + U.book3d('clamp(180px, 40vw, 300px)') + '</div></div></section>'
      );
    },
    submit() {
      const ps = NL.ps('p16');
      ps.err = NL.isEmail(ps.email) ? '' : t('p04.errEmail');
      if (ps.err) return NL.render({ focusError: true });
      ps.mail = 'sending';
      NL.render({ keepScroll: true });
      NL.later(1000, () => { ps.mail = S.net === 'fail' ? 'failed' : 'sent'; NL.render({ keepScroll: true, focusSel: '.notice' }); });
    },
  };

  /* =================== P17 Erro e recuperação =================== */
  P.p17 = {
    init: () => ({ variant: 'notfound' }),
    apply(st) { NL.ps('p17').variant = st || 'notfound'; },
    render() {
      const v = NL.ps('p17').variant;
      const icon = '<img src="' + NL.assets.icon + '" alt="" width="240" height="317">';
      if (v === 'unavailable') {
        return '<section class="sec"><div class="wrap wrap--mid split" style="align-items:start"><div class="stack stack--lg"><div class="status status--error"><span class="status__icon">' + ic('alert') + '</span>' +
          '<h1 id="h1">' + t('p17.unTitle') + '</h1><p class="lead">' + t('p17.unText') + '</p></div>' +
          '<div class="row"><button class="btn btn--primary" type="button" data-act="toast-retry">' + ic('refresh') + t('common.tryAgain') + '</button><a class="btn btn--secondary" href="' + NL.href('p12') + '">' + t('common.help') + '</a></div></div>' +
          '<div class="panel stack"><span class="chip chip--free" style="align-self:flex-start">' + ic('check') + t('p17.unKept') + '</span>' +
          U.field({ id: 'f17-email', model: 'p17.x', label: t('common.email'), value: 'familia@example.com' }) +
          U.stepper({ id: 'f17-qty', model: 'p17.y', label: t('p04.qty'), value: 2, dec: t('p04.qtyDec'), inc: t('p04.qtyInc') }) + '</div></div></section>';
      }
      if (v === 'image') {
        return '<section class="sec"><div class="wrap wrap--mid stack stack--lg"><h1 id="h1">' + t('p17.imgTitle') + '</h1>' +
          '<figure style="margin:0" class="stack stack--sm"><div class="img-missing" role="img" aria-label="' + esc(t('p03.alt')[0]) + '">' + ic('image-off') + t('p17.imgTitle') + '<p>' + esc(t('p03.alt')[0]) + '</p></div>' +
          '<figcaption class="small muted">' + t('p17.imgText') + '</figcaption></figure>' +
          '<div class="row"><a class="btn btn--primary" href="' + NL.href('p03') + '">' + t('p01.openCta') + '</a><a class="link-btn" href="' + NL.href('p03', { st: 'text' }) + '">' + t('p03.text') + '</a></div></div></section>';
      }
      if (v === 'campaign' || v === 'point' || v === 'order') {
        const k = { campaign: 'Camp', point: 'Point', order: 'Order' }[v];
        const act = v === 'order' ? '<a class="btn btn--primary" href="' + NL.href('p19', { st: 'recover' }) + '">' + t('p19.recoverTitle') + '</a>'
          : v === 'point' ? '<a class="btn btn--primary" href="' + NL.href('p05') + '">' + t('pickup.otherPoint') + '</a><a class="btn btn--secondary" href="' + NL.href('p04') + '">' + t('options.free.cta') + '</a>'
          : '<a class="btn btn--primary" href="' + NL.href('p02') + '">' + t('common.knowBook') + '</a>';
        return '<section class="sec"><div class="recover">' + icon + '<h1 id="h1">' + t('p17.t' + k) + '</h1><p class="lead">' + t('p17.x' + k) + '</p>' +
          '<div class="row" style="justify-content:center">' + act + '<a class="btn btn--secondary" href="' + NL.href('p12') + '">' + t('common.help') + '</a></div></div></section>';
      }
      if (v === 'invalid') {
        return '<section class="sec"><div class="recover">' + icon + '<h1 id="h1">' + t('p17.invTitle') + '</h1><p class="lead">' + t('p17.invText') + '</p>' +
          '<div class="row" style="justify-content:center"><a class="btn btn--primary" href="' + NL.href('p01') + '">' + t('p17.home') + '</a><a class="btn btn--secondary" href="' + NL.href('p12') + '">' + t('common.help') + '</a></div></div></section>';
      }
      return '<section class="sec"><div class="recover">' + icon + '<h1 id="h1">' + t('p17.nfTitle') + '</h1><p class="lead">' + t('p17.nfText') + '</p>' +
        '<div class="row" style="justify-content:center"><a class="btn btn--primary" href="' + NL.href('p01') + '">' + t('p17.home') + '</a><a class="btn btn--secondary" href="' + NL.href('p02') + '">' + t('nav.christmas') + '</a></div>' +
        '<p><a href="' + NL.href('p12') + '">' + t('common.help') + '</a></p></div></section>';
    },
  };
})();

/* v03 · P18 campanha da igreja, P19 acompanhamento privado, P20 entrega pela igreja (restrita).
   P19 e P20 usam o mesmo pedido da fonte simulada (js/orders.js). Nomes, códigos e referências são de demonstração. */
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
  const ORD = () => NL.orders;

  /* ---------- Linha do tempo do pedido (P07, P19) ---------- */
  const STAGE = { pending: 0, paid: 1, printing: 2, preparing: 3, ready: 4, delivered: 6, suspended: 3 };
  U.trackTimeline = function (state) {
    const steps = t('p19.steps');
    const cur = STAGE[state] === undefined ? 1 : STAGE[state];
    return '<ol class="timeline" style="--n:' + steps.length + '">' + steps.map((s, i) => {
      const done = i < cur;
      const now = i === cur;
      const h = i === 0 && state === 'pending' ? t('p19.payPending') : s.h;
      const label = done ? t('p19.stDone') : now ? t('p02.stCurrent') : i === cur + 1 ? t('p02.stNext') : t('p02.stLater');
      return '<li class="' + (done ? 'is-done' : now ? 'is-current' : '') + '"' + (now ? ' aria-current="step"' : '') + '><span class="timeline__dot">' + (done ? ic('check') : i + 1) + '</span>' +
        '<span class="timeline__state">' + label + '</span><h3>' + h + '</h3>' + (s.p ? '<p>' + s.p + '</p>' : '') + '</li>';
    }).join('') + '</ol>';
  };

  /* =================== P18 Campanha de uma igreja =================== */
  P.p18 = {
    init: () => ({ slug: 'unanimis-setubal' }),
    apply(st, q) {
      const ps = NL.ps('p18');
      if (q.c) ps.slug = q.c;
      const bySt = { default: 'unanimis-setubal', promo: 'divulgacao-exemplo', suspended: 'suspensa-exemplo', closed: 'encerrada-exemplo', invalid: 'nao-existe' };
      if (st && bySt[st]) ps.slug = bySt[st];
      const c = NL.campaignOf(ps.slug);
      if (c && c.status === 'active') S.campaign = ps.slug; // origem da divulgação
    },
    render() {
      const ps = NL.ps('p18');
      const c = NL.campaignOf(ps.slug);
      const b = B();
      if (!c) {
        return '<section class="sec"><div class="recover"><img src="' + NL.assets.icon + '" alt="" width="240" height="317"><h1 id="h1">' + t('p18.invalidTitle') + '</h1><p class="lead">' + t('p18.invalidText') + '</p>' +
          '<div class="row" style="justify-content:center"><a class="btn btn--primary" href="' + NL.href('p02') + '">' + t('common.knowBook') + '</a><a class="btn btn--secondary" href="' + NL.href('p12') + '">' + t('common.help') + '</a></div></div></section>';
      }
      const top =
        '<div class="campaign-top"><div class="wrap campaign-top__in"><span class="chip chip--interest">' + ic('church') + t('p18.tag') + '</span>' +
        '<span><strong>' + esc(c.church) + '</strong> · ' + (c.locality ? esc(c.locality) : U.tbd(t('pickup.localityTbd'))) + ' · ' + esc(NL.countryName('PT')) + '</span></div></div>';
      if (c.status === 'closed') {
        return top + '<section class="sec"><div class="wrap wrap--mid stack stack--lg"><span class="chip chip--prep" style="align-self:flex-start">' + ic('clock') + t('p18.closedChip') + '</span>' +
          '<h1 id="h1">' + t('p18.closedTitle') + '</h1><p class="lead">' + t('p18.closedText') + '</p>' +
          '<div class="row"><a class="btn btn--primary" href="' + NL.href('p02') + '">' + t('common.knowBook') + '</a><a class="btn btn--secondary" href="' + NL.href('p03') + '">' + ic('book') + t('common.readSample') + '</a></div></div></section>';
      }
      const m = NL.market();
      // v03: instruções de levantamento só com Portugal escolhido. Fora de Portugal a igreja é apenas a origem da divulgação;
      // sem país, a oferta pede o país antes de falar em levantamento.
      let side = '';
      if (m === 'pt') {
        const pointOk = c.point && NL.pointOk(c.point);
        if (pointOk) side = '<div class="panel stack"><h2>' + t('p18.pointH') + '</h2>' + U.pointCard(c.point, { full: true }) + '<p>' + t('p18.pointText') + '</p><p class="small muted">' + t('p18.pointConfirm') + '</p></div>';
        else if (c.point) side = '<div class="panel stack">' + U.notice('warn', t('p18.suspendedTitle'), t('p18.suspendedText')) + '</div>';
        else side = '<div class="panel stack">' + U.notice('info', t('p18.promoTitle'), t('p18.promoText')) + '</div>';
      } else if (m === 'intl') {
        side = U.notice('info', t('p18.intlOriginTitle', { c: esc(c.church) }), t('p18.intlOriginText'));
      }
      const hero =
        '<section class="hero" aria-labelledby="h1"><div class="wrap hero__grid">' +
        '<div class="hero__text"><span class="eyebrow">' + t('book.badge') + '</span><h1 class="hero__title" id="h1">' + t('p18.title') + '</h1>' +
        '<p class="lead measure">' + t('p18.lead', { c: esc(c.church) }) + '</p>' +
        '<p class="hero__meta" lang="pt-PT"><em>' + b.title + '</em> — ' + b.subtitle + ' · ' + b.author + '</p>' +
        '<div class="hero__ctas"><a class="btn btn--secondary" href="' + NL.href('p03') + '">' + ic('book') + t('common.readSample') + '</a>' +
        (m === 'pt' && NL.presaleEligible() ? '<a class="btn btn--primary" href="' + NL.href('p05') + '">' + t('options.paid.cta') + '</a>' : '') + '</div>' +
        '</div>' +
        '<div class="hero__visual"><div class="arch"><span class="arch__star" aria-hidden="true"></span>' + U.book3d('clamp(200px, 56vw, 320px)', true) + '</div></div>' +
        '</div></section>';
      const offer =
        '<section class="sec sec--paper" aria-labelledby="h-offer"><div class="wrap stack stack--lg"><h2 id="h-offer">' + t('p18.offerH') + '</h2>' +
        '<div>' + U.options() + '</div>' + (side ? '<div style="max-width:760px">' + side + '</div>' : '') + '</div></section>';
      const how = m !== 'pt' ? '' :
        '<section class="sec" aria-labelledby="h-how"><div class="wrap"><div class="sec-head"><h2 id="h-how">' + t('p18.howH') + '</h2></div>' +
        '<ol class="howto">' + t('pickup.how').map((s, i) => '<li><span class="howto__n">' + (i + 1) + '</span><h3>' + s.h + '</h3><p>' + s.p + '</p></li>').join('') + '</ol>' +
        '<div style="margin-top:24px">' + U.notice('info', '', t('p02.printNote')) + '</div></div></section>';
      const info =
        '<section class="sec sec--sand" aria-labelledby="h-info"><div class="wrap split" style="align-items:start">' +
        '<div class="stack"><h2 id="h-info">' + t('p18.infoH') + '</h2><p>' + t(m === 'pt' ? 'p18.infoText' : 'p18.infoTextOther') + '</p><p><a href="' + NL.href('p12') + '">' + t('common.help') + '</a></p></div>' +
        '<div class="panel stack"><h3>' + t('p18.shareH') + '</h3><p class="small">' + t('p18.shareText') + '</p><div><button class="btn btn--secondary btn--sm" type="button" data-act="share-campaign">' + ic('copy') + t('p18.shareBtn') + '</button></div></div>' +
        '</div></section>';
      return top + hero + offer + how + info;
    },
  };

  /* =================== P19 Acompanhar a encomenda =================== */
  P.p19 = {
    init: () => ({ view: 'order', rec: { email: '', ref: '' }, recStatus: 'idle' }),
    apply(st) {
      const ps = NL.ps('p19');
      ps.view = st === 'recover' || st === 'notfound' ? st : 'order';
      // Estados de revisão simulam a operação sobre o MESMO pedido em foco.
      if (ps.view === 'order' && st) ORD().setTrack(ORD().cur(), st);
    },
    render() {
      const ps = NL.ps('p19');
      if (ps.view === 'recover' || ps.view === 'notfound') {
        const sent = ps.recStatus === 'sent';
        return '<section class="sec"><div class="wrap wrap--narrow stack stack--lg">' +
          (ps.view === 'notfound' ? U.notice('warn', t('p19.notFoundTitle'), t('p19.notFoundText')) : '') +
          '<div class="stack"><span class="eyebrow">' + t('p19.eyebrow') + '</span><h1 id="h1">' + t('p19.recoverTitle') + '</h1><p class="lead">' + t('p19.recoverText') + '</p></div>' +
          (sent ? U.notice('success', '', t('p19.recoverSent'), '', true) :
            '<form class="form panel" data-submit="p19" novalidate>' +
            U.field({ id: 'f19-email', model: 'p19.rec.email', label: t('common.email'), req: true, type: 'email', autocomplete: 'email', value: ps.rec.email }) +
            U.field({ id: 'f19-ref', model: 'p19.rec.ref', label: t('p07.orderRef'), req: true, hint: t('p19.refHint'), value: ps.rec.ref }) +
            '<div>' + U.submitBtn(t('p19.recoverBtn'), t('common.sending'), ps.recStatus === 'sending') + '</div></form>') +
          '</div></section>';
      }
      const o = ORD().cur();
      const st = ORD().trackState(o);
      const point = NL.points[o.point];
      const look = { pending: ['pending', 'clock'], paid: ['ok', 'check'], printing: ['wait', 'printer'], preparing: ['wait', 'truck'], ready: ['ok', 'church'], delivered: ['neutral', 'check-circle'], cancelled: ['neutral', 'x-circle'], suspended: ['pending', 'alert'] }[st];
      const s = t('p19.states.' + st);
      const payLabel = st === 'pending' ? t('p19.payPending') : st === 'cancelled' ? t('p19.payRefunded') : t('p19.payPaid');
      const code = st === 'ready'
        ? '<div class="pickup-code" aria-labelledby="code-h"><h2 id="code-h">' + t('p19.codeH') + '</h2>' +
          '<div class="pickup-code__row"><div class="qr-demo" role="img" aria-label="' + t('p19.qrAlt') + '"><span>QR</span><small>' + t('p19.demo') + '</small></div>' +
          '<div class="stack stack--sm"><p class="pickup-code__value" id="pickup-code">' + esc(o.code) + '</p><p class="small">' + t('p19.codeText') + '</p><p class="small muted">' + t('p19.codeNote') + '</p></div></div></div>'
        : '';
      const delivered = st === 'delivered' ? '<p class="small">' + t('p19.deliveredAt', { at: esc(o.at || ''), by: esc(o.by || '') }) + '</p>' : '';
      const changeNote = ['preparing', 'ready'].includes(st) ? t('p19.changeLocked') : t('p19.changeOpen');
      const closed = st === 'delivered' || st === 'cancelled';
      return (
        '<section class="sec sec--tight"><div class="wrap wrap--mid">' +
        '<p class="small muted" style="margin-bottom:12px">' + ic('lock') + ' ' + t('p19.private') + '</p>' +
        '<div class="split" style="align-items:start">' +
        '<div class="status status--' + look[0] + '"><span class="status__icon">' + ic(look[1]) + '</span><span class="status__label">' + s.label + '</span>' +
        '<h1 id="h1">' + s.title.replace('{p}', esc(point.name)) + '</h1><p class="lead">' + s.text.replace('{p}', esc(point.name)) + '</p>' + delivered +
        '<p><span class="ref" id="order-ref">' + t('p07.orderRef') + ': ' + o.ref + '</span></p></div>' +
        '<div class="summary"><h2 style="font-size:1.3rem">' + t('p19.orderH') + '</h2>' + U.summaryBook() +
        '<dl class="dl"><div><dt>' + t('common.quantity') + '</dt><dd id="order-qty">' + U.plural('common.copies', o.qty) + '</dd></div>' +
        '<div><dt>' + t('p19.payH') + '</dt><dd>' + payLabel + '</dd></div>' +
        '<div><dt>' + t('p19.pickupName') + '</dt><dd id="order-name">' + esc(o.name) + '</dd></div></dl>' +
        '<div class="point-detail"><p class="mnav__label">' + t('pickup.method') + '</p>' + U.pointCard(o.point, { full: true }) +
        '<p class="small">' + t('p19.instructions') + ': ' + U.tbd(t('pickup.addressTbd')) + '</p>' +
        (closed ? '' : '<p class="small">' + (st === 'ready' ? t('p19.windowTbd') + ' ' + U.tbd(t('p19.windowK')) : t('pickup.when')) + '</p>') + '</div></div></div>' +
        code +
        (st === 'cancelled' ? '' : '<div class="stack" style="margin-top:40px"><h2 style="font-size:1.5rem">' + t('p19.stagesH') + '</h2>' + U.trackTimeline(st) + '<p class="small muted">' + t('p19.readyRule') + '</p></div>') +
        '<div class="split" style="margin-top:40px;align-items:start">' + (closed ? '' : '<div class="panel stack"><h2>' + t('p19.changeH') + '</h2><p>' + changeNote + '</p><div><a class="btn btn--secondary btn--sm" href="' + NL.href('p12', { st: 'ref' }) + '">' + t('p19.changeBtn') + '</a></div></div>') +
        '<div class="panel stack"><h2>' + t('common.needHelp') + '</h2><p>' + t('p19.helpText', { r: o.ref }) + '</p><div><a class="btn btn--secondary btn--sm" href="' + NL.href('p12', { st: 'ref' }) + '">' + t('common.help') + '</a></div></div></div>' +
        '</div></section>'
      );
    },
    submit() {
      const ps = NL.ps('p19');
      ps.recStatus = 'sending';
      NL.render({ keepScroll: true });
      NL.later(900, () => { ps.recStatus = 'sent'; NL.render({ keepScroll: true, focusSel: '.notice' }); });
    },
  };

  /* =================== P20 Entrega pela igreja (acesso restrito) =================== */
  const SEEDS = { pending: 'DEMO-R2PD-02', production: 'DEMO-A3PR-03', other: 'DEMO-L4BX-04', already: 'DEMO-C5EN-05', cancelled: 'DEMO-P6CA-06', invalid: 'ABC-123' };
  P.p20 = {
    init: () => ({ auth: 'in', code: '', found: null, confirm: false, checked: false, status: 'idle', justDone: null }),
    chrome: { header: 'none', footer: 'none' },
    apply(st) {
      const ps = NL.resetPage('p20');
      if (st === 'login') { ps.auth = 'out'; return; }
      if (st === 'noaccess') { ps.auth = 'noperm'; return; }
      if (SEEDS[st]) {
        S.staffPoint = 'ex-a';
        ps.code = ps.found = SEEDS[st];
        return;
      }
      if (['ready', 'confirm', 'network', 'done'].includes(st)) {
        const o = ORD().cur();
        ORD().setTrack(o, 'ready');
        S.staffPoint = o.point; // sessão do ponto do próprio pedido
        ps.code = ps.found = o.code;
        if (st === 'confirm' || st === 'network') ps.confirm = true;
        if (st === 'network') { ps.checked = true; ps.status = 'network'; }
        if (st === 'done') { ORD().setTrack(o, 'delivered'); o.by = NL.staff[o.point].name; ps.status = 'done'; ps.justDone = o.ref; }
      }
    },
    bar(ps) {
      const pt = NL.points[S.staffPoint];
      return '<div class="ops-bar"><div class="wrap ops-bar__in"><span class="ops-bar__brand"><img src="' + NL.assets.icon + '" alt="" width="240" height="317">' + t('p20.app') + '</span>' +
        (ps.auth === 'in' ? '<span class="ops-bar__who">' + ic('church') + esc(pt.name) + ' · ' + esc(NL.staff[S.staffPoint].name) + ' (' + t('p19.demo') + ')</span><button class="pbtn" type="button" data-act="p20-logout">' + t('p20.logout') + '</button>' : '') +
        '</div></div>';
    },
    render() {
      const ps = NL.ps('p20');
      const restricted = '<p class="small muted">' + ic('lock') + ' ' + t('p20.restricted') + '</p>';
      if (ps.auth === 'out') {
        return P.p20.bar(ps) + '<section class="sec"><div class="wrap wrap--narrow stack stack--lg"><h1 id="h1">' + t('p20.loginTitle') + '</h1><p class="lead">' + t('p20.loginText') + '</p>' +
          '<div class="panel stack">' + U.field({ id: 'f20-login', model: 'p20.login', label: t('common.email'), req: true, type: 'email', value: '' }) +
          '<div><button class="btn btn--primary" type="button" data-act="p20-login">' + t('p20.loginBtn') + '</button></div><p class="small muted">' + t('p20.loginNote') + '</p></div>' + restricted + '</div></section>';
      }
      if (ps.auth === 'noperm') {
        return P.p20.bar(ps) + '<section class="sec"><div class="wrap wrap--narrow stack stack--lg">' + U.notice('error', t('p20.noPermTitle'), t('p20.noPermText')) +
          '<div><button class="btn btn--secondary" type="button" data-act="p20-logout">' + t('p20.logout') + '</button></div></div></section>';
      }
      const o = ps.found ? ORD().byCode(ps.found) : null;
      let result = '';
      if (ps.found && !o) result = U.notice('warn', t('p20.r.notfound.title'), t('p20.r.notfound.text'), '', true);
      else if (o && o.point !== S.staffPoint) {
        // Outro ponto: nenhum dado do pedido e nenhuma ação de entrega.
        result = U.notice('error', t('p20.r.other.title'), t('p20.r.other.text'), '', true);
      } else if (o) {
        const book = '<span lang="pt-PT">' + B().title + '</span>';
        const card = (extra) => '<div class="panel stack" id="p20-order"><dl class="dl">' +
          '<div><dt>' + t('p20.code') + '</dt><dd>' + esc(o.code) + '</dd></div>' +
          '<div><dt>' + t('p19.pickupName') + '</dt><dd id="p20-name">' + esc(o.name) + '</dd></div><div><dt>' + t('p07.orderRef') + '</dt><dd id="p20-ref">' + o.ref + '</dd></div>' +
          '<div><dt>' + t('pickup.bookLabel') + '</dt><dd>' + book + '</dd></div><div><dt>' + t('common.quantity') + '</dt><dd id="p20-qty">' + U.plural('common.copies', o.qty) + '</dd></div>' +
          '</dl>' + extra + '</div>';
        if (o.pay === 'refunded' || o.stage === 'cancelled') result = card(U.notice('error', t('p20.r.cancelled.title'), t('p20.r.cancelled.text'), '', true));
        else if (o.pay !== 'paid') result = card(U.notice('warn', t('p20.r.pending.title'), t('p20.r.pending.text'), '', true));
        else if (o.stage === 'delivered') {
          result = card(ps.status === 'done' && ps.justDone === o.ref
            ? '<div class="status status--ok"><span class="status__icon">' + ic('check') + '</span><span class="status__label">' + t('p20.doneLabel') + '</span><h2 tabindex="-1" id="done-h">' + t('p20.doneTitle', { q: U.plural('common.copies', o.qty) }) + '</h2><p>' + t('p20.doneText', { at: esc(o.at), by: esc(o.by) }) + '</p>' +
              '<p class="small muted">' + t('p20.doneTrack') + '</p></div>'
            : U.notice('warn', t('p20.r.already.title'), t('p20.r.already.text', { at: esc(o.at || ''), by: esc(o.by || '') }), '', true));
        } else if (o.stage !== 'ready') result = card(U.notice('warn', t('p20.r.production.title'), t('p20.r.production.text'), '', true));
        else {
          const confirm = ps.confirm
            ? '<div class="stack">' + (ps.status === 'network' ? U.notice('error', '', t('p20.netError'), '', true) : '') +
              U.check({ id: 'f20-check', model: 'p20.checked', label: t('p20.checkLabel', { q: U.plural('common.copies', o.qty), n: esc(o.name) }), value: ps.checked }) +
              '<div class="row"><button class="btn btn--primary' + (ps.status === 'busy' ? ' is-busy' : '') + '" type="button" data-act="p20-confirm"' + (ps.checked && ps.status !== 'busy' ? '' : ' aria-disabled="true"') + '>' +
              (ps.status === 'busy' ? '<span class="spinner" aria-hidden="true"></span>' + t('p20.saving') : t('p20.confirmBtn')) + '</button>' +
              '<button class="btn btn--secondary" type="button" data-act="p20-cancel">' + t('p20.cancel') + '</button></div></div>'
            : '<div><button class="btn btn--primary" type="button" data-act="p20-start">' + t('p20.deliverBtn', { q: U.plural('common.copies', o.qty) }) + '</button></div>';
          result = card('<p><span class="chip chip--free">' + ic('check') + t('p20.readyChip') + '</span></p>' + confirm);
        }
      }
      return P.p20.bar(ps) +
        '<section class="sec sec--tight"><div class="wrap wrap--mid stack stack--lg">' + restricted +
        '<div class="stack"><h1 id="h1">' + t('p20.title') + '</h1><p class="lead">' + t('p20.lead') + '</p></div>' +
        '<form class="panel stack" data-submit="p20" novalidate><div class="field"><label class="field__label" for="f20-code">' + t('p20.code') + '</label><p class="field__hint" id="f20-code-hint">' + t('p20.codeHint') + '</p>' +
        '<div class="row" style="flex-wrap:nowrap"><input class="input" id="f20-code" data-model="p20.code" value="' + esc(ps.code) + '" autocomplete="off" spellcheck="false" aria-describedby="f20-code-hint" style="text-transform:uppercase">' +
        '<button class="btn btn--primary" type="submit">' + t('p20.search') + '</button></div></div>' +
        '<div><button class="btn btn--secondary btn--sm" type="button" data-act="p20-scan">' + ic('zoom-in') + t('p20.scan') + '</button> <span class="small muted">' + t('p20.scanNote') + '</span></div></form>' +
        '<div aria-live="polite">' + result + '</div>' +
        '<p class="small muted">' + t('p20.scope') + '</p></div></section>';
    },
    submit() {
      const ps = NL.ps('p20');
      ps.found = String(ps.code || '').trim().toUpperCase() || null;
      ps.confirm = false; ps.checked = false; ps.status = 'idle'; ps.justDone = null;
      NL.render({ keepScroll: true, focusSel: '[aria-live] .notice, [aria-live] .panel button' });
    },
  };

  NL.registerActions = function () {
    const A = NL.actions;
    A['p20-login'] = () => { NL.ps('p20').auth = 'in'; NL.render({ focusSel: '#f20-code' }); };
    A['p20-logout'] = () => { Object.assign(NL.ps('p20'), P.p20.init(), { auth: 'out' }); NL.render({ focusSel: '#h1' }); };
    A['p20-scan'] = () => {
      // Leitura simulada: o código do pedido em foco, se pertencer a este ponto.
      const ps = NL.ps('p20');
      const o = ORD().cur();
      ps.code = o.point === S.staffPoint ? o.code : '';
      if (!ps.code) { NL.toast(t('p20.scanNone')); return; }
      P.p20.submit();
      NL.toast(t('p20.scanDone', { c: ps.code }));
    };
    A['p20-start'] = () => { NL.ps('p20').confirm = true; NL.render({ keepScroll: true, focusSel: '#f20-check' }); };
    A['p20-cancel'] = () => { Object.assign(NL.ps('p20'), { confirm: false, checked: false, status: 'idle' }); NL.render({ keepScroll: true, focusSel: '[data-act="p20-start"]' }); };
    A['p20-confirm'] = () => {
      const ps = NL.ps('p20');
      if (!ps.checked || ps.status === 'busy') return;
      const o = ORD().byCode(ps.found);
      if (!o || o.point !== S.staffPoint || o.pay !== 'paid' || o.stage !== 'ready') return;
      ps.status = 'busy';
      NL.render({ keepScroll: true, focusSel: '[data-act="p20-confirm"]' });
      NL.later(1000, () => {
        if (S.net === 'fail') { ps.status = 'network'; return NL.render({ keepScroll: true, focusSel: '.notice' }); }
        // Baixa única no MESMO pedido: P19 passa a mostrar "Entregue".
        o.stage = 'delivered';
        o.at = NL.nowStr();
        o.by = NL.staff[S.staffPoint].name;
        ps.status = 'done';
        ps.justDone = o.ref;
        ps.confirm = false;
        NL.render({ keepScroll: true, focusSel: '#done-h' });
      });
    };
    A['proto-staff'] = (el) => { S.staffPoint = el.dataset.v; Object.assign(NL.ps('p20'), { confirm: false, checked: false, status: 'idle', justDone: null }); NL.render({ keepScroll: true, drawer: true }); };
    A['proto-orders-reset'] = () => { NL.orders.reset(); NL.render({ keepScroll: true, drawer: true }); NL.toast('Pedidos de demonstração repostos.'); };
    A['share-campaign'] = () => NL.copy('https://nerlev.com' + NL.publicRoute('p18').replace('[slug]', NL.ps('p18').slug), t('p18.shared'));
  };
})();

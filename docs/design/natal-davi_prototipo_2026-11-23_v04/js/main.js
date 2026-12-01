/* Render, rotas, ações e acessibilidade (foco, teclado, diálogos). */
(function () {
  'use strict';
  const NL = window.NL;
  const S = NL.S;
  const t = NL.t;
  const app = document.getElementById('app');
  NL._observers = [];
  const ZL = [1, 1.5, 2, 3, 4];

  function pageTitle() {
    if (NL.protoIds.includes(S.page)) return 'Protótipo NerLev';
    return t('pageNames.' + S.page) + ' · NerLev';
  }

  NL.render = function (opts) {
    opts = opts || {};
    NL._observers.forEach((o) => o.disconnect());
    NL._observers = [];
    document.body.classList.remove('has-sticky');
    const P = NL.pages[S.page] || NL.pages.p17;
    const isProto = NL.protoIds.includes(S.page);
    const active = document.activeElement;
    const keepId = opts.keepFocus && active && active.id ? active.id : null;
    const y = window.scrollY;
    let html = '';
    if (!S.frame) html += NL.proto.strip();
    const body = P.render();
    html += isProto ? body : NL.ui.layout(P, body);
    if (!S.frame) html += NL.proto.tab();
    if (S.drawerOpen && !S.frame) html += NL.proto.drawer();
    html += '<div class="toast" id="toast" role="status" aria-live="polite" hidden></div>';
    app.innerHTML = html;
    document.body.classList.toggle('tbd-off', !S.tbdVisible);
    document.body.classList.toggle('has-cookie', !!document.querySelector('.cookie:not([style])'));
    document.documentElement.lang = NL.loc().meta.htmlLang;
    document.title = pageTitle();
    if (P.after) P.after();
    if (opts.keepScroll || opts.keepFocus) window.scrollTo(0, y);
    let target = null;
    if (opts.focusError) target = document.getElementById('err-summary') || document.querySelector('[aria-invalid="true"]');
    else if (opts.focusSel) target = document.querySelector(opts.focusSel);
    else if (keepId) target = document.getElementById(keepId);
    if (!target && S.countryDialog) target = document.getElementById('cd-sel');
    if (!target && S.cookieDialog) target = document.querySelector('.dialog [data-cookie="analytics"]');
    if (!target && S.menuOpen) target = document.querySelector('#mnav .mnav__main a');
    if (!target && S.drawerOpen && opts.drawer) target = document.querySelector('#drawer [data-act="drawer-close"]');
    if (target) {
      if (!target.matches('a,button,input,select,textarea,[tabindex]')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: !!(opts.keepScroll || opts.keepFocus) });
    }
  };

  function scrollToSec(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    const h = el.matches('h1,h2,h3') ? el : el.querySelector('h1,h2,h3');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }

  /* ---------- Rotas ---------- */
  function route() {
    const q = NL.parseHash(location.hash);
    const prev = NL._route;
    NL._route = q;
    S.frame = q.frame;
    const same = prev && prev.page === q.page && prev.locale === q.locale && prev.st === q.st && prev.d === q.d && prev.p === q.p && prev.c === q.c && prev.pais === q.pais && prev.frame === q.frame;
    if (same && q.sec !== prev.sec) { if (q.sec) scrollToSec(q.sec); return; }
    if (q.pv === 'fechada' || q.pv === 'closed') S.presale = 'closed';
    if (q.pv === 'aberta' || q.pv === 'open') S.presale = 'open';
    if (q.pais) S.country = q.pais === 'none' ? null : q.pais.toUpperCase();
    if (q.c && NL.campaignOf(q.c) && NL.campaignOf(q.c).status === 'active') S.campaign = q.c;
    S.countryDialog = false;
    const changedPage = !prev || prev.page !== q.page;
    S.locale = q.locale;
    S.page = q.page;
    S.menuOpen = false;
    S.cookieDialog = false;
    S.imgsim = 'ok';
    S.midwives = false;
    if (q.page === 'p04' || q.page === 'p05') S.lastFlow = q.page;
    else if (!['p12', 'p13', 'p14', 'p06', 'checkout'].includes(q.page)) S.lastFlow = null;
    if (changedPage && q.page === 'p03') NL.resetPage('p03');
    if (q.page === 'p02') S.progress = 'hidden';
    const P = NL.pages[S.page];
    if (P && P.apply && (q.st || q.d || q.c)) P.apply(q.st, q);
    NL.render();
    if (q.sec) setTimeout(() => scrollToSec(q.sec), 30);
    else if (prev) {
      window.scrollTo(0, 0);
      const h = document.getElementById('h1') || document.getElementById('conteudo');
      if (h && !S.cookieDialog && !S.menuOpen) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    }
  }

  /* ---------- Ações ---------- */
  const A = (NL.actions = {});
  const pv = () => NL.ps(S.page);
  A['menu-open'] = () => { S.menuOpen = true; NL.render({ keepScroll: true }); document.body.style.overflow = 'hidden'; };
  A['menu-close'] = () => { S.menuOpen = false; document.body.style.overflow = ''; NL.render({ keepScroll: true, focusSel: '.menu-btn[data-act="menu-open"]' }); };
  A['cookie-accept'] = () => { S.cookies = { analytics: true, marketing: true }; S.cookieDialog = false; NL.render({ keepScroll: true }); NL.toast(t('cookie.saved')); };
  A['cookie-reject'] = () => { S.cookies = { analytics: false, marketing: false }; S.cookieDialog = false; S.cookiesDraft = null; NL.render({ keepScroll: true }); NL.toast(t('cookie.saved')); };
  A['cookie-open'] = () => { S.menuOpen = false; document.body.style.overflow = ''; S.cookiesDraft = Object.assign({ analytics: false, marketing: false }, S.cookies || {}); S.cookieDialog = true; NL.render({ keepScroll: true }); };
  A['cookie-close'] = () => { S.cookieDialog = false; S.cookiesDraft = null; NL.render({ keepScroll: true, focusSel: '[data-act="cookie-open"]' }); };
  A['cookie-close-bg'] = (el, ev) => { if (ev && ev.target === el) A['cookie-close'](); };
  A['cookie-save'] = () => { S.cookies = Object.assign({ analytics: false, marketing: false }, S.cookiesDraft || {}); S.cookieDialog = false; S.cookiesDraft = null; NL.render({ keepScroll: true }); NL.toast(t('cookie.saved')); };
  A['drawer-open'] = () => { S.drawerOpen = true; NL.render({ keepScroll: true, drawer: true }); };
  A['drawer-close'] = () => { S.drawerOpen = false; NL.render({ keepScroll: true, focusSel: '.proto-strip [data-act="drawer-open"]' }); };
  A['proto-locale'] = (el) => { const q = NL._route || {}; location.hash = NL.href(S.page, { locale: el.dataset.v, st: q.st, d: q.d, p: q.p }); };
  A['proto-presale'] = (el) => { S.presale = el.dataset.v; NL.render({ keepScroll: true, keepFocus: true }); };
  A['proto-presale-toggle'] = () => { S.presale = S.presale === 'open' ? 'closed' : 'open'; NL.render({ keepScroll: true, drawer: true }); };
  A['proto-net'] = () => { S.net = S.net === 'fail' ? 'ok' : 'fail'; NL.render({ keepScroll: true, drawer: true }); };
  A['proto-imgsim'] = () => { S.imgsim = S.imgsim === 'loading' ? 'ok' : 'loading'; NL.render({ keepScroll: true, drawer: true }); };
  A['proto-cookies-reset'] = () => { S.cookies = null; NL.render({ keepScroll: true, drawer: true }); };
  A['img-retry'] = () => { S.imgsim = 'ok'; NL.render({ keepScroll: true }); };
  A['toast-retry'] = () => NL.toast(t('p17.unText'));
  A['reset-page'] = (el) => { NL.resetPage(el.dataset.p); NL.render({ keepScroll: true, focusSel: 'form input, form textarea' }); };
  A.feat = (el) => { NL.ps('p02').feat = Number(el.dataset.i); NL.render({ keepScroll: true, focusSel: '.thumb[data-i="' + el.dataset.i + '"]' }); };
  A.qty = (el) => {
    const [pid, , key] = el.dataset.model.split('.');
    const ps = NL.ps(pid);
    if (!ps.form || !key) return;
    const cur = parseInt(ps.form[key], 10);
    ps.form[key] = Math.max(1, (Number.isFinite(cur) ? cur : 1) + Number(el.dataset.delta));
    if (ps.errors && ps.errors[key]) delete ps.errors[key];
    NL.render({ keepScroll: true, keepFocus: true });
  };
  A['share-book'] = () => NL.copy('https://nerlev.com' + NL.publicRoute('p02'), t('p06.shared'));
  A['sim-pay'] = (el) => {
    const r = el.dataset.r;
    if (r === 'cancel') { NL.orders.cur().pay = 'cancelled'; NL.ps('p05').status = 'cancelled'; return NL.go('p05'); }
    const map = { paid: 'confirming', pending: 'pending', fail: 'failed', unknown: 'unknown' };
    NL.go('p07', { st: map[r] });
  };
  A['pay-refresh'] = () => {
    const ps = NL.ps('p07');
    if (ps.busy) return;
    ps.busy = true;
    NL.render({ keepScroll: true, focusSel: '[data-act="pay-refresh"]' });
    NL.later(900, () => {
      ps.busy = false;
      if (ps.state === 'confirming') { NL.go('p07', { st: 'confirmed' }); }
      else { NL.render({ keepScroll: true, focusSel: '[data-act="pay-refresh"]' }); NL.toast(t('p07.states.' + ps.state + '.title')); }
    });
  };

  /* Leitor */
  function readerFocus(sel) { NL.render({ keepScroll: true, focusSel: document.querySelector(sel) ? sel : null }); if (!document.querySelector(sel)) { const h = document.getElementById('h-end'); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); } } }
  A['reader-next'] = () => {
    const ps = NL.ps('p03');
    if (ps.end) return;
    const win = document.getElementById('pagewin');
    if (win && ps.half === 0) { win.scrollTo({ left: win.scrollWidth, behavior: 'smooth' }); return; }
    if (ps.d < NL.sample.length - 1) { ps.d += 1; ps.half = 0; } else ps.end = true;
    readerFocus('[data-act="reader-next"]');
  };
  A['reader-prev'] = () => {
    const ps = NL.ps('p03');
    if (ps.end) { ps.end = false; return readerFocus('[data-act="reader-prev"]'); }
    const win = document.getElementById('pagewin');
    if (win && ps.half === 1) { win.scrollTo({ left: 0, behavior: 'smooth' }); return; }
    if (ps.d > 0) { ps.d -= 1; ps.half = win ? 1 : 0; }
    readerFocus('[data-act="reader-prev"]');
  };
  A['reader-mode'] = (el) => { const ps = NL.ps('p03'); ps.mode = el.dataset.m; ps.half = 0; NL.render({ keepScroll: true, focusSel: '[data-act="reader-mode"][data-m="' + el.dataset.m + '"]' }); };
  A['reader-text'] = () => { const ps = NL.ps('p03'); ps.text = !ps.text; NL.render({ keepScroll: true, focusSel: '[data-act="reader-text"]' }); };
  A['reader-zoom'] = () => { const ps = NL.ps('p03'); ps.zoom = true; ps.zl = window.innerWidth < 900 ? 3 : 1.5; NL.render({ keepScroll: true }); };
  A['zoom-in'] = () => { const ps = NL.ps('p03'); ps.zl = ZL.find((z) => z > ps.zl) || ps.zl; NL.render({ keepScroll: true, focusSel: '[data-act="zoom-in"]:not([disabled]), [data-act="zoom-out"]' }); };
  A['zoom-out'] = () => { const ps = NL.ps('p03'); ps.zl = [...ZL].reverse().find((z) => z < ps.zl) || ps.zl; NL.render({ keepScroll: true, focusSel: '[data-act="zoom-out"]:not([disabled]), [data-act="zoom-in"]' }); };
  A['zoom-close'] = () => { NL.ps('p03').zoom = false; NL.render({ keepScroll: true, focusSel: '#zoom-btn' }); };
  A['reader-restart'] = () => { Object.assign(NL.ps('p03'), { d: 0, end: false, half: 0 }); readerFocus('[data-act="reader-next"]'); };

  /* País de compra */
  const afterCountry = () => { NL.render({ keepScroll: true }); NL.toast(t('market.saved', { c: NL.countryName(S.country) })); };
  A['country-open'] = () => { S.menuOpen = false; document.body.style.overflow = ''; S.countryDialog = true; NL.render({ keepScroll: true }); };
  A['country-close'] = () => { S.countryDialog = false; NL.render({ keepScroll: true, focusSel: '[data-act="country-open"]' }); };
  A['country-close-bg'] = (el, ev) => { if (ev && ev.target === el) A['country-close'](); };
  A['country-save'] = () => { const v = document.getElementById('cd-sel').value; S.countryDialog = false; if (v) { NL.setCountry(v); afterCountry(); } else NL.render({ keepScroll: true }); };
  A['country-apply'] = (el) => { const sel = document.getElementById(el.dataset.for); if (!sel || !sel.value) { if (sel) sel.focus(); return; } NL.setCountry(sel.value); afterCountry(); };
  A['country-set'] = (el) => { NL.setCountry(el.dataset.v); afterCountry(); };
  A['proto-country'] = (el) => { NL.setCountry(el.dataset.v === 'none' ? null : el.dataset.v); NL.render({ keepScroll: true, keepFocus: true }); };
  A['proto-amazon'] = () => { S.amazonCheck = S.amazonCheck === 'demo' ? 'none' : 'demo'; NL.render({ keepScroll: true, drawer: true }); };
  A['proto-demo-points'] = () => { S.demoPoints = !S.demoPoints; NL.render({ keepScroll: true, drawer: true }); };
  A['proto-points'] = () => { S.noPoints = !S.noPoints; NL.render({ keepScroll: true, drawer: true }); };
  A['proto-tbd'] = () => { S.tbdVisible = !S.tbdVisible; NL.render({ keepScroll: true, drawer: true }); };

  /* Questionário */
  A['quiz-start'] = () => { const ps = NL.ps('p15'); ps.step = 'q'; ps.i = 0; NL.render({ focusSel: '#h1' }); };
  A['quiz-pick'] = (el) => { const ps = NL.ps('p15'); ps.answers[NL.quiz.questions[ps.i].id] = el.value; ps.warn = false; if (ps.status === 'error') ps.status = 'idle'; };
  A['quiz-prev'] = () => { const ps = NL.ps('p15'); if (ps.i > 0) ps.i -= 1; ps.status = 'idle'; NL.render({ focusSel: '#h1' }); };
  A['quiz-finish'] = () => { S.quizResult = NL.scoreQuiz(NL.ps('p15').answers); NL.resetPage('p16'); NL.resetPage('p15'); NL.go('p16'); };

  /* ---------- Eventos ---------- */
  document.addEventListener('click', (ev) => {
    const f = ev.target.closest('[data-focus]');
    if (f) {
      ev.preventDefault();
      const el = document.getElementById(f.dataset.focus);
      if (el) { if (!el.matches('a,button,input,select,textarea,[tabindex]')) el.setAttribute('tabindex', '-1'); el.focus(); el.scrollIntoView({ block: 'center' }); }
      return;
    }
    const el = ev.target.closest('[data-act]');
    if (!el) return;
    const fn = A[el.dataset.act];
    if (!fn) return;
    if (el.tagName === 'A') ev.preventDefault();
    fn(el, ev);
  });
  function setModel(el) {
    const parts = el.dataset.model.split('.');
    const pid = parts.shift();
    let obj = NL.ps(pid);
    while (parts.length > 1) { const k = parts.shift(); obj[k] = obj[k] || {}; obj = obj[k]; }
    const key = parts[0];
    if (el.type === 'checkbox') obj[key] = el.checked;
    else if (el.type === 'radio') { if (el.checked) obj[key] = el.value; }
    else if (el.type === 'number') obj[key] = el.value === '' ? '' : Number(el.value);
    else obj[key] = el.value;
    return { pid, key };
  }
  document.addEventListener('input', (ev) => {
    const el = ev.target;
    if (el.dataset && el.dataset.model) {
      const { pid, key } = setModel(el);
      if (pid === 'p05' && key === 'qty') {
        const q = Number(el.value);
        const ok = Number.isInteger(q) && q >= 1;
        const qd = document.querySelector('#sum5 [data-sum="qty"]');
        const sd = document.querySelector('#sum5 [data-sum="sub"]');
        if (qd) qd.textContent = ok ? q : '—';
        if (sd) sd.textContent = ok ? NL.money(q * NL.books.s01.unitPrice) : '—';
        const bd = document.querySelector('[data-sum="before"]');
        const pt = NL.ps('p05').form.point;
        if (bd) bd.textContent = ok && NL.pointOk(pt) ? t('pickup.before', { q: NL.ui.plural('common.copies', q), p: NL.points[pt].name }) : t('pickup.beforeEmpty');
      }
    }
  });
  document.addEventListener('change', (ev) => {
    const el = ev.target;
    if (el.dataset && el.dataset.cookie) {
      S.cookiesDraft = S.cookiesDraft || { analytics: false, marketing: false };
      S.cookiesDraft[el.dataset.cookie] = el.checked;
      return NL.render({ keepScroll: true, keepFocus: true });
    }
    if (el.dataset && el.dataset.countryField !== undefined) { if (el.value) { NL.setCountry(el.value); NL.render({ keepScroll: true, keepFocus: true }); } return; }
    if (el.dataset && el.dataset.model) {
      const { pid, key } = setModel(el);
      if ((pid === 'p05' && key === 'point') || (pid === 'p20' && key === 'checked') || (pid === 'p04' && (key === 'country' || key === 'qty')) || (pid === 'p11' && key === 'mode')) NL.render({ keepScroll: true, keepFocus: true });
    }
  });
  document.addEventListener('submit', (ev) => {
    const form = ev.target;
    if (!form.dataset || !form.dataset.submit) return;
    ev.preventDefault();
    const P = NL.pages[form.dataset.submit];
    if (P && P.submit) P.submit();
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      if (S.page === 'p03' && NL.ps('p03').zoom) return A['zoom-close']();
      if (S.countryDialog) return A['country-close']();
      if (S.cookieDialog) return A['cookie-close']();
      if (S.menuOpen) return A['menu-close']();
      if (S.drawerOpen) return A['drawer-close']();
    }
    if (ev.key === 'Tab') {
      const traps = [...document.querySelectorAll('[data-trap]')].filter((x) => x.getAttribute('aria-modal') === 'true');
      const trap = traps[traps.length - 1];
      if (!trap) return;
      const items = [...trap.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex="0"]')].filter((x) => x.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (!trap.contains(document.activeElement)) { ev.preventDefault(); first.focus(); }
      else if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
    }
    if (S.page === 'p03' && (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft')) {
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (/INPUT|TEXTAREA|SELECT/.test(tag) || S.cookieDialog || S.menuOpen || S.drawerOpen) return;
      const ps = NL.ps('p03');
      if (ps.zoom || ps.end) return;
      if (document.activeElement && document.activeElement.id === 'pagewin') return;
      ev.preventDefault();
      A[ev.key === 'ArrowRight' ? 'reader-next' : 'reader-prev']();
    }
  });

  if (NL.registerActions) NL.registerActions();
  window.addEventListener('hashchange', () => { document.body.style.overflow = ''; route(); });
  route();
})();

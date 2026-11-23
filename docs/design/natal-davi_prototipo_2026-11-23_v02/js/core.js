/* Núcleo do protótipo: idiomas, rotas, estado e utilitários.
   Rotas no hash, só com letras, números e hífens (compatível com o alojamento de artefactos):
     #<idioma>-<página>[--st-<estado>][--sec-<secção>][--d-<dupla>][--frame]
   Ex.: #pt-p02--sec-reservas · #en-p07--st-confirmed · #pt-p03--d-2--frame */
(function () {
  'use strict';
  const NL = (window.NL = window.NL || {});

  /* ---------- Idiomas ---------- */
  NL.locales = {};
  NL.localeOrder = [];
  NL.registerLocale = function (code, def) {
    NL.locales[code] = def;
    if (!NL.localeOrder.includes(code)) NL.localeOrder.push(code);
  };
  NL.activeLocales = () => NL.localeOrder.filter((c) => NL.locales[c].meta.status === 'active');

  /* ---------- Estado global ---------- */
  const S = (NL.S = {
    locale: 'pt',
    page: 'p01',
    sec: null,
    presale: 'open',        // 'open' | 'closed'
    progress: 'hidden',     // 'hidden' | 'authorized'
    imgsim: 'ok',           // 'ok' | 'loading' | 'error'
    net: 'ok',              // 'ok' | 'fail' — simula falha de rede nos envios
    frame: false,           // sem camada de protótipo (pranchas)
    cookies: null,          // null | { analytics, marketing }
    cookieDialog: false,
    menuOpen: false,
    drawerOpen: false,
    midwives: false,        // secção editorial opcional na missão
    lastFlow: null,         // 'p04' | 'p05' — para regressar da ajuda/termos
    registered: [],         // emails já registados (deteção de duplicado na sessão)
    pages: {},
  });

  NL.loc = () => NL.locales[S.locale] || NL.locales.pt;

  function lookup(obj, key) {
    return key.split('.').reduce((o, k) => (o && o[k] !== undefined ? o[k] : undefined), obj);
  }
  /** Texto do dicionário do idioma ativo, com recurso ao português. Strings são HTML de confiança (autoria). */
  NL.t = function (key, vars) {
    let v = lookup(NL.loc().t, key);
    if (v === undefined && S.locale !== 'pt') v = lookup(NL.locales.pt.t, key);
    if (v === undefined) {
      if (!NL._missing) NL._missing = new Set();
      if (!NL._missing.has(key)) { NL._missing.add(key); console.warn('[i18n] falta a chave', key); }
      return '⟦' + key + '⟧';
    }
    if (typeof v === 'string' && vars) v = v.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
    return v;
  };

  NL.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  NL.money = (n) => new Intl.NumberFormat(NL.loc().meta.intl, { style: 'currency', currency: 'EUR' }).format(n);
  NL.maskEmail = (e) => {
    const s = String(e || '');
    const at = s.indexOf('@');
    if (at < 1) return NL.esc(s);
    return NL.esc(s[0] + '•••' + s.slice(at));
  };
  NL.isEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || '').trim());

  /* ---------- Rotas ---------- */
  NL.pageIds = ['p01', 'p02', 'p03', 'p04', 'p05', 'checkout', 'p06', 'p07', 'p08', 'p09', 'p10', 'p11', 'p12', 'p13', 'p14', 'p15', 'p16', 'p17', 'p18', 'p19', 'p20'];
  NL.protoIds = ['telas', 'componentes', 'pranchas', 'revisao'];

  NL.parseHash = function (hash) {
    const raw = String(hash || '').replace(/^#/, '');
    const parts = raw.split('--');
    const head = parts.shift() || '';
    const m = head.match(/^([a-z]{2})-([a-z0-9]+)$/);
    const out = { locale: 'pt', page: 'p01', st: null, sec: null, d: null, frame: false, p: null, pv: null };
    if (!raw) return out;
    if (m && NL.locales[m[1]]) {
      out.locale = m[1];
      out.page = NL.pageIds.includes(m[2]) || NL.protoIds.includes(m[2]) ? m[2] : (NL.locales[m[1]].aliases || {})[m[2]] || 'p17';
    } else {
      out.page = 'p17';
    }
    parts.forEach((seg) => {
      if (seg === 'frame') out.frame = true;
      else {
        const i = seg.indexOf('-');
        if (i > 0) out[seg.slice(0, i)] = seg.slice(i + 1);
      }
    });
    return out;
  };

  /** Ligação interna: NL.href('p02', { sec: 'reservas' }) */
  NL.href = function (page, opts) {
    opts = opts || {};
    let h = '#' + (opts.locale || S.locale) + '-' + page;
    if (opts.st) h += '--st-' + opts.st;
    if (opts.d) h += '--d-' + opts.d;
    if (opts.sec) h += '--sec-' + opts.sec;
    if (opts.p) h += '--p-' + opts.p;
    if (opts.c) h += '--c-' + opts.c;
    if (opts.pais) h += '--pais-' + opts.pais;
    if (opts.frame || (S.frame && opts.frame !== false)) h += '--frame';
    return h;
  };
  /** Rota pública proposta (documentação), por idioma. */
  NL.publicRoute = (page, locale) => {
    const L = NL.locales[locale || S.locale];
    const r = L.routes[page];
    return r === undefined ? '—' : r;
  };

  NL.go = function (page, opts) {
    const h = NL.href(page, opts);
    if (location.hash === h) NL.render();
    else location.hash = h;
  };

  /* ---------- Estado por página ---------- */
  NL.pages = {};
  NL.ps = function (pid) {
    if (!S.pages[pid]) {
      const P = NL.pages[pid];
      S.pages[pid] = P && P.init ? P.init() : {};
    }
    return S.pages[pid];
  };
  NL.resetPage = (pid) => { delete S.pages[pid]; return NL.ps(pid); };

  /* ---------- Ícones (traço) ---------- */
  const I = {
    'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    'arrow-left': '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    'chevron-left': '<path d="m15 18-6-6 6-6"/>',
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    'check-circle': '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    hourglass: '<path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/>',
    'x-circle': '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    question: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M9.6 9.5a2.5 2.5 0 0 1 4.8.9c0 1.6-2.4 2.1-2.4 2.1"/><path d="M12 15.5h.01"/>',
    talk: '<path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z"/><path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    menu: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    'zoom-in': '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M11 8v6"/><path d="M8 11h6"/>',
    'zoom-out': '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M8 11h6"/>',
    text: '<path d="M15 12H3"/><path d="M17 18H3"/><path d="M21 6H3"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    minus: '<path d="M5 12h14"/>',
    printer: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
    truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
    file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    star: '<path d="M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2z"/>',
    church: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-5h4v5"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    'image-off': '<line x1="2" x2="22" y1="2" y2="22"/><path d="M10.41 10.41a2 2 0 1 1-2.83-2.83"/><line x1="13.5" x2="6" y1="13.5" y2="21"/><line x1="18" x2="21" y1="12" y2="15"/><path d="M3.59 3.59A1.99 1.99 0 0 0 3 5v14a2 2 0 0 0 2 2h14c.55 0 1.052-.22 1.41-.59"/><path d="M21 15V5a2 2 0 0 0-2-2H9"/>',
    spread: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M12 3v18"/>',
    page: '<rect width="14" height="18" x="5" y="3" rx="2"/>',
    sliders: '<path d="M20 7h-9"/><path d="M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/>',
    calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
    euro: '<path d="M4 10h12"/><path d="M4 14h9"/><path d="M19 6a7.7 7.7 0 0 0-5.2-2A7.9 7.9 0 0 0 6 12c0 4.4 3.5 8 7.8 8 2 0 3.8-.8 5.2-2"/>',
    square: '<rect width="16" height="16" x="4" y="4" rx="1"/>',
  };
  NL.icon = (name, cls) => '<svg class="ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (I[name] || '') + '</svg>';

  /* ---------- Simulação assíncrona ---------- */
  NL.later = (ms, fn) => setTimeout(fn, ms);
  NL.toast = function (msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(NL._toastT);
    NL._toastT = setTimeout(() => { el.hidden = true; }, 3200);
  };
  NL.copy = function (text, okMsg) {
    const done = () => NL.toast(okMsg);
    try {
      navigator.clipboard.writeText(text).then(done, () => NL.toast(text));
    } catch (e) { NL.toast(text); }
  };
})();

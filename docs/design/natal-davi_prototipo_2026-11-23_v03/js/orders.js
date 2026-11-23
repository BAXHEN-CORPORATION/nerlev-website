/* v03 — Fonte única de pedidos de demonstração (simula o servidor, sem banco).
   A pré-venda cria o pedido; o prestador simulado, o resultado do pagamento, o acompanhamento (P19)
   e a entrega pela igreja (P20) leem e atualizam este mesmo registo.
   Referências (P-DEMO-…) e códigos de levantamento (DEMO-…) são únicos e diferentes entre si. */
(function () {
  'use strict';
  const NL = window.NL;
  const S = NL.S;

  // Sessão simulada da área de entregas: responsável autorizado de um único ponto (só na camada de revisão).
  S.staffPoint = 'ex-a';
  NL.staff = {
    'ex-a': { name: 'Responsável Exemplo A' },
    'ex-b': { name: 'Responsável Exemplo B' },
  };

  const seed = () => ({
    // Pedido de apresentação: usado quando P07/P19/P20 são abertos sem uma compra feita no protótipo.
    'P-DEMO-0100': { ref: 'P-DEMO-0100', code: 'DEMO-7K4Q-2MX', name: 'Maria Exemplo', email: 'familia@example.com', qty: 2, point: 'ex-a', origin: null, pay: 'paid', stage: 'awaiting', showcase: true },
    // Pedidos fixos para os estados impeditivos da entrega.
    'P-DEMO-0102': { ref: 'P-DEMO-0102', code: 'DEMO-R2PD-02', name: 'Rui Exemplo', email: 'rui@example.com', qty: 1, point: 'ex-a', pay: 'pending', stage: 'none' },
    'P-DEMO-0103': { ref: 'P-DEMO-0103', code: 'DEMO-A3PR-03', name: 'Ana Exemplo', email: 'ana@example.com', qty: 3, point: 'ex-a', pay: 'paid', stage: 'printing' },
    'P-DEMO-0104': { ref: 'P-DEMO-0104', code: 'DEMO-L4BX-04', name: 'Luís Exemplo', email: 'luis@example.com', qty: 1, point: 'ex-b', pay: 'paid', stage: 'ready' },
    'P-DEMO-0105': { ref: 'P-DEMO-0105', code: 'DEMO-C5EN-05', name: 'Clara Exemplo', email: 'clara@example.com', qty: 1, point: 'ex-a', pay: 'paid', stage: 'delivered', at: '22/11/2026 18:40', by: 'Responsável Exemplo A' },
    'P-DEMO-0106': { ref: 'P-DEMO-0106', code: 'DEMO-P6CA-06', name: 'Paulo Exemplo', email: 'paulo@example.com', qty: 2, point: 'ex-a', pay: 'refunded', stage: 'cancelled' },
  });

  const ALPHA = 'ACDEFHJKMNPRTUVWXY34679';
  let rnd = 20261123;
  const next = () => { rnd = (rnd * 1103515245 + 12345) % 2147483648; return rnd; };
  const genCode = (seq) => {
    let s = '';
    for (let i = 0; i < 4; i++) s += ALPHA[next() % ALPHA.length];
    return 'DEMO-' + s + '-' + String(seq % 100).padStart(2, '0');
  };

  const O = (NL.orders = {
    all: {},
    seq: 200,
    current: null,
    reset() { this.all = seed(); this.seq = 200; this.current = null; },
    get(ref) { return this.all[ref] || null; },
    byCode(code) {
      const c = String(code || '').trim().toUpperCase();
      return Object.values(this.all).find((o) => o.code === c) || null;
    },
    /** Pedido em foco no protótipo: o último criado, ou o de apresentação. */
    cur() { return this.all[this.current] || this.all['P-DEMO-0100']; },
    create(d) {
      this.seq += 1;
      const ref = 'P-DEMO-0' + this.seq;
      let code;
      do { code = genCode(this.seq); } while (this.byCode(code) || code === ref);
      const o = { ref, code, name: d.name, email: d.email, qty: d.qty, point: d.point, origin: d.origin || null, fromInterest: d.fromInterest || null, pay: 'pending', stage: 'none' };
      this.all[ref] = o;
      this.current = ref;
      return o;
    },
    /** Estado do acompanhamento derivado do pedido (pagamento + etapa). */
    trackState(o) {
      if (o.pointSuspended) return 'suspended';
      if (o.pay === 'refunded' || o.stage === 'cancelled') return 'cancelled';
      if (o.pay !== 'paid') return 'pending';
      return { none: 'paid', awaiting: 'paid', printing: 'printing', preparing: 'preparing', ready: 'ready', delivered: 'delivered' }[o.stage] || 'paid';
    },
    /** Simulação da operação (só pela camada de revisão): leva o pedido a um estado de acompanhamento. */
    setTrack(o, st) {
      o.pointSuspended = st === 'suspended';
      if (st === 'pending') { o.pay = 'pending'; o.stage = 'none'; }
      if (st === 'paid') { o.pay = 'paid'; o.stage = 'awaiting'; }
      if (['printing', 'preparing', 'ready'].includes(st)) { o.pay = 'paid'; o.stage = st; }
      if (st === 'delivered') { o.pay = 'paid'; o.stage = 'delivered'; o.at = o.at || NL.nowStr(); o.by = o.by || NL.staff[o.point].name; }
      if (st === 'cancelled') { o.pay = 'refunded'; o.stage = 'cancelled'; }
      if (st === 'suspended') { o.pay = 'paid'; if (o.stage === 'none' || o.stage === 'delivered' || o.stage === 'cancelled') o.stage = 'awaiting'; }
      if (st !== 'delivered') { delete o.at; delete o.by; }
    },
  });
  NL.nowStr = () => new Intl.DateTimeFormat(NL.loc().meta.intl, { dateStyle: 'short', timeStyle: 'short' }).format(new Date());
  O.reset();
})();

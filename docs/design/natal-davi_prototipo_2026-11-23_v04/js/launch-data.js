/* v04: dados públicos confirmados. Abastecimento e custos internos não entram neste arquivo.
   Protótipo sem banco, cobrança ou envio. Pontos fictícios só nos cenários de revisão. */
(function () {
  'use strict';
  const N = window.NL, S = N.S, U = N.ui;
  const legal = 'LEONARDO REBOUCAS BATISTA & CIA LTDA';
  const address = 'Avenida Paulista, 1636, Conj. 4, Bela Vista, São Paulo — SP, CEP 01310-200, Brasil';
  const contact = '<a href="mailto:baxhentech@gmail.com">baxhentech@gmail.com</a> · <a href="https://wa.me/351932529986" target="_blank" rel="noopener">WhatsApp +351 932 529 986</a>';
  const seller = legal + ', CNPJ 44.388.658/0001-98. ' + address + '.<br>' + contact;
  const pt = N.locales.pt.t, en = N.locales.en.t;
  N.books.s01.unitPrice = 10;
  S.demoPoints = false;
  Object.assign(N.points['ex-a'], {
    name: 'Unanimis Setúbal', locality: 'Setúbal', address: 'Estrada da Graça, 192, Setúbal', real: true,
  });
  N.campaigns['unanimis-setubal'] = { church: 'Unanimis Setúbal', locality: 'Setúbal', point: 'ex-a', status: 'active' };
  N.activePoints = () => S.noPoints ? [] : Object.keys(N.points).filter(k => N.points[k].status === 'active' && (N.points[k].real || S.demoPoints));
  U.pointLocality = id => N.points[id] && N.points[id].locality ? N.esc(N.points[id].locality) : U.tbd(N.t('pickup.localityTbd'));
  U.pointAddress = id => N.points[id] && N.points[id].address ? N.esc(N.points[id].address) : U.tbd(N.t('pickup.addressTbd'));
  U.launchContact = () => contact;
  U.launchSeller = () => seller;
  U.pointAppointment = id => N.points[id] && N.points[id].real
    ? '<p class="small">' + N.t('launch.appointment') + '</p><p class="small">' + contact + '</p>' : '';
  U.launchLegal = (key, id) => {
    const sections = N.t(key + '.sections');
    const section = sections.find(s => s.id === id);
    return section && section.confirmedBody ? '<p>' + section.confirmedBody + '</p>' : U.tbdBlock(N.t(key + '.blockK'), section ? section.d : '', 5);
  };
  const configure = (L, english) => {
    L.launch = {
      appointment: english ? 'After the ready notice, arrange collection with Leonardo / NerLev by email or WhatsApp.' : 'Após o aviso de disponibilidade, combine o levantamento com Leonardo / NerLev por email ou WhatsApp.',
    };
    L.footer.seller = legal + ' · CNPJ 44.388.658/0001-98 · Brasil';
    L.options.paid.desc = english ? 'Advance purchase, paid in full, with collection at a participating church in Portugal.' : 'Compra antecipada, com pagamento integral e levantamento numa igreja participante em Portugal.';
    L.options.paid.priceNote = english ? 'Final price. Pre-order until 25 December 2026; collection arranged after the ready notice.' : 'Preço final. Pré-venda até 25 de dezembro de 2026; levantamento combinado após o aviso de disponibilidade.';
    L.p02.cmp.paidNow = english ? '€10 per copy. Transport to the church is paid by NerLev.' : '€10 por exemplar. A NerLev assume o transporte até à igreja.';
    L.p02.cmp.closedAll = english ? 'Pre-orders are currently unavailable. The confirmed price is €10 per copy. Register your interest for updates.' : 'A pré-venda está indisponível de momento. O preço confirmado é €10 por exemplar. Registe o seu interesse para receber novidades.';
    L.p02.runEyebrow = english ? 'Your pre-order' : 'A sua pré-venda';
    L.p02.runTitle = english ? 'From pre-order to collection' : 'Da pré-venda ao levantamento';
    L.p02.runLead = english ? 'Pre-order until 25 December 2026. NerLev supplies every paid order, without a minimum sales goal. We confirm collection availability separately.' : 'Pré-venda até 25 de dezembro de 2026. A NerLev assegura os pedidos pagos, sem condição de meta mínima. A disponibilidade para levantamento é confirmada separadamente.';
    L.p02.steps[2] = english ? { h: 'Copies being prepared', p: 'We arrange the copies for confirmed orders.' } : { h: 'Preparação dos exemplares', p: 'Organizamos os exemplares dos pedidos confirmados.' };
    L.p02.steps[3] = english ? { h: 'Edition being supplied', p: 'We confirm availability before preparing each batch.' } : { h: 'Edição em preparação', p: 'Confirmamos a disponibilidade antes de preparar cada lote.' };
    L.p02.printNote = english ? 'Local printing takes up to five working days after the printer confirms the start. This is not a collection deadline. We notify you when the order is ready; closing on Christmas does not guarantee collection by Christmas.' : 'A impressão local demora até cinco dias úteis após o início confirmado pela gráfica. Este não é o prazo de levantamento. Avisamos quando o pedido estiver pronto; o encerramento no Natal não garante levantamento até ao Natal.';
    L.p02.pickupTbd = english ? 'Unanimis Setúbal · Estrada da Graça, 192. NerLev pays transport to the church. Collection by appointment after the ready notice.' : 'Unanimis Setúbal · Estrada da Graça, 192. A NerLev assume o transporte até à igreja. Levantamento por marcação após o aviso de disponibilidade.';
    L.p05.lead = english ? 'Reserve your copy of Davi’s Christmas and choose where to collect it in Portugal.' : 'Reserve o seu exemplar do Natal de Davi e escolha onde vai levantá-lo em Portugal.';
    L.p05.unitTbd = '';
    L.p05.cond.prodText = L.p02.printNote;
    L.p05.cond.campaignTbd = english ? 'Pre-order until 25 December 2026. The seller supplies paid orders without a minimum sales condition. Collection availability is notified separately.' : 'Pré-venda até 25 de dezembro de 2026. O vendedor assegura os pedidos pagos sem condição de meta mínima. A disponibilidade para levantamento é comunicada separadamente.';
    L.p05.cond.pickupConfirmed = L.launch.appointment;
    L.p05.closedNote = L.p02.cmp.closedAll;
    L.p05.cond.sellerTbd = seller;
    L.p12.channelTbd = contact;
    L.pickup.how[L.pickup.how.length - 1].p = english ? 'Arrange the time by email or WhatsApp, then show your collection code at the church.' : 'Combine o horário por email ou WhatsApp e apresente o código de levantamento na igreja.';
    L.pickup.pointsNote = english ? 'Unanimis Setúbal is the first confirmed collection point. Collection is arranged with NerLev after the ready notice.' : 'A Unanimis Setúbal é o primeiro ponto confirmado. O levantamento é combinado com a NerLev após o aviso de disponibilidade.';
    L.p19.codeText = english ? 'Arrange collection by email or WhatsApp, then show this code at the church.' : 'Combine o levantamento por email ou WhatsApp e apresente este código na igreja.';
    L.p18.infoText = english ? 'For appointments or questions about your order, contact NerLev by email or WhatsApp. We notify you when the batch is available.' : 'Para agendar ou esclarecer o seu pedido, contacte a NerLev por email ou WhatsApp. Avisamos quando o lote estiver disponível.';
    L.p19.steps[1] = english ? { h: 'Copies being prepared', p: 'We arrange the confirmed orders; local printing takes up to five working days after the confirmed start.' } : { h: 'Preparação dos exemplares', p: 'Organizamos os pedidos confirmados; a impressão local demora até cinco dias úteis após o início confirmado.' };
    L.p19.steps[2] = english ? { h: 'Edition being supplied', p: 'We confirm the copies for each order before preparing the batch.' } : { h: 'Edição em preparação', p: 'Confirmamos os exemplares de cada pedido antes de preparar o lote.' };
    L.faq.pickup.a = [english ? 'Choose a participating church before paying. At Unanimis Setúbal (Estrada da Graça, 192), collection is by appointment after the ready notice. Contact baxhentech@gmail.com or WhatsApp +351 932 529 986.' : 'Escolha uma igreja participante antes de pagar. Na Unanimis Setúbal (Estrada da Graça, 192), o levantamento é por marcação após o aviso de disponibilidade. Contacte baxhentech@gmail.com ou WhatsApp +351 932 529 986.'];
    L.faq.christmas.a = [english ? 'The pre-order closes on 25 December 2026. This does not guarantee collection by Christmas. We notify you when your order is ready so you can arrange collection.' : 'A pré-venda encerra em 25 de dezembro de 2026. Isso não garante levantamento até ao Natal. Avisamos quando o pedido estiver pronto para combinar o horário.'];
    L.faq.days.a = [L.p02.printNote];
    const bodies = {
      vendedor: seller,
      produtos: english ? 'Ele tomou o meu lugar — Uma história de Davi, by Leonardo Rebouças Batista. Physical Portuguese edition, 36 pages, square format.' : 'Ele tomou o meu lugar — Uma história de Davi, de Leonardo Rebouças Batista. Edição física em português, 36 páginas, formato quadrado.',
      'pre-venda': L.p05.cond.campaignTbd,
      financiamento: english ? 'Paid orders are supplied by the seller, regardless of whether a minimum sales goal is reached.' : 'O fornecimento dos pedidos pagos é assegurado pelo vendedor, independentemente de atingir uma meta mínima de vendas.',
      precos: L.p02.cmp.paidNow,
      producao: L.p02.printNote,
      disponibilidade: english ? 'Payment confirmation is separate from collection availability. We notify you when the order is ready.' : 'A confirmação do pagamento é distinta da disponibilidade para levantamento. Avisamos quando o pedido estiver pronto.',
    };
    L.p13.sections.forEach(s => {
      if (bodies[s.id]) s.confirmedBody = bodies[s.id];
      if (s.id === 'financiamento') s.h = english ? 'Supply commitment' : 'Compromisso de fornecimento';
      if (s.id === 'levantamento') s.d = english ? 'Confirmed: Unanimis Setúbal, Estrada da Graça, 192; by appointment after the ready notice, via email or WhatsApp. Rules for third-party collection still need confirmation.' : 'Confirmado: Unanimis Setúbal, Estrada da Graça, 192; por marcação após o aviso de disponibilidade, via email ou WhatsApp. Falta fechar a regra para levantamento por terceiros.';
      if (s.id === 'atendimento') s.d = (english ? 'Confirmed contact: ' : 'Contacto confirmado: ') + contact + (english ? '. Dispute-resolution text still needs review.' : '. Falta rever o texto de resolução de litígios.');
    });
    L.p14.sections.find(s => s.id === 'responsavel').d = seller + (english ? '. Complete the legal data-controller wording and remaining privacy provisions before launch.' : '. Completar a redação jurídica sobre o responsável pelo tratamento e as restantes disposições antes do lançamento.');
  };
  configure(pt, false); configure(en, true);
  pt.market.ed.en = 'em inglês (He Took My Place)';
  en.market.ed.en = 'in English (He Took My Place)';
  const R = N.review;
  R.pages.p02.states = R.pages.p02.states.filter(s => s[0] !== 'progress');
  R.pages.p02.pending = ['Data física de disponibilidade do primeiro lote.'];
  R.pages.p05.pending = ['Configuração da conta e integração Stripe; faturação/impostos.', 'Cancelamento, devolução e reembolso; pedidos não levantados, terceiros e mudança de ponto.'];
  R.pages.p18.pending = ['Fotos/logos somente com evidência e autorização; cadastro e autenticação dos responsáveis na implementação.'];
  R.pending = [
    ['Pagamento e faturação', 'Stripe escolhido pelo usuário. Configurar a conta, a integração e faturação/impostos. Preço final de €10 e vendedor Baxhen já confirmados.'],
    ['Calendário físico', 'Confirmar a disponibilidade do primeiro lote. O transporte é assumido pela NerLev e a pré-venda termina em 25/12/2026; isso não garante levantamento até ao Natal.'],
    ['Condições finais', 'Cancelamento/devolução/reembolso, prazo para levantar, terceiros e alterações do ponto. O fornecimento não depende de uma meta mínima.'],
    ['Emails e acesso', 'Domínio remetente verificado, ligação privada ao pedido e autenticação/convites de responsáveis. Gmail é o atendimento confirmado.'],
    ['Destinos internacionais', 'Conferir destinos Amazon por país/edição. Título EN: He Took My Place — A story of Davi.'],
    ['Capa final', 'Capa candidata em uso, sem nova aprovação.'],
    ['Painel de gestão', 'Payload recomendado para igrejas, pontos, campanhas e configurações; integração ainda não realizada.'],
    ['B01 e textos editoriais', 'Metadados específicos do B01 e partes editoriais ainda não confirmadas permanecem assinaladas.'],
  ];
  R.changes.unshift('v04 · Dados reais, €10 final, Unanimis Setúbal, atendimento, vendedor, encerramento no Natal e fornecimento sem meta mínima. A v03 foi preservada.');
})();

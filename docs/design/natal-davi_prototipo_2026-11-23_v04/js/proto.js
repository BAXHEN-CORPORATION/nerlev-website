/* Camada de revisão do protótipo (sempre em português): barra, painel de observações,
   índice de telas, biblioteca de componentes, pranchas e decisões pendentes. Não faz parte do site. */
(function () {
  'use strict';
  const NL = window.NL;
  const S = NL.S;
  const t = NL.t;
  const ic = NL.icon;
  const esc = NL.esc;
  const U = NL.ui;

  /* ---------- Dados de revisão ---------- */
  const R = (NL.review = {});
  R.pages = {
    p01: { lote: 1, states: [['default', 'Padrão'], ['loading', 'Imagens a carregar'], ['menu', 'Menu móvel aberto']],
      notes: ['Oferta conforme o país escolhido: Portugal mostra a síntese “Pré-venda em Portugal · levantamento em igrejas participantes”; fora de Portugal, a compra Amazon do S01; sem país, um pedido de escolha.', 'Nenhuma menção Amazon com Portugal escolhido (cartões e FAQ incluídos).', 'História e amostra livres em qualquer caso.'],
      pending: ['Capa final (candidata com selo à direita em uso).'] },
    p02: { lote: 1, states: [['default', 'Padrão'], ['progress', 'Progresso autorizado (estrutura)'], ['loading', 'Miniaturas a carregar'], ['error', 'Falha de imagem']],
      notes: ['Miniaturas corrigidas: um único botão por miniatura com rótulo “Dupla N · páginas”, estados de imagem separados e “Tentar novamente” fora do seletor.', 'Portugal: comparação com a linha “Levantamento”, bloco “Como levantar o seu livro” e linha da tiragem com início da impressão, preparação do lote e “Pronto para levantar” (sem “Envio”).', 'Fora de Portugal: sem tiragem portuguesa, sem preço local, sem igrejas; compra Amazon e novidades no país.'],
      pending: ['Pontos reais, endereços e condições de levantamento.', 'Transporte dos lotes da gráfica até cada igreja e calendário.', 'Publicação do progresso (meta completa, medição, data).'] },
    p03: { lote: 1, states: [['default', 'Padrão (página no telemóvel)'], ['spread', 'Dupla'], ['page', 'Página'], ['text', 'Modo texto'], ['zoom', 'Ampliado'], ['end', 'Fim da amostra'], ['loading', 'Imagem a carregar'], ['error', 'Falha de imagem']],
      notes: ['Abaixo de 600 px o leitor abre em modo página; dupla, texto e ampliação mantêm-se.', 'Fim da amostra com ações conforme o país e regresso à campanha quando existir.'],
      pending: ['Recorte da amostra (duplas 1–3).', 'Pontuação da transcrição (arte final vs roteiro v09).'] },
    p04: { lote: 1, states: [['empty', 'Vazio'], ['unset', 'País por escolher'], ['filled', 'Portugal preenchido'], ['notlisted', 'Igreja não está na lista'], ['intl', 'Outro país (novidades)'], ['email', 'Email inválido'], ['qty', 'Quantidade inválida'], ['errors', 'Vários erros'], ['submitting', 'A registar'], ['duplicate', 'Duplicado'], ['network', 'Falha de rede']],
      notes: ['O país vem primeiro e pode ser mudado no próprio formulário.', 'Portugal: igreja como preferência opcional (“Ainda não sei”, lista, “A minha igreja não está na lista”); só é validada no percurso pago.', 'Outro país: “Receber novidades no meu país”, sem quantidade, sem igreja e sem promessa de envio; Amazon ao lado quando houver destino.', 'Sem ligação para a pré-venda com país diferente de Portugal.'],
      pending: ['Lista de países oferecida.', 'Regra de deduplicação (implementação).'] },
    p05: { lote: 1, states: [['filled', 'Preenchido'], ['nopoint', 'Sem igreja escolhida'], ['suspended', 'Igreja suspensa antes de pagar'], ['originab', 'Origem A + levantamento B'], ['frominterest', 'A partir do interesse'], ['qty', 'Quantidade inválida'], ['terms', 'Termos não aceites'], ['creating', 'A preparar pagamento'], ['network', 'Falha de transição'], ['cancelled', 'Regresso de cancelamento'], ['unset', 'Link direto sem país'], ['intl', 'País mudado para Brasil'], ['nopoints', 'Sem pontos ativos'], ['closed', 'Pré-venda fechada'], ['open', 'Pré-venda aberta']],
      notes: ['Só avança com Portugal, pré-venda aberta e igreja ativa escolhida. Sem morada de casa nem portes.', 'Resumo antes de pagar repete igreja e total; nenhuma taxa inventada (total = livros, enquanto não houver custo obrigatório decidido).', 'Origem (campanha) e local de levantamento separados: mudar a igreja não reescreve a origem.', 'Mudar o país para fora de Portugal bloqueia a pré-venda, guarda os dados e não inicia outro percurso.', 'Passos estáveis no telemóvel: “Passo 1 de 3 · Escolha e igreja”.'],
      pending: ['Preço final (referência 10 €) e eventuais custos obrigatórios.', 'Prestador, titular da cobrança, vendedor e contacto.', 'Prazo para levantar, pedido não levantado, terceiro a levantar, mudança de ponto.', 'Modelo da campanha, cancelamento e reembolso.'] },
    checkout: { lote: 1, states: [],
      notes: ['Transição anotada; repete livro, quantidade, igreja e total.', 'Lista do prestador sem morada de envio; dados de faturação, se pedidos, pertencem ao prestador.'], pending: ['Escolha da plataforma de pagamentos.'] },
    p06: { lote: 1, states: [['confirmed', 'Interesse (Portugal)'], ['intl', 'Novidades (outro país)'], ['processing', 'Email em processamento'], ['emailfail', 'Email não enviado'], ['invalid', 'Referência inválida']],
      notes: ['Mostra país e preferência de igreja; não autoriza levantar.', '“Comprar em pré-venda” só quando elegível e continua a partir do interesse sem somar quantidades.'], pending: [] },
    p07: { lote: 1, states: [['confirming', 'A confirmar'], ['confirmed', 'Confirmado'], ['pending', 'Pendente'], ['cancelled', 'Cancelado'], ['failed', 'Falhou'], ['unknown', 'Desconhecido']],
      notes: ['Confirmado: “O seu livro será levantado em [igreja]. Avisamos quando estiver pronto.” e acesso a “Acompanhar pedido”.', 'Pendente não autoriza entrega.'], pending: ['Instruções do método pendente.'] },
    p08: { lote: 2, states: [['default', 'Padrão'], ['newsok', 'Novidades subscritas']],
      notes: ['Selos e ações dos cartões seguem o país: Portugal sem Amazon; fora, Amazon só com destino.', 'B01 não entra na campanha nem no financiamento do S01.'], pending: [] },
    p09: { lote: 2, states: [['amazon', 'Padrão'], ['ptnotify', 'Portugal: aviso registado'], ['nochannel', 'Sem canal confirmado']],
      notes: ['Portugal: “Ainda sem venda em Portugal” e pedido de aviso específico do B01, sem estoque, data ou preço inventados.', 'Fora: Amazon com destino registado no site atual (a conferir por país).'],
      pending: ['Sinopse, formato, páginas e referência etária do B01.'] },
    p10: { lote: 2, states: [['default', 'Padrão'], ['midwives', 'Com secção das parteiras']], notes: ['Sem alteração de conteúdo; sem parceiros nem operação europeia anunciados.'], pending: ['Redação da secção das parteiras.'] },
    p11: { lote: 2, states: [['empty', 'Vazio'], ['filled', 'Preenchido'], ['errors', 'Erros'], ['submitting', 'A enviar'], ['network', 'Falha'], ['success', 'Pedido recebido']],
      notes: ['“Divulgar a campanha” e “Ser ponto de levantamento” explicados como possibilidades diferentes e pedidos no formulário.', 'O pedido não ativa igreja, campanha nem descontos.'], pending: ['Condições para pontos e para divulgação (sem comissão ou desconto presumidos).'] },
    p12: { lote: 2, states: [['empty', 'Vazio'], ['errors', 'Erros'], ['submitting', 'A enviar'], ['network', 'Falha'], ['success', 'Mensagem recebida'], ['ref', 'Com referência']],
      notes: ['Novas perguntas: encontrar igreja, código, aviso de disponibilidade, mudança de ponto, alguém levantar por mim, sem correio.', 'Fora de Portugal, grupo próprio com Amazon.'], pending: ['Respostas finais para terceiro a levantar e pedido não levantado.'] },
    p13: { lote: 2, states: [], notes: ['Secções reservadas para levantamento, disponibilidade, ponto suspenso e pedido não levantado.'], pending: ['Texto jurídico final.'] },
    p14: { lote: 2, states: [['default', 'Padrão'], ['cookies', 'Painel de cookies aberto']], notes: ['País escolhido, campanha de origem, ponto do pedido e partilha mínima com o responsável da entrega.'], pending: ['Texto final.'] },
    p15: { lote: 3, states: [['intro', 'Entrada'], ['question', 'Pergunta'], ['answered', 'Resposta escolhida'], ['saving', 'A guardar'], ['error', 'Erro'], ['open', 'Perguntas abertas']], notes: ['Perguntas, opções e pesos inalterados.'], pending: ['Texto PT-BR do questionário.'] },
    p16: { lote: 3, states: [['valid', 'Com livro'], ['nobook', 'Sem livro'], ['sending', 'Email a enviar'], ['sent', 'Email enviado'], ['emailfail', 'Falha de email'], ['notfound', 'Não encontrado']], notes: ['Cartão recomendado e faixa do S01 seguem o país.'], pending: [] },
    p17: { lote: 3, states: [['notfound', 'Página não encontrada'], ['unavailable', 'Indisponibilidade'], ['image', 'Imagem indisponível'], ['invalid', 'Resultado inválido'], ['campaign', 'Campanha inválida/encerrada'], ['point', 'Ponto indisponível'], ['order', 'Pedido não encontrado']], notes: ['Cada falha oferece um caminho válido, sem expor dados.'], pending: [] },
    p18: { lote: 4, states: [['default', 'Campanha com ponto'], ['promo', 'Só divulgação'], ['suspended', 'Ponto suspenso'], ['closed', 'Encerrada'], ['invalid', 'Identificador inválido']],
      notes: ['Um único modelo; o slug identifica a campanha (rota /pt/igrejas/[slug]/natal). Nada é duplicado à mão por igreja.', 'Link/QR sem dados do comprador. A igreja da campanha vem sugerida, mas confirma-se antes de pagar.', 'Visitante fora de Portugal não recebe checkout local por ter aberto o link (teste: país BR).', 'Campanhas de demonstração: igreja-exemplo, divulgacao-exemplo, suspensa-exemplo, encerrada-exemplo.'],
      pending: ['Lista de igrejas, quais são ponto e quais só divulgam.', 'Fotos, logos e datas só com evidência do parceiro.'] },
    p19: { lote: 4, states: [['pending', 'Pagamento pendente'], ['paid', 'Pago · aguardando produção'], ['printing', 'Em impressão'], ['preparing', 'Em preparação para o ponto'], ['ready', 'Pronto para levantar'], ['delivered', 'Entregue'], ['cancelled', 'Cancelado/reembolsado'], ['suspended', 'Ponto suspenso após a compra'], ['recover', 'Recuperar acesso'], ['notfound', 'Ligação inválida']],
      notes: ['Mostra sempre o pedido em foco da fonte simulada (o último criado na pré-venda, ou o pedido de apresentação P-DEMO-0100).', 'Os estados acima simulam a operação NerLev sobre esse mesmo pedido; o código mostrado em “Pronto” é o código desse pedido.', '“Pagamento confirmado” não é “Pronto para levantar”: o código só aparece quando o lote chegou e foi confirmado no ponto.', 'Acesso privado por ligação enviada ao email; recuperar com email e referência (resposta neutra).'],
      pending: ['Janela de levantamento por ponto.', 'Regra de pedido não levantado e de terceiro a levantar.'] },
    p20: { lote: 4, states: [['default', 'Procurar código'], ['ready', 'Pedido em foco pronto'], ['confirm', 'Conferência'], ['done', 'Entregue agora'], ['network', 'Falha ao confirmar'], ['pending', 'Pagamento pendente'], ['production', 'Pago, não pronto'], ['other', 'Outro ponto (sessão A)'], ['already', 'Já entregue'], ['cancelled', 'Cancelado'], ['invalid', 'Código inválido'], ['login', 'Sem sessão'], ['noaccess', 'Sem permissão']],
      notes: ['Consulta a mesma fonte de pedidos de P19: o código encontra o pedido que o gerou, com o mesmo nome, quantidade, igreja e referência.', 'A sessão representa um responsável autorizado de um único ponto; muda-se só aqui, no painel de revisão (A ou B).', 'Código de outro ponto: aviso “outro ponto”, sem dados do pedido nem ação de entrega.', 'Confirmar a entrega atualiza o mesmo pedido: P19 passa a “Entregue” e uma nova consulta mostra “já entregue”. Falha de rede nunca marca entrega.'],
      pending: ['Autenticação real dos responsáveis por ponto.', 'Entrega parcial, delegação e correção de baixa (com histórico).', 'Visão NerLev por título e ponto para organizar lotes (fora deste protótipo).'] },
  };

  R.pending = [
    ['Igrejas participantes', 'Lista inicial; quais aceitam ser ponto e quais só divulgam; nome e endereço públicos; responsável e condições de levantamento. O protótipo usa “Igreja Exemplo — demonstração”.'],
    ['Lotes e calendário', 'Quem leva os lotes da gráfica até cada ponto e quando; janela de levantamento. Os cinco dias úteis são só de impressão após o início confirmado pela gráfica.'],
    ['Regras de levantamento', 'Pedido não levantado, terceiro a levantar, mudança de ponto, ponto suspenso depois da compra, entrega parcial.'],
    ['Preço e custos', 'Preço final por exemplar (referência 10 €) e eventuais custos obrigatórios. Sem custo decidido, o total não inclui taxa.'],
    ['Pagamentos e vendedor', 'Prestador, titular da cobrança, identificação do vendedor e contacto público.'],
    ['Modelo da campanha', 'Meta, prazo, regra se a produção não avançar, cancelamento e reembolso; financiamento por título/edição.'],
    ['Destinos Amazon', 'Conferir, por país e edição, a página de venda e a entrega do S01 (ASIN PT B0HRPJVH9S, EN B0HRPNB6K3) antes de ativar cada destino. O protótipo trata BR, ES, FR, DE, GB e US como “conferidos (demonstração)”; os restantes países mostram ajuda e aviso.'],
    ['Origem e atribuição', 'Como registar a campanha de origem; sem comissão ou desconto presumidos.'],
    ['Acesso ao acompanhamento', 'Ligação privada por email e recuperação com email + referência; prazos de validade.'],
    ['Acesso dos responsáveis', 'Autenticação por ponto para a área de entregas.'],
    ['Capa final do S01', 'Candidata com selo à direita (em uso) ou aprovada v01.'],
    ['Textos jurídicos', 'Termos e privacidade finais, incluindo levantamento e partilha mínima com o ponto.'],
    ['Edição inglesa do S01', 'Título EN e uso da edição inglesa no canal Amazon.'],
    ['Questionário em PT-BR', 'Manter ou adaptar para PT-PT, sem mudar perguntas nem pesos.'],
  ];

  R.changes = [
    'Versão v02 em pasta nova; a v01 fica intacta.',
    'País de compra visível e alterável (cabeçalho, menu, junto das ofertas e nos formulários), independente do idioma e sem localização do dispositivo.',
    'Pré-venda só em Portugal, com escolha de igreja antes de pagar; removidos morada, portes, “Envio” e promessas de correio.',
    'Amazon só fora de Portugal e só com destino; nenhuma menção Amazon no percurso Portugal.',
    'Interesse gratuito: em Portugal com igreja preferida opcional; fora de Portugal passa a “Receber novidades no meu país”.',
    'Novos modelos P18 (campanha), P19 (acompanhamento privado) e P20 (entrega restrita).',
    'Origem da divulgação separada do local de levantamento em todo o percurso.',
    'Miniaturas de P02 refeitas (sem botão dentro de botão; estados separados).',
    'Leitor móvel abre em modo página; passos da compra estáveis no telemóvel.',
    'Rótulos simples: “Registar interesse — gratuito”, “Comprar em pré-venda”, “Escolher igreja”, “Acompanhar pedido”.',
    'Marcações “a confirmar” podem ser recolhidas na barra de revisão para avaliar a dobra pública.',
    'v03 · Fonte única de pedidos simulados: o pedido criado na pré-venda é o mesmo no prestador, em P07, P19 e P20; referências e códigos únicos.',
    'v03 · Área de entregas com sessão simulada por ponto (A ou B), escolhida só no painel de revisão.',
    'v03 · Campanha da igreja: bloco e instruções de levantamento só com Portugal; fora de Portugal a igreja aparece apenas como origem; sem país, pede-se o país antes.',
    'v03 · Barra de revisão identifica a versão correta.',
  ];

  R.scenarios = [
    ['v03 · Campanha A → interesse → compra → levantamento B', 'p18', { c: 'igreja-exemplo', pais: 'PT' }, 'Mesmo nome, quantidade, igreja e referência até à entrega pela sessão B.'],
    ['v03 · Pedido em foco pronto', 'p19', { st: 'ready' }, 'Código do próprio pedido.'],
    ['v03 · Sessão A com código de outro ponto', 'p20', { st: 'other' }, '“Outro ponto”, sem dados nem ação.'],
    ['v03 · Campanha + Brasil sem levantamento', 'p18', { c: 'igreja-exemplo', pais: 'BR' }, 'Igreja só como origem; Amazon, novidades e ajuda.'],
    ['v03 · Campanha sem país', 'p18', { c: 'igreja-exemplo', pais: 'none' }, 'Pede o país antes da oferta de levantamento.'],
    ['Português + Brasil', 'p01', { pais: 'BR' }, 'Compra Amazon do S01; sem checkout NerLev.'],
    ['Inglês + Portugal', 'p02', { locale: 'en', pais: 'PT' }, 'Oferta local e igrejas; sem Amazon.'],
    ['País por escolher', 'p02', { pais: 'none' }, 'História e amostra livres; oferta pede o país.'],
    ['Campanha + país internacional', 'p18', { c: 'igreja-exemplo', pais: 'BR' }, 'Sem pré-venda local.'],
    ['Campanha ativa (Portugal)', 'p18', { c: 'igreja-exemplo', pais: 'PT' }, 'Igreja sugerida; confirma-se antes de pagar.'],
    ['Origem A + levantamento B', 'p05', { st: 'originab' }, 'Origem conservada e ponto B no resumo.'],
    ['Igreja ainda não participante', 'p04', { st: 'notlisted', pais: 'PT' }, 'Interesse gratuito; não cria ponto.'],
    ['Link direto para a pré-venda sem país', 'p05', { st: 'unset' }, 'Pede o país; não avança.'],
    ['Pré-venda sem igreja escolhida', 'p05', { st: 'nopoint' }, 'Erro no ponto; não avança.'],
    ['Ponto suspenso antes de pagar', 'p05', { st: 'suspended' }, 'Escolher outro ou registar interesse.'],
    ['Sem pontos ativos', 'p05', { st: 'nopoints' }, 'Interesse gratuito em vez de pagamento.'],
    ['Mudar de país durante a compra', 'p05', { st: 'intl' }, 'Bloqueia, guarda os dados, não converte.'],
    ['Interesse convertido em compra', 'p05', { st: 'frominterest' }, 'Sem somar quantidades.'],
    ['Pagamento pendente', 'p19', { st: 'pending' }, 'Não autoriza entrega.'],
    ['Pago, sem livros no ponto', 'p19', { st: 'paid' }, 'Sem código de levantamento.'],
    ['Pedido pronto', 'p19', { st: 'ready' }, 'Código e instruções.'],
    ['Entrega pela igreja', 'p20', { st: 'ready' }, 'Conferência e baixa única.'],
    ['Já entregue', 'p20', { st: 'already' }, 'Impede nova entrega.'],
    ['Pago mas não pronto (igreja)', 'p20', { st: 'production' }, 'Impede entrega.'],
    ['Fim da amostra · Portugal', 'p03', { st: 'end', pais: 'PT' }, 'Interesse e pré-venda locais.'],
    ['Fim da amostra · Brasil', 'p03', { st: 'end', pais: 'BR' }, 'Amazon e novidades no país.'],
    ['Miniaturas com falha', 'p02', { st: 'error' }, 'Estados separados; 3 itens alinhados.'],
  ];

  /* ---------- Barra superior ---------- */
  NL.proto = {};
  NL.proto.strip = function () {
    const name = NL.protoIds.includes(S.page) ? ({ telas: 'Índice de telas', componentes: 'Componentes', pranchas: 'Pranchas', revisao: 'Decisões pendentes' })[S.page] : NL.locales.pt.t.pageNames[S.page];
    const code = NL.protoIds.includes(S.page) ? '—' : S.page === 'checkout' ? 'P05b' : S.page.toUpperCase();
    const seg = (label, act, opts) => '<span class="pseg__label">' + label + '</span><span class="pseg">' + opts.map(([v, l, on]) => '<button class="pbtn" type="button" data-act="' + act + '" data-v="' + v + '" aria-pressed="' + on + '">' + l + '</button>').join('') + '</span>';
    return (
      '<div class="proto-strip" role="region" aria-label="Barra do protótipo"><div class="wrap proto-strip__in">' +
      '<span class="proto-strip__tag">Protótipo v04</span>' +
      '<span class="proto-strip__page">' + code + ' · ' + esc(name) + '</span>' +
      '<span class="proto-strip__route">' + esc(NL.protoIds.includes(S.page) ? '' : NL.publicRoute(S.page)) + '</span>' +
      '<span class="proto-strip__ctl">' +
      seg('Idioma', 'proto-locale', NL.activeLocales().map((c) => [c, NL.locales[c].meta.short, S.locale === c])) +
      seg('País', 'proto-country', [['none', '—', !S.country], ['PT', 'PT', S.country === 'PT'], ['BR', 'BR', S.country === 'BR'], ['GB', 'GB', S.country === 'GB']]) +
      seg('Pré-venda', 'proto-presale', [['open', 'Aberta', S.presale === 'open'], ['closed', 'Fechada', S.presale === 'closed']]) +
      '<a class="pbtn" href="' + NL.href('telas') + '">Telas</a>' +
      '<a class="pbtn" href="' + NL.href('pranchas', { p: NL.protoIds.includes(S.page) ? 'p01' : S.page }) + '">Pranchas</a>' +
      '<button class="pbtn" type="button" data-act="drawer-open" aria-expanded="' + S.drawerOpen + '" aria-controls="drawer">Notas e estados</button>' +
      '</span></div></div>'
    );
  };
  NL.proto.tab = () => '<button class="proto-tab" type="button" data-act="drawer-open" aria-controls="drawer">Notas e estados</button>';

  /* ---------- Painel de observações ---------- */
  NL.proto.drawer = function () {
    const r = R.pages[S.page] || { states: [], notes: [], pending: [] };
    const curSt = NL._route && NL._route.st;
    const list = (arr, cls) => (arr.length ? '<ul class="' + (cls || '') + '">' + arr.map((x) => '<li>' + x + '</li>').join('') + '</ul>' : '<p style="color:var(--pt-muted)">—</p>');
    const tog = (label, act, on) => '<button class="pbtn" type="button" data-act="' + act + '" aria-pressed="' + on + '">' + label + '</button>';
    return (
      '<aside class="proto-drawer" id="drawer" role="dialog" aria-modal="false" aria-labelledby="drawer-h" data-trap>' +
      '<div class="proto-drawer__head"><h2 id="drawer-h">' + (NL.protoIds.includes(S.page) ? 'Protótipo' : (S.page === 'checkout' ? 'P05b' : S.page.toUpperCase()) + ' · ' + esc(NL.locales.pt.t.pageNames[S.page])) + '</h2>' +
      '<button class="pbtn" type="button" data-act="drawer-close">Fechar</button></div>' +
      '<div class="proto-drawer__body">' +
      (NL.protoIds.includes(S.page) ? '' :
        '<section><h3>Rota proposta</h3><dl class="proto-kv">' + NL.activeLocales().map((c) => '<dt>' + c.toUpperCase() + '</dt><dd>' + esc(NL.publicRoute(S.page, c)) + '</dd>').join('') + '</dl></section>' +
        '<section><h3>Estados desta tela</h3><div class="proto-states">' +
        (r.states.length ? r.states.map(([id, label]) => '<a class="pbtn" href="' + NL.href(S.page, { st: id }) + '"' + (curSt === id ? ' aria-pressed="true"' : '') + '>' + label + '</a>').join('') : '<p style="color:var(--pt-muted)">Sem variações próprias.</p>') +
        '</div></section>') +
      '<section><h3>Simulação</h3><div class="proto-states">' +
      tog('Pré-venda aberta', 'proto-presale-toggle', S.presale === 'open') +
      tog('Destinos Amazon conferidos (demo)', 'proto-amazon', S.amazonCheck === 'demo') +
      tog('Incluir pontos fictícios de teste', 'proto-demo-points', S.demoPoints) +
      tog('Sem pontos ativos', 'proto-points', S.noPoints) +
      tog('Marcações “a confirmar” visíveis', 'proto-tbd', S.tbdVisible) +
      tog('Simular falha de rede', 'proto-net', S.net === 'fail') +
      tog('Imagens a carregar', 'proto-imgsim', S.imgsim === 'loading') +
      '<button class="pbtn" type="button" data-act="proto-cookies-reset">Mostrar aviso de cookies</button>' +
      '</div></section>' +
      (S.page === 'p20' ? '<section><h3>Sessão da área de entregas (simulação)</h3><p class="proto-note">Representa um responsável autorizado de um único ponto. Não existe seletor público de pontos.</p><div class="proto-states" style="margin-top:8px">' +
        ['ex-a', 'ex-b'].map((p) => '<button class="pbtn" type="button" data-act="proto-staff" data-v="' + p + '" aria-pressed="' + (S.staffPoint === p) + '">' + esc(NL.staff[p].name) + ' · ' + esc(NL.points[p].name.split(' — ')[0]) + '</button>').join('') + '</div></section>' : '') +
      (['p05', 'checkout', 'p07', 'p19', 'p20'].includes(S.page) ? '<section><h3>Pedidos simulados (fonte única)</h3><ul>' +
        Object.values(NL.orders.all).map((o) => '<li><strong>' + o.ref + '</strong> · ' + o.code + ' · ' + esc(o.name) + ' · ' + o.qty + ' · ' + esc(NL.points[o.point].name.split(' — ')[0]) + ' · ' + o.pay + '/' + o.stage + (NL.orders.cur() === o ? ' · <em>em foco</em>' : '') + '</li>').join('') +
        '</ul><div class="proto-states" style="margin-top:8px"><button class="pbtn" type="button" data-act="proto-orders-reset">Repor pedidos</button></div></section>' : '') +
      (NL.protoIds.includes(S.page) ? '' :
        '<section><h3>Decisões de design</h3>' + list(r.notes) + '</section>' +
        '<section><h3>Conteúdo a confirmar</h3>' + list(r.pending, 'is-pending') + '</section>') +
      '<section><h3>Capa · decisão pendente</h3><div class="proto-covers">' +
      '<figure><img src="' + NL.books.s01.cover.sm + '" alt="Capa candidata, selo à direita"><figcaption>Candidata · selo à direita · em uso no protótipo</figcaption></figure>' +
      '<figure><img src="' + NL.assets.coverApproved + '" alt="Capa aprovada v01, selo à esquerda"><figcaption>Aprovada v01 · selo à esquerda · referência</figcaption></figure></div></section>' +
      '<section><h3>Ir para</h3><div class="proto-states"><a class="pbtn" href="' + NL.href('telas') + '">Índice de telas</a><a class="pbtn" href="' + NL.href('componentes') + '">Componentes</a>' +
      '<a class="pbtn" href="' + NL.href('revisao') + '">Decisões pendentes</a><a class="pbtn" href="' + NL.href('pranchas', { p: NL.protoIds.includes(S.page) ? 'p01' : S.page }) + '">Pranchas desta tela</a></div></section>' +
      '</div></aside>'
    );
  };

  /* ---------- Páginas do protótipo ---------- */
  const order = ['p01', 'p02', 'p03', 'p04', 'p05', 'checkout', 'p06', 'p07', 'p08', 'p09', 'p10', 'p11', 'p12', 'p13', 'p14', 'p15', 'p16', 'p17', 'p18', 'p19', 'p20'];
  const loteName = { 1: 'Primeiro lote', 2: 'Segundo lote', 3: 'Continuidade', 4: 'v02 · Igrejas e levantamento' };
  const protoShell = (title, lead, body) =>
    '<div class="proto-page"><div class="wrap" style="padding-block:32px 64px;display:flex;flex-direction:column;gap:24px"><div class="stack stack--sm"><h1>' + title + '</h1>' + (lead ? '<p class="lead">' + lead + '</p>' : '') + '</div>' + body + '</div></div>';

  NL.pages.telas = {
    chrome: { header: 'none', footer: 'none' },
    render() {
      const card = (id) => {
        const r = R.pages[id];
        const code = id === 'checkout' ? 'P05b' : id.toUpperCase();
        return '<article class="proto-card"><span class="proto-card__id">' + code + ' · ' + esc(NL.publicRoute(id, 'pt')) + '</span>' +
          '<h3><a href="' + NL.href(id) + '">' + esc(NL.locales.pt.t.pageNames[id]) + '</a></h3><span class="proto-tag proto-tag--l' + r.lote + '">' + loteName[r.lote] + '</span>' +
          (r.states.length ? '<div class="proto-states">' + r.states.map(([s, l]) => '<a class="pbtn" href="' + NL.href(id, { st: s }) + '">' + l + '</a>').join('') + '</div>' : '') +
          '<p style="font-size:13px"><a href="' + NL.href('pranchas', { p: id }) + '">Ver pranchas 1440 · 390 · 360</a></p></article>';
      };
      const flows = [
        ['Descoberta', 'p01 → p02 → p03'], ['Interesse gratuito', 'p02 → p04 → p06'], ['Compra antecipada', 'p02 → p05 → prestador → p07'],
        ['Pré-venda fechada', 'p02 → aviso → p04'], ['Instituição', 'p02 → p11 → confirmação'], ['Dúvida', 'reserva → p12 → regresso'],
        ['Outro título', 'p08 → p09 → Amazon'], ['Questionário', 'p15 → p16'],
      ];
      return protoShell('NerLev · Natal de Davi — índice de telas',
        'Protótipo navegável P01–P17 em ' + NL.activeLocales().map((c) => NL.locales[c].meta.label).join(' e ') + '. Use a barra superior para trocar idioma e estado da pré-venda; “Notas e estados” abre as observações de cada tela.',
        '<section class="stack"><h2>Percursos</h2><div class="proto-grid">' + flows.map(([n, f]) => '<div class="proto-card"><h3>' + n + '</h3><p style="font-family:ui-monospace,Consolas,monospace;font-size:12px;color:#4A525C">' + f + '</p></div>').join('') + '</div></section>' +
        '<section class="stack"><h2>Cenários de validação (v04)</h2><div class="proto-grid">' + R.scenarios.map(([n, pid, o, exp]) => '<div class="proto-card"><h3><a href="' + NL.href(pid, Object.assign({ locale: 'pt' }, o)) + '">' + n + '</a></h3><p style="font-size:13px;color:#4A525C">' + exp + '</p></div>').join('') + '</div></section>' +
        [1, 2, 3, 4].map((l) => '<section class="stack"><h2>' + loteName[l] + '</h2><div class="proto-grid">' + order.filter((id) => R.pages[id].lote === l).map(card).join('') + '</div></section>').join('') +
        '<section class="stack"><h2>Também</h2><div class="proto-states"><a class="pbtn" href="' + NL.href('componentes') + '">Biblioteca de componentes</a><a class="pbtn" href="' + NL.href('revisao') + '">Decisões pendentes e alterações</a></div></section>');
    },
  };

  NL.pages.revisao = {
    chrome: { header: 'none', footer: 'none' },
    render() {
      return protoShell('Decisões pendentes e alterações propostas', 'Conteúdo reservado na composição sem inventar valores. A aprovação final é do utilizador.',
        '<section class="stack"><h2>Decisões pendentes</h2><ol class="decisions">' + R.pending.map(([h, d]) => '<li><div><strong>' + h + '</strong><span>' + d + '</span></div></li>').join('') + '</ol></section>' +
        '<section class="stack"><h2>Alterações em relação ao brief</h2><ol class="decisions">' + R.changes.map((c) => '<li><div><span>' + c + '</span></div></li>').join('') + '</ol></section>' +
        '<section class="stack"><h2>Capa</h2><div class="proto-covers" style="max-width:520px">' +
        '<figure><img src="' + NL.books.s01.cover.sm + '" alt="Capa candidata, selo à direita"><figcaption>Candidata · selo à direita · em uso</figcaption></figure>' +
        '<figure><img src="' + NL.assets.coverApproved + '" alt="Capa aprovada v01, selo à esquerda"><figcaption>Aprovada v01 · selo à esquerda</figcaption></figure></div></section>');
    },
  };

  NL.pages.pranchas = {
    chrome: { header: 'none', footer: 'none' },
    render() {
      const q = NL._route || {};
      const pid = order.includes(q.p) ? q.p : 'p01';
      const base = location.href.split('#')[0];
      const frame = (w, h, scale, label) => {
        const src = base + NL.href(pid, { frame: true, st: q.st || undefined });
        return '<div class="frame"><span class="frame__cap">' + label + '</span><div class="frame__box" style="width:' + Math.round(w * scale) + 'px;height:' + Math.round(h * scale) + 'px">' +
          '<iframe title="' + label + '" src="' + esc(src) + '" width="' + w + '" height="' + h + '" style="width:' + w + 'px;height:' + h + 'px;transform:scale(' + scale + ')" loading="lazy"></iframe></div></div>';
      };
      return protoShell('Pranchas · ' + (pid === 'checkout' ? 'P05b' : pid.toUpperCase()) + ' ' + esc(NL.locales.pt.t.pageNames[pid]),
        'Mesma tela em 1440, 390 e 360 px, no idioma ativo (' + NL.loc().meta.label + '). Cada moldura rola por dentro.',
        '<div class="proto-states">' + order.map((id) => '<a class="pbtn" href="' + NL.href('pranchas', { p: id }) + '"' + (id === pid ? ' aria-pressed="true"' : '') + '>' + (id === 'checkout' ? 'P05b' : id.toUpperCase()) + '</a>').join('') + '</div>' +
        '<div class="frames">' + frame(1440, 1600, 0.5, 'Desktop 1440') + frame(390, 844, 0.95, 'Telemóvel 390') + frame(360, 780, 0.95, 'Telemóvel 360') + '</div>' +
        '<p><a class="pbtn" href="' + NL.href(pid) + '">Abrir a tela</a></p>');
    },
  };

  NL.pages.componentes = {
    chrome: { header: 'none', footer: 'none' },
    render() {
      const item = (cap, html, style) => '<div class="kit__item"' + (style ? ' style="' + style + '"' : '') + '><span class="kit__cap">' + cap + '</span>' + html + '</div>';
      const sec = (title, inner) => '<section class="kit__sec"><h2>' + title + '</h2><div class="kit__board">' + inner + '</div></section>';
      const btns = '<div class="kit__row">' +
        item('Primário', '<a class="btn btn--primary" href="' + NL.href('p02') + '">' + t('common.knowBook') + '</a>') +
        item('Secundário', '<a class="btn btn--secondary" href="' + NL.href('p03') + '">' + ic('book') + t('common.readSample') + '</a>') +
        item('Textual', '<a class="link-btn" href="' + NL.href('p12') + '">' + t('common.help') + ic('arrow-right') + '</a>') +
        item('Foco de teclado', '<a class="btn btn--primary force-focus" href="' + NL.href('p04') + '">' + t('common.reserveFree') + '</a>') +
        item('Envio em curso', U.submitBtn('', t('p04.submitting'), true)) +
        item('Indisponível por condição', '<button class="btn btn--primary" type="button" disabled>' + t('common.buyPresale') + '</button><span class="small muted">' + t('options.closed.status') + '</span>') +
        '</div><div class="kit__row" style="background:var(--wine);padding:20px;border-radius:12px">' +
        item('<span style="color:#E8C57A">Sobre vinho</span>', '<a class="btn btn--gold" href="' + NL.href('p03') + '">' + t('common.readSample') + '</a>') +
        item('<span style="color:#E8C57A">Fantasma claro</span>', '<a class="btn btn--ghost-light" href="' + NL.href('p02', { sec: 'reservas' }) + '">' + t('common.seeOptions') + '</a>') + '</div>';
      const fields = '<div class="form-grid" style="max-width:820px">' +
        U.field({ id: 'k1', model: 'kit.a', label: t('p04.name'), opt: true, hint: t('p04.nameHint'), value: '' }) +
        U.field({ id: 'k2', model: 'kit.b', label: t('common.email'), req: true, value: 'familia@example.com', type: 'email' }) +
        U.field({ id: 'k3', model: 'kit.c', label: t('common.email'), req: true, value: 'familia@example', type: 'email', err: t('p04.errEmail') }) +
        U.field({ id: 'k4', model: 'kit.d', label: t('common.country'), req: true, type: 'select', value: 'PT', options: t('p04.countries') }) +
        U.stepper({ id: 'k5', model: 'kit.e', label: t('p04.qty'), value: 2, dec: t('p04.qtyDec'), inc: t('p04.qtyInc') }) +
        U.stepper({ id: 'k6', model: 'kit.f', label: t('p04.qty'), value: 0, err: t('p04.errQty'), dec: t('p04.qtyDec'), inc: t('p04.qtyInc') }) +
        '<div class="span-2">' + U.check({ id: 'k7', model: 'kit.g', label: t('common.newsletterLabel'), hint: t('common.newsletterHint'), opt: true, value: false }) + '</div>' +
        '<div class="span-2">' + U.errorSummary({ email: t('p04.errEmailEmpty'), qty: t('p04.errQty') }, { email: 'k3', qty: 'k6' }) + '</div></div>';
      const notices = '<div class="stack" style="max-width:720px">' + U.notice('info', '', t('p02.printNote')) + U.notice('error', '', t('p04.netError')) +
        U.notice('success', '', t('p06.emailSent', { e: 'f•••@example.com' })) + U.notice('warn', t('p04.duplicateTitle'), t('p04.duplicate')) +
        '<p class="honest">' + ic('info') + '<span>' + t('p04.honest') + '</span></p></div>';
      const states = '<div class="kit__row">' + ['confirming', 'confirmed', 'pending', 'cancelled', 'failed', 'unknown'].map((k) => {
        const look = { confirming: ['wait', 'hourglass'], confirmed: ['ok', 'check'], pending: ['pending', 'clock'], cancelled: ['neutral', 'x-circle'], failed: ['error', 'alert'], unknown: ['neutral', 'help'] }[k];
        return '<div class="status status--' + look[0] + '" style="width:200px"><span class="status__icon">' + ic(look[1]) + '</span><span class="status__label">' + t('p07.states.' + k + '.label') + '</span><p style="font-family:var(--f-display);color:var(--blue);font-size:1.05rem;line-height:1.3">' + t('p07.states.' + k + '.title') + '</p></div>';
      }).join('') + '</div>';
      const chips = '<div class="kit__row">' + U.s01Status() + '<span class="chip chip--interest">' + ic('heart') + t('book.statusInterest') + '</span><span class="chip chip--amazon">' + ic('external') + t('book.statusAmazon') + '</span><span class="chip chip--prep">' + t('book.statusPrep') + '</span><span class="chip chip--free">' + t('options.free.tag') + '</span>' + U.tbd('Portes') + '</div>';
      const prep = '<article class="bcard"><div class="cover-ph">Capa ainda não aprovada · sem capa inventada</div><div class="bcard__body"><span class="bcard__meta">' + t('book.collection') + '</span><h3 class="bcard__title">' + U.tbd('Título') + '</h3><p>' + U.tbd('Descrição') + '</p><div class="bcard__foot"><span class="chip chip--prep">' + t('book.statusPrep') + '</span></div></div></article>';
      const cards = '<div class="cards2">' + U.bookCard('s01') + U.bookCard('b01') + prep + '</div>';
      const progress = '<div class="split" style="align-items:start"><div class="kit__item"><span class="kit__cap">Progresso · não definido (omissão)</span><p class="small muted">Componente oculto; a página mostra só a explicação da tiragem.</p></div>' +
        '<div class="kit__item"><span class="kit__cap">Progresso · autorizado (estrutura)</span><div class="progress-card"><h3>' + t('p02.progressTitle') + '</h3><p>' + t('p02.progressLine', { v: U.tbd('€'), m: U.tbd('€') }) + '</p><div class="progress-bar"><span></span></div><p class="small muted">' + t('p02.progressNote') + '</p></div></div></div>';
      const reader = '<div class="kit__row">' +
        item('Imagem a carregar', '<div data-imgsim="loading" style="width:300px">' + U.media(NL.sample[0].img.sm, '', { cls: 'spread__img', w: 1200, h: 609 }) + '</div>') +
        item('Falha de imagem', '<div data-imgsim="error" style="width:300px">' + U.media(NL.sample[0].img.sm, '', { cls: 'spread__img', w: 1200, h: 609 }) + '</div>') +
        item('Controlos', '<div class="seg" role="group"><button type="button" aria-pressed="true">' + ic('spread') + t('p03.modeSpread') + '</button><button type="button" aria-pressed="false">' + ic('page') + t('p03.modePage') + '</button></div>') + '</div>';
      return protoShell('Biblioteca de componentes', 'Componentes reutilizáveis e variações de estado, no idioma ativo (' + NL.loc().meta.label + ').',
        '<div class="kit">' +
        sec('Cabeçalho e rodapé', '<div style="border:1px solid var(--line);border-radius:12px;overflow:hidden">' + U.header() + '</div><p class="small muted">Telemóvel: logo + Reservar + Menu (ver P01 com o estado “Menu móvel aberto”). Leitor: cabeçalho próprio com “Voltar ao livro”.</p>' +
          '<div style="border:1px solid var(--line);border-radius:12px;overflow:hidden">' + U.footer() + '</div><div style="border:1px solid var(--line);border-radius:12px;overflow:hidden">' + U.footerCompact() + '</div>') +
        sec('Botões e ligações', btns) +
        sec('Cartão de livro', cards) +
        sec('Opções de reserva', U.options() + '<p class="small muted">A variante fechada aparece com “Pré-venda: Fechada” na barra superior.</p>') +
        sec('Campos', fields) +
        sec('Avisos', notices) +
        sec('Estado de pagamento', states) +
        sec('Chips de estado e conteúdo a confirmar', chips) +
        sec('Resumo de escolha', '<div style="max-width:380px"><div class="summary">' + U.summaryBook() + '<dl class="dl"><div><dt>' + t('p05.sumUnit') + '</dt><dd>' + NL.money(10) + '</dd></div><div><dt>' + t('p05.sumQty') + '</dt><dd>2</dd></div><div><dt>' + t('pickup.method') + '</dt><dd>' + NL.points['ex-a'].name + '</dd></div><div class="dl__total"><dt>' + t('p05.sumTotal') + '</dt><dd>' + NL.money(20) + '</dd></div></dl><p class="before">' + t('pickup.before', { q: U.plural('common.copies', 2), p: NL.points['ex-a'].name }) + '</p></div></div>') +
        sec('País de compra e oferta', '<div class="stack">' + U.countryBar('kit-cb') + U.synth() + '<p class="small muted">' + t('market.noPost') + '</p>' + U.pointCard('ex-a', { full: true }) + U.pointCard('ex-c') + '</div>') +
        sec('Linha do tempo da tiragem', U.timeline(1)) +
        sec('Progresso da campanha', progress) +
        sec('Leitor', reader) +
        sec('FAQ', U.faq(['diff', 'days'])) +
        sec('Cookies', '<div style="position:relative;min-height:240px">' + U.cookieBanner().replace('class="cookie"', 'class="cookie" style="position:static;margin:0"') + '</div><p><button class="btn btn--secondary btn--sm" type="button" data-act="cookie-open">' + t('cookie.dialogTitle') + '</button></p>') +
        '</div>');
    },
  };
})();

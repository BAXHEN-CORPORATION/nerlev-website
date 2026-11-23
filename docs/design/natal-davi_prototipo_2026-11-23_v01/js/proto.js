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
      notes: ['Linha de marca acima do hero: a NerLev é percebida antes da coleção e do lançamento.', 'Livro em perspetiva simples sobre um arco vinho (eco da janela da igreja da dupla 1); a capa não é cortada nem sobreposta.', 'Sem carrossel nem vídeo automático: a dupla 1 aparece inteira.'],
      pending: ['Capa final (candidata com selo à direita em uso).'] },
    p02: { lote: 1, states: [['default', 'Padrão'], ['progress', 'Progresso autorizado (estrutura)'], ['loading', 'Imagens a carregar']],
      notes: ['Hero em vinho só nesta página; o resto da página volta ao creme.', 'Ficha rápida fora da capa, logo abaixo do hero.', 'Comparação em tabela no desktop; no telemóvel as modalidades empilham com títulos completos.', 'Barra fixa móvel “Amostra / Reservar”: some sobre o hero, a secção de reservas e o rodapé; “Reservar” leva às opções, não escolhe pagamento.', 'Progresso da campanha oculto por omissão; a variante “autorizado” mostra só a estrutura, sem números.'],
      pending: ['Regiões de entrega, portes e janela completa de entrega.', 'Publicação do progresso (meta completa, medição, data).', 'Condições de cancelamento/reembolso.'] },
    p03: { lote: 1, states: [['default', 'Dupla 1'], ['page', 'Modo página (telemóvel)'], ['text', 'Modo texto'], ['zoom', 'Ampliado'], ['end', 'Fim da amostra'], ['loading', 'Imagem a carregar'], ['error', 'Falha de imagem']],
      notes: ['Desktop: dupla inteira, setas do teclado, “Ampliar” com três níveis.', 'Telemóvel: “Dupla” ou “Página”. O modo página desliza dentro da dupla em vez de cortar no vinco, porque Papai e Davi atravessam o centro nas duplas 1 e 2.', 'Transcrição literal por página (pontuação como na arte final), com lang pt-BR.', 'Sem avanço automático. Deslizar é adicional aos botões.'],
      pending: ['Recorte da amostra (duplas 1–3, páginas 4–9).', 'Pontuação: o roteiro v09 usa travessões; a arte final usa aspas. A transcrição segue a arte.', '“Descarregar a amostra” só com PDF parcial aprovado (não incluído).'] },
    p04: { lote: 1, states: [['empty', 'Vazio'], ['filled', 'Preenchido'], ['email', 'Email inválido'], ['qty', 'Quantidade inválida'], ['errors', 'Vários erros (resumo)'], ['submitting', 'A registar'], ['duplicate', 'Duplicado reconhecido'], ['network', 'Falha de rede']],
      notes: ['Conclui-se sem nome, telefone, morada, dados de criança ou marketing.', 'Resumo lateral no desktop; no telemóvel só livro e “€0,00” antes dos campos.', 'Envio bloqueia duplo clique e mantém os dados. Experimente “Simular falha de rede” no painel.', 'O mesmo email registado duas vezes na sessão mostra o estado “duplicado”.'],
      pending: ['Lista de países e mensagem para fora de Portugal.', 'Regra exata de deduplicação (implementação).'] },
    p05: { lote: 1, states: [['filled', 'Preenchido'], ['qty', 'Quantidade inválida'], ['terms', 'Termos não aceites'], ['creating', 'A preparar pagamento'], ['network', 'Falha de transição'], ['cancelled', 'Regresso de cancelamento'], ['closed', 'Pré-venda fechada'], ['open', 'Pré-venda aberta']],
      notes: ['Percurso Escolha → Pagamento → Confirmação.', 'Subtotal acompanha a quantidade; portes e total ficam para o passo hospedado, antes de pagar.', 'Aceitação das condições separada das novidades (desmarcadas).', 'Variante fechada sem botão de pagamento: “Quero ser avisado” leva à reserva gratuita.'],
      pending: ['Preço final (referência €10), impostos e portes.', 'Prestador, titular da cobrança, identificação do vendedor e contacto.', 'Modelo da campanha, meta, prazo e regra se não produzir.', 'Janela de produção/expedição/receção.'] },
    checkout: { lote: 1, states: [],
      notes: ['Transição anotada: não é um ecrã da NerLev. Não há formulário de cartão.', 'Os botões simulam o regresso do prestador para mostrar os estados de P07.'], pending: ['Escolha da plataforma de pagamentos.'] },
    p06: { lote: 1, states: [['confirmed', 'Registo confirmado'], ['processing', 'Email em processamento'], ['emailfail', 'Email não enviado'], ['invalid', 'Referência inválida']],
      notes: ['“Nenhum pagamento foi efetuado” junto ao resumo.', 'Partilha copia a página do livro, nunca esta URL pessoal.', 'A expressão “pagamento confirmado” não aparece neste modelo.'],
      pending: ['Comunicação aos interessados (aviso de abertura da pré-venda por email).'] },
    p07: { lote: 1, states: [['confirming', 'A confirmar'], ['confirmed', 'Confirmado'], ['pending', 'Pendente'], ['cancelled', 'Cancelado'], ['failed', 'Falhou'], ['unknown', 'Desconhecido']],
      notes: ['O regresso do prestador abre sempre em “A confirmar”; “Atualizar estado” simula a confirmação do servidor.', 'Cor + ícone + texto em cada estado.', '“Pago” não significa “enviado”: mostra a etapa atual da tiragem.'],
      pending: ['Instruções do método pendente (depende do prestador).', 'Resumo permitido do método de pagamento.'] },
    p08: { lote: 2, states: [['default', 'Padrão'], ['newsok', 'Novidades subscritas']],
      notes: ['Um único componente de cartão. Estados: Em pré-venda / Reserva de interesse (pré-venda fechada) / Na Amazon / Em preparação.', 'Sem filtros nem pesquisa com dois títulos.', 'B02 fica fora até haver estado editorial atualizado.'],
      pending: ['Estado do S01 com pré-venda fechada (“Reserva de interesse”).'] },
    p09: { lote: 2, states: [['amazon', 'Link Amazon'], ['nochannel', 'Sem canal confirmado']],
      notes: ['Modelo evergreen: sem linguagem de Natal, sem contador do S01, sem preço copiado.', 'Saída para a Amazon anunciada antes do clique.'],
      pending: ['Sinopse, formato, páginas e referência etária do B01.', 'Capa EN do B01 (cover.en.webp não está no pacote).'] },
    p10: { lote: 2, states: [['default', 'Padrão'], ['midwives', 'Com secção das parteiras']],
      notes: ['Visão futura com estágio explícito (“Em estudo”, “Intenção”); sem mapa, contadores ou doações.', 'Origem do nome usa o texto institucional do documento de identidade.'],
      pending: ['Redação da secção das parteiras (oculta por omissão).', 'Texto “Porque a NerLev existe” (proposta).'] },
    p11: { lote: 2, states: [['empty', 'Vazio'], ['filled', 'Preenchido'], ['errors', 'Erros'], ['submitting', 'A enviar'], ['network', 'Falha'], ['success', 'Pedido recebido']],
      notes: ['Sem denominação, documentos ou dados de crianças.', 'Sucesso confirma o pedido, não uma parceria nem preço.'], pending: ['Condições institucionais (referência €5 não é oferta universal).'] },
    p12: { lote: 2, states: [['empty', 'Vazio'], ['errors', 'Erros'], ['submitting', 'A enviar'], ['network', 'Falha'], ['success', 'Mensagem recebida'], ['ref', 'Vindo de P07 com referência']],
      notes: ['Atalhos para os grupos de perguntas.', '“Voltar à sua reserva” aparece quando o visitante veio de P04/P05 (dados preservados).'], pending: ['Canal público de atendimento (sem inventar @nerlev.com).'] },
    p13: { lote: 2, states: [], notes: ['Coluna moderada, índice fixo no desktop e recolhível no telemóvel.', 'Ligações diretas da pré-venda (ex.: cancelamento).'], pending: ['Texto jurídico final, versão e data.'] },
    p14: { lote: 2, states: [['default', 'Padrão'], ['cookies', 'Painel de cookies aberto']],
      notes: ['Tabela “dados por finalidade” separa necessário de opcional.', 'Questionário distinto dos formulários de reserva.'], pending: ['Texto final; atualizar o texto atual do site (refere só o questionário).'] },
    p15: { lote: 3, states: [['intro', 'Entrada'], ['question', 'Pergunta'], ['answered', 'Resposta escolhida'], ['saving', 'A guardar'], ['error', 'Erro'], ['open', 'Perguntas abertas']],
      notes: ['Perguntas, opções e pesos copiados do site sem alterações (7 perguntas).', 'Uma pergunta de cada vez, rótulos completos, “Anterior/Seguinte”, teclado e leitor de ecrã.'],
      pending: ['O texto do questionário existente está em PT-BR; adaptar ou não para PT-PT.'] },
    p16: { lote: 3, states: [['valid', 'Com livro (medo → B01)'], ['nobook', 'Sem livro'], ['sending', 'Email a enviar'], ['sent', 'Email enviado'], ['emailfail', 'Registo com falha de email'], ['notfound', 'Não encontrado']],
      notes: ['Resultado completo antes de pedir email.', 'S01 numa faixa separada, sem dizer que foi indicado pelo resultado.', 'Respostas de demonstração quando se abre a página diretamente.'], pending: [] },
    p17: { lote: 3, states: [['notfound', 'Página não encontrada'], ['unavailable', 'Indisponibilidade'], ['image', 'Imagem indisponível'], ['invalid', 'Resultado pessoal inválido']],
      notes: ['Cada falha tem ação de recuperação e não afirma sucesso.'], pending: [] },
  };

  R.pending = [
    ['Capa final do S01', 'Candidata com selo à direita (em uso) ou aprovada v01 com selo à esquerda. Não se misturam no mesmo percurso.'],
    ['Recorte da amostra', 'Duplas 1–3 (páginas 4–9), sem o desfecho.'],
    ['Preço e portes', 'Preço final por exemplar (referência €10), impostos, portes, regiões de entrega e eventual recolha.'],
    ['Pagamentos e vendedor', 'Prestador, titular da cobrança, identificação do vendedor (NIF/morada) e contacto público.'],
    ['Modelo da campanha', 'Meta completa, prazo, regra se a produção não avançar, cancelamento e reembolso.'],
    ['Calendário', 'Marco da gráfica e janela completa de produção, expedição e receção. Nada promete entrega antes do Natal.'],
    ['Progresso público', 'Publicar ou não o financiamento do S01: meta completa, medição e data de atualização.'],
    ['Atendimento', 'Canal público (email/telefone). Nenhum endereço foi inventado.'],
    ['Emails operacionais', 'Aviso da abertura da pré-venda a quem fez reserva gratuita; confirmação de pagamento.'],
    ['Texto jurídico', 'Termos e privacidade finais; a página de privacidade atual precisa de refletir os novos percursos.'],
    ['Edição inglesa do S01', 'Título EN (o slug sugere “He Took My Place”), capa, amostra e canal. A interface EN mostra a edição portuguesa.'],
    ['Dados do B01', 'Sinopse, formato, páginas, referência etária; capa da edição inglesa. Na interface EN, o botão principal leva à edição portuguesa (capa mostrada) e a edição inglesa da Amazon.com fica como ligação secundária.'],
    ['Rotas por idioma', 'Proposta: segmentos traduzidos (/en/books, /en/pre-order). O site atual usa segmentos em português para todos os idiomas.'],
    ['Questionário em PT-BR', 'Manter o texto atual ou adaptar para PT-PT, sem mudar perguntas nem pesos.'],
    ['Secção das parteiras', 'Redação proposta na missão, oculta por omissão.'],
    ['Redes sociais', 'Destinos a fornecer; nenhum ícone de rede foi colocado.'],
    ['Pontuação da transcrição', 'Seguir a arte final (aspas) ou o roteiro v09 (travessões).'],
    ['Outros idiomas', 'ES e FR existem no site atual; ativar quando houver traduções e edições corretas.'],
  ];

  R.changes = [
    'Linha de marca NerLev acima do hero da home, para a marca-mãe vir antes da coleção.',
    'Vinho só no hero do S01, na faixa de resultado do questionário e em detalhes; azul nas faixas institucionais; rodapé claro para manter o logo original sem variante.',
    'Arco vinho com filete dourado atrás do livro (motivo da janela da igreja da dupla 1).',
    'Modo “Página” no telemóvel desliza dentro da dupla em vez de cortar no vinco, para não cortar personagens.',
    'Transcrição literal por página e com a pontuação da arte final.',
    'Ecrã do prestador representado como transição anotada, com simulação dos cinco regressos.',
    'P07 abre sempre em “A confirmar”; o estado confirmado só depois de “Atualizar estado”.',
    'S01 no catálogo com pré-venda fechada: “Reserva de interesse” (o brief lista três estados).',
    'Interface EN mostra a edição portuguesa com nota explícita; não há página S01 em inglês por inferência.',
    'Segmentos de rota traduzidos em EN como proposta.',
    'Referências de demonstração (R-DEMO, P-DEMO, I-DEMO, M-DEMO) e email familia@example.com identificam dados fictícios.',
  ];

  /* ---------- Barra superior ---------- */
  NL.proto = {};
  NL.proto.strip = function () {
    const name = NL.protoIds.includes(S.page) ? ({ telas: 'Índice de telas', componentes: 'Componentes', pranchas: 'Pranchas', revisao: 'Decisões pendentes' })[S.page] : NL.locales.pt.t.pageNames[S.page];
    const code = NL.protoIds.includes(S.page) ? '—' : S.page === 'checkout' ? 'P05b' : S.page.toUpperCase();
    const seg = (label, act, opts) => '<span class="pseg__label">' + label + '</span><span class="pseg">' + opts.map(([v, l, on]) => '<button class="pbtn" type="button" data-act="' + act + '" data-v="' + v + '" aria-pressed="' + on + '">' + l + '</button>').join('') + '</span>';
    return (
      '<div class="proto-strip" role="region" aria-label="Barra do protótipo"><div class="wrap proto-strip__in">' +
      '<span class="proto-strip__tag">Protótipo v01</span>' +
      '<span class="proto-strip__page">' + code + ' · ' + esc(name) + '</span>' +
      '<span class="proto-strip__route">' + esc(NL.protoIds.includes(S.page) ? '' : NL.publicRoute(S.page)) + '</span>' +
      '<span class="proto-strip__ctl">' +
      seg('Idioma', 'proto-locale', NL.activeLocales().map((c) => [c, NL.locales[c].meta.short, S.locale === c])) +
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
      tog('Simular falha de rede', 'proto-net', S.net === 'fail') +
      tog('Imagens a carregar', 'proto-imgsim', S.imgsim === 'loading') +
      '<button class="pbtn" type="button" data-act="proto-cookies-reset">Mostrar aviso de cookies</button>' +
      '</div></section>' +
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
  const order = ['p01', 'p02', 'p03', 'p04', 'p05', 'checkout', 'p06', 'p07', 'p08', 'p09', 'p10', 'p11', 'p12', 'p13', 'p14', 'p15', 'p16', 'p17'];
  const loteName = { 1: 'Primeiro lote', 2: 'Segundo lote', 3: 'Continuidade' };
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
        [1, 2, 3].map((l) => '<section class="stack"><h2>' + loteName[l] + '</h2><div class="proto-grid">' + order.filter((id) => R.pages[id].lote === l).map(card).join('') + '</div></section>').join('') +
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
        sec('Resumo de escolha', '<div style="max-width:380px"><div class="summary">' + U.summaryBook() + '<dl class="dl"><div><dt>' + t('p05.sumUnit') + '</dt><dd>' + NL.money(10) + '</dd></div><div><dt>' + t('p05.sumQty') + '</dt><dd>2</dd></div><div><dt>' + t('p05.sumSubtotal') + '</dt><dd>' + NL.money(20) + '</dd></div><div><dt>' + t('p05.sumShipping') + '</dt><dd>' + t('p05.sumShippingVal') + '</dd></div><div class="dl__total"><dt>' + t('p05.sumTotal') + '</dt><dd>' + t('p05.sumTotalVal') + '</dd></div></dl></div></div>') +
        sec('Linha do tempo da tiragem', U.timeline(1)) +
        sec('Progresso da campanha', progress) +
        sec('Leitor', reader) +
        sec('FAQ', U.faq(['diff', 'days'])) +
        sec('Cookies', '<div style="position:relative;min-height:240px">' + U.cookieBanner().replace('class="cookie"', 'class="cookie" style="position:static;margin:0"') + '</div><p><button class="btn btn--secondary btn--sm" type="button" data-act="cookie-open">' + t('cookie.dialogTitle') + '</button></p>') +
        '</div>');
    },
  };
})();

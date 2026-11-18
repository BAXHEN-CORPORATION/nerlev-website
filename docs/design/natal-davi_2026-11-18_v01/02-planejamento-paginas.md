# Planejamento de cada página do novo site NerLev

Data: 18 de novembro de 2026. Conteúdo e organização propostos para validação no Claude Design. A implementação começa depois da aprovação do usuário.

## Arquitetura e prioridade

A home apresenta a NerLev e destaca o lançamento. A página do Natal concentra a história, a amostra e a escolha de reserva. As duas modalidades têm formulários e confirmações próprios. A navegação de apoio permite conhecer o catálogo, a missão e as condições da operação.

As rotas abaixo são propostas de continuidade com o site existente. O link curto `/pt/natal` encaminha para a página principal do S01, sem criar uma segunda página com conteúdo duplicado. A identificação canônica do livro permanece independente do idioma.

| Modelo | Página                    | Rota proposta                                         | Lote de design |
| ------ | ------------------------- | ----------------------------------------------------- | -------------- |
| P01    | Início                    | `/pt`                                                 | Primeiro       |
| P02    | Natal de Davi             | `/pt/livros/he-took-my-place-davi`                    | Primeiro       |
| P03    | Amostra                   | `/pt/livros/he-took-my-place-davi/amostra`            | Primeiro       |
| P04    | Reserva gratuita          | `/pt/reservar`                                        | Primeiro       |
| P05    | Reserva paga              | `/pt/pre-venda`                                       | Primeiro       |
| P06    | Confirmação gratuita      | `/pt/reserva/confirmada`                              | Primeiro       |
| P07    | Resultado do pagamento    | `/pt/pagamento/resultado`                             | Primeiro       |
| P08    | Catálogo                  | `/pt/livros`                                          | Segundo        |
| P09    | Detalhe de outro livro    | Exemplo existente: `/pt/livros/when-i-am-afraid-davi` | Segundo        |
| P10    | Nossa missão              | `/pt/missao`                                          | Segundo        |
| P11    | Igrejas e parceiros       | `/pt/parceiros`                                       | Segundo        |
| P12    | Ajuda e contacto          | `/pt/ajuda`                                           | Segundo        |
| P13    | Termos e condições        | `/pt/termos`                                          | Segundo        |
| P14    | Privacidade               | `/pt/privacidade`                                     | Segundo        |
| P15    | Questionário              | `/pt/descobrir`                                       | Continuidade   |
| P16    | Resultado do questionário | `/pt/resultado/[sessao]`                              | Continuidade   |
| P17    | Erro e recuperação        | Página não encontrada e indisponibilidade             | Todos          |

P06, P07 e P16 são páginas de contexto pessoal, sem presença no menu ou em mecanismos de busca. Não criar área de utilizador, login, painel administrativo ou carrinho geral nesta fase. Páginas próprias de impacto, depoimentos e futuros lançamentos ficam para outra etapa; a missão pode apresentar a visão sem anunciar ações executadas.

## Estrutura comum

**Cabeçalho:** logo NerLev à esquerda; Natal de Davi, Livros, Nossa missão, Para igrejas, Ajuda; ação “Reservar”. O logo leva ao início, “Reservar” abre as duas opções no S01. Idioma PT visível; a ampliação para outros idiomas usa as edições e traduções corretas. Não colocar todas as línguas como páginas S01 prontas por inferência.

**Rodapé:** frase oficial “Luz para corações em crescimento.”; links de catálogo, missão, parceiros, ajuda, termos e privacidade; acesso às preferências de cookies; assinatura “NerLev é uma marca Baxhen.” A identificação jurídica do vendedor será acrescentada quando definida, sem inventar CNPJ/NIF ou endereço. Redes sociais somente com destinos fornecidos e conferidos.

**Desenho:** creme como base, azul para estrutura e texto de ação, dourado em detalhes, vinho da capa como acento de Natal. Cabeçalhos editoriais, imagens reais e seções com ritmos distintos. Um único componente de cartão de livro atende ao catálogo; páginas narrativas não precisam repetir a mesma caixa em todos os blocos.

**Telemóvel:** menu abre e fecha com foco controlado; um único cabeçalho compacto; títulos e ações antes de imagens muito extensas; campos em uma coluna; botões com área de toque confortável. Desenhar a barra fixa apenas onde ajuda a reservar, preservando a leitura, o teclado e o rodapé.

## Página 01 Início

**Objetivo:** apresentar a NerLev e levar o visitante ao lançamento do Natal de Davi. A marca-mãe deve ser percebida antes da coleção.

**Topo proposto:**

- Etiqueta: “Especial de Natal”.
- Título: “Uma história para conversar sobre o maior presente do Natal.”
- Apoio: “Em Ele tomou o meu lugar, Davi faz uma pergunta ao pai: por que Jesus veio? Conheça o livro ilustrado para ler em família.”
- Ação principal: “Conhecer o Natal de Davi” → P02.
- Ação secundária: “Ler a amostra” → P03.
- Capa real à direita em desktop; abaixo da apresentação em telemóvel, com dimensão que preserve título e ilustração.

**Seções, nesta ordem:**

1. Hero do lançamento, com a capa e a apresentação acima.
2. “Abra o livro”: uma dupla real, breve indicação de que é uma amostra e ação “Ler as primeiras páginas”. Não montar um vídeo automático ou um carrossel que esconda o conteúdo principal.
3. “Para ler e conversar em família”: três ideias curtas — conhecer Jesus, acompanhar a pergunta de Davi e abrir uma conversa entre adulto e criança. Sem promessa clínica ou resultado espiritual automático.
4. “Como quer acompanhar o lançamento?”: duas opções identificadas como gratuita e paga; textos resumidos remetem a P04 e P05. A pré-venda fechada usa a variante descrita em P05.
5. “Histórias para transmitir a fé”: apresentação breve dos dois pilares da marca, formação cristã e comunicação do Evangelho; link para a missão.
6. “Para igrejas e comunidades”: faixa com amostra do livro e convite para conversar sobre uso com famílias e grupos; ação → P11.
7. Catálogo curto: S01 em destaque e B01 como outro título real; link “Ver todos os livros”.
8. FAQ resumido: reserva gratuita, pré-venda e impressão versus entrega. Ação final “Conhecer o livro”.

**Estados:** pré-venda fechada/aberta; imagem que demora a carregar; menu móvel. Omitir depoimentos enquanto não houver material autorizado. Não mostrar barra financeira com números fictícios.

**Critério de validação:** em poucos segundos, o adulto reconhece a marca cristã, o livro lançado e como ler uma amostra, sem precisar fazer o questionário.

## Página 02 Natal de Davi

**Objetivo:** ser a página principal da campanha e do produto S01. Deve funcionar para quem chega diretamente de Instagram, WhatsApp ou indicação de igreja.

**Hero:** capa; título exato “Ele tomou o meu lugar”; subtítulo “Uma história de Davi”; identificação “Especial de Natal”; autoria “Leonardo Rebouças Batista”. Apoio: “É Natal, e Davi quer saber por que Jesus veio. Uma história ilustrada para ler junto e conversar sobre Jesus.”

**Ações do hero:** principal “Ler a amostra” → P03; secundária “Ver opções de reserva” → seção de modalidades. Não abrir um formulário antes de o adulto entender o que está a escolher.

**Informação rápida:** livro físico ilustrado; 36 páginas; formato quadrado; referência de 4 a 7 anos; leitura acompanhada. A tipografia e os elementos externos não podem encobrir a capa.

**Seções, nesta ordem:**

1. Hero e ficha resumida.
2. “Uma pergunta de Natal”: sinopse e uma imagem de abertura.
3. “Veja como a história começa”: três miniaturas reais, uma dupla em destaque e ligação para o leitor.
4. “Um momento de leitura em família”: explicar a leitura partilhada e a conversa após o livro. Não anunciar guia, atividade ou brinde ainda não produzido.
5. “Escolha a sua reserva”: comparação clara das duas modalidades.
6. “Como funciona esta primeira tiragem”: interesse, abertura da pré-venda, confirmação da produção, impressão e envio. O estado atual determina os passos ativos.
7. Entrega e perguntas frequentes, com ligação para condições completas.
8. Convite institucional e ação final para a modalidade escolhida.

**Sinopse de referência aprovada no livro, a preservar no conteúdo editorial:**

> É Natal, e Davi tem uma pergunta: por que Jesus veio?
>
> Papai conta uma história sobre uma escola, um jardim e uma regra. Quando Davi faz o que sabia ser errado, descobre que não pode apagar sua escolha — nem tentando fazer tudo certo. Será que ainda existe esperança para ele?
>
> Uma história para ler junto e conversar sobre o maior presente do Natal: Jesus.

**Comparação de reservas:**

| Informação        | Gratuita                                                | Paga                                                                               |
| ----------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Nome visível      | Reserva gratuita de interesse                           | Reserva paga em pré-venda                                                          |
| O que acontece    | Registo da edição e quantidade que interessam ao adulto | Compra antecipada com pagamento integral                                           |
| Valor agora       | Sem pagamento                                           | Referência de trabalho: €10 por exemplar; portes e condições finais antes de pagar |
| O que confirma    | Interesse recebido                                      | Pagamento confirmado e pedido criado, segundo as condições da campanha             |
| O que não implica | Não é compra nem garantia de exemplar ou entrega        | Não significa impressão já concluída ou encomenda expedida                         |
| Ação              | “Reservar gratuitamente”                                | “Comprar em pré-venda”                                                             |

**Texto proposto sobre a gráfica:** “Após a liberação da produção, a impressão demora até cinco dias úteis. O prazo de envio é contado separadamente.” A versão pública deverá incluir a janela completa de entrega quando estiver confirmada.

**Progresso da campanha:** componente condicional. Se a meta e a medição não estiverem fechadas, usar apenas a explicação da primeira tiragem. Se estiverem, mostrar dinheiro confirmado e meta final do S01, com data da atualização. Reservas gratuitas ficam fora desse valor. Não publicar os €0,72 da gráfica ou apresentar 360 exemplares como meta líquida definitiva.

**Telemóvel:** capa sem corte; sinopse legível; miniaturas com ação clara de ampliação; modalidades empilhadas com seus títulos completos. Barra inferior pode conter “Amostra” e “Reservar”; a segunda ação leva às opções e não escolhe pagamento pelo visitante.

**Critério de validação:** um visitante consegue explicar a diferença entre as reservas e entende que cinco dias úteis são de impressão, não de entrega total.

## Página 03 Leitor da amostra

**Objetivo:** permitir avaliar e ler o começo do livro sem login, email ou pagamento.

**Conteúdo proposto:** SP01, SP02 e SP03, correspondentes às páginas 4–9 do miolo. É uma proposta de recorte para revisão, sem incluir o desfecho. Usar os arquivos finais com texto, não as artes limpas de impressão.

**Estrutura:** barra superior com “Voltar ao livro”, título abreviado e botão de ampliar; imagem; controles “Anterior”/“Seguinte”; indicador “Dupla 1 de 3”; opção “Ler em texto”; ao final, “Quer continuar esta história?” com as duas opções de reserva.

**Leitura:** em desktop, mostrar a dupla inteira e permitir zoom. Em telemóvel, oferecer dupla inteira e modo página esquerda/direita, preservando a ordem. A transcrição literal dos spreads fica em modo texto com corpo confortável; manter “Papai”, “você” e demais palavras do original. Não reescrever o livro para PT-PT.

**Ações:** setas do teclado para navegar quando o leitor estiver ativo; botões com nomes completos; ampliar e voltar sem perder a posição; chegar ao fim e regressar ao produto. O gesto de deslizar é adicional aos botões.

**Estados:** primeira/última dupla, imagem a carregar, falha de imagem com tentativa novamente, ampliação, modo texto e fim da amostra. Não avançar automaticamente páginas. No modo ampliado, ocultar a barra de reserva que possa tapar a leitura.

**Download:** o layout pode prever “Descarregar a amostra” somente se for preparado e aprovado um PDF parcial. O pacote de design atual inclui JPEGs e texto; não inclui o miolo completo ou um PDF novo.

**Critério de validação:** todo o texto pode ser lido em 390 px por ampliação ou modo texto, e nenhum parágrafo fica cortado.

## Página 04 Reserva gratuita

**Objetivo:** registrar interesse no S01 com o mínimo de esforço e sem confundir a inscrição com uma compra.

**Título:** “Registe gratuitamente o seu interesse.”

**Apoio:** “Diga-nos quantos exemplares de Ele tomou o meu lugar lhe interessam. Não há pagamento nesta etapa.”

**Estrutura:** resumo pequeno do livro; explicação da modalidade; formulário; confirmação de custo zero; ação e nota de privacidade. Em desktop, resumo lateral; em telemóvel, resumo compacto antes dos campos.

| Campo                   | Requisito de design                                                                    |
| ----------------------- | -------------------------------------------------------------------------------------- |
| Nome do adulto          | Opcional, com indicação visível                                                        |
| Email                   | Obrigatório, rótulo persistente                                                        |
| Edição                  | Português, livro físico; campo explícito ou resumo fixo nesta campanha                 |
| Quantidade de interesse | Inteiro positivo; contador acessível e campo editável                                  |
| País                    | Portugal como início; intenção de outros países pode ser registrada sem prometer envio |
| Novidades da NerLev     | Caixa opcional, desmarcada, separada da reserva                                        |

**Texto da escolha opcional:** “Quero também receber novidades e futuros lançamentos da NerLev.”

**Aviso junto à ação:** “Esta reserva gratuita regista interesse. Não é uma compra e não garante exemplar ou data de entrega.” A confirmação referente à própria solicitação não pode ser condicionada à subscrição de novidades.

**Botão:** “Registar reserva gratuita”. Durante o envio: “A registar…”, bloqueando duplo envio sem apagar os campos.

**Estados:** vazio, preenchido, email inválido, quantidade inválida, duplicado reconhecido, envio, falha de rede e sucesso. Na falha: “Não foi possível concluir o registo. Os seus dados continuam aqui para tentar novamente.” A versão duplicada deve orientar sem criar várias reservas involuntárias.

**Critério de validação:** é possível concluir sem nome, telefone, morada, informações de criança ou marketing.

## Página 05 Reserva paga

**Objetivo:** revisar uma pré-compra integral do S01 e encaminhar para pagamento hospedado, com as condições comerciais visíveis antes de cobrar.

**Título:** “Reserve o livro em pré-venda.”

**Apoio:** “Participe na primeira tiragem de Ele tomou o meu lugar. Confira a sua escolha e as condições antes de continuar.”

**Estrutura:** indicador de percurso “Escolha → Pagamento → Confirmação”; resumo do S01; quantidade; email para acompanhamento; entrega; resumo de valores; condições; ação para o processador. A identificação do vendedor e o contato precisam estar disponíveis nesta página e no pagamento.

**Resumo visual de trabalho:** “Livro físico em português”; “€10,00 por exemplar”; quantidade e subtotal. O preço de €10 serve ao protótipo e será confirmado antes da ativação comercial. Não aplicar automaticamente o cenário de €5 por volume. Para grupos, oferecer “Pedir condições para uma instituição” → P11.

**Entrega:** explicar se os dados de morada e os portes serão calculados no próximo passo hospedado. O valor final deve aparecer antes da confirmação do pagamento. Não apresentar portes grátis, recolha local ou regiões de envio como confirmados sem configuração comercial. A recolha só aparece se existir local e procedimento definidos.

**Condições:** mostrar janela de produção/expedição, funcionamento da campanha condicionada à meta se esse for o modelo escolhido, cancelamento/reembolso e ligação aos termos. A caixa de aceitação da compra é distinta da subscrição opcional de novidades, que permanece desmarcada.

**Ação principal:** “Continuar para pagamento”. Apoio: “Vai concluir o pagamento numa página segura do nosso prestador.” A marca do prestador só entra depois da escolha. Não recolher número do cartão na interface da NerLev.

**Variante de pré-venda ainda fechada:** título “A pré-venda será anunciada em breve”; explicação curta; botão “Quero ser avisado” → P04; amostra e contato continuam disponíveis. Não mostrar um checkout de demonstração como cobrança funcional.

**Estados:** disponibilidade aberta/fechada, quantidade inválida, email inválido, termos não aceitos, criação do pagamento, falha de conexão, resumo atualizado e retorno de cancelamento. Os dados não são apagados ao voltar do processador.

**Critério de validação:** o adulto entende que paga o livro inteiro, vê o total final antes de pagar e consegue voltar à modalidade gratuita.

## Página 06 Confirmação da reserva gratuita

**Objetivo:** confirmar o registo de interesse sem simular uma venda.

**Título:** “Recebemos a sua reserva de interesse.”

**Conteúdo:** título/edição, quantidade informada, referência do registo quando existir e email parcialmente oculto. A nota “Nenhum pagamento foi efetuado” aparece junto ao resumo, não apenas no rodapé.

**Próximos passos:** explicar como acompanhar novidades daquela reserva, com envio de email apenas quando realmente registrado para envio. Se o email falhar, manter a confirmação do registo e oferecer um caminho de contato; não prometer que uma mensagem foi enviada.

**Ações:** “Voltar ao livro”, “Ler a amostra” e, se a pré-venda estiver aberta, “Conhecer a reserva paga”. Compartilhar a página do livro, nunca a URL pessoal de confirmação.

**Estados:** registo confirmado, email em processamento, email não enviado, referência inválida ou expirada. Referência pessoal inválida conduz a ajuda, sem expor dados de outra pessoa.

**Critério de validação:** a expressão “pagamento confirmado” nunca aparece neste modelo.

## Página 07 Resultado do pagamento

**Objetivo:** explicar o estado real de uma tentativa de compra e orientar a próxima ação.

| Estado              | Título e mensagem de trabalho                                                                 | Ação                                                |
| ------------------- | --------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| A confirmar         | “Estamos a confirmar o pagamento.” / “Aguarde a confirmação antes de tentar pagar novamente.” | Atualização de estado e ajuda                       |
| Confirmado          | “Pagamento confirmado.” / “Recebemos a sua pré-compra de Ele tomou o meu lugar.”              | Ver resumo e acompanhar comunicações                |
| Pendente            | “O pagamento ainda está pendente.”                                                            | Instrução do método real, se disponível; ajuda      |
| Cancelado           | “O pagamento não foi concluído.”                                                              | Voltar à pré-venda ou reserva gratuita              |
| Falhou              | “Não foi possível concluir o pagamento.”                                                      | Rever e tentar novamente, preservando a escolha     |
| Estado desconhecido | “Ainda não conseguimos confirmar esta operação.”                                              | Consultar referência com suporte; evitar duplicação |

**No confirmado:** referência do pedido, edição, quantidade, livros, portes, total, data e método resumido permitido. Mostrar a etapa de produção real e a janela acordada. “Pago” não significa “enviado”. Não incluir número completo de cartão ou dados financeiros sensíveis.

**Comportamento:** voltar, recarregar ou abrir o mesmo link não deve apresentar outra encomenda fictícia. O protótipo precisa de rotas de demonstração entre os estados; a implementação futura utilizará confirmação do servidor/provedor.

**Telemóvel:** título e estado primeiro; resumo abaixo; contato sempre acessível. Usar texto e ícone além da cor.

**Critério de validação:** o retorno visual do processador não é tratado, por si só, como prova de pagamento.

## Página 08 Catálogo

**Objetivo:** mostrar o universo real da NerLev e localizar o lançamento sem apresentar todos os livros como disponíveis para a mesma modalidade.

**Título:** “Histórias para ler em família.”

**Estrutura:** apresentação curta da coleção; destaque S01; lista de livros reais; convite às novidades; contato institucional. Com poucos títulos, usar uma seleção simples e não criar filtros vazios ou uma busca desnecessária.

**Cartão:** capa correta da edição, título, protagonista/subtítulo, descrição curta, indicação etária própria, estado e ação. S01: especial de Natal e reserva. B01: Quando tenho medo — Uma história de Davi, com destino Amazon registrado. B02 só entra com estado editorial atualizado; não condicionar o lançamento S01 a essa inclusão.

**Estados:** “Em pré-venda”, “Na Amazon”, “Em preparação”, segundo o canal real. Não usar “Em stock” para o S01 por existir um PDF pronto. Livro futuro sem capa aprovada não ganha capa inventada.

**Telemóvel:** uma coluna ou cartão com capa lateral, preservando a leitura do título. O estado comercial deve estar perto do botão.

**Critério de validação:** é possível distinguir compra Amazon, reserva NerLev e projeto futuro sem abrir todos os livros.

## Página 09 Detalhe de outro livro

**Objetivo:** criar um modelo reutilizável para o catálogo sem replicar indevidamente as regras da campanha S01.

**Exemplo:** B01 — Quando tenho medo — Uma história de Davi. Usar capa e dados reais já presentes no site, corrigindo “David” para Davi nas edições estrangeiras quando forem tratadas. A página PT não muda o texto do livro.

**Estrutura:** capa, título/subtítulo, autoria, sinopse real, ficha da edição, amostra quando disponível e CTA do canal. Para a edição com venda Amazon registrada: “Conhecer na Amazon”, indicando que o visitante sairá do site. Não exibir um preço Amazon copiado da pré-venda S01.

**Seções de apoio:** relação com a coleção; leitura acompanhada; outros títulos relevantes. O contador de financiamento do S01 não aparece como progresso do B01.

**Estados:** link externo disponível; edição sem canal confirmado; amostra ainda não publicada. Omitir uma ação que não existe, mantendo informação e contato.

**Critério de validação:** o modelo atende a um livro evergreen sem linguagem natalina ou promessa de estoque próprio.

## Página 10 Nossa missão

**Objetivo:** explicar a marca e a responsabilidade de transmitir a fé, dando contexto ao catálogo e às parcerias.

**Título proposto:** “Histórias para transmitir a fé à próxima geração.”

**Abertura proposta:** “A NerLev cria histórias e recursos que ajudam famílias e comunidades a apresentar a Palavra de Deus às crianças. Queremos apoiar momentos de leitura, conversa e formação cristã no dia a dia.”

**Seções:** por que a marca existe; dois pilares; leitura em família; origem do nome; visão de futuro; convite para conhecer os livros e conversar como instituição.

**Dois pilares:** “Formação cristã” — emoções, escolhas, virtudes e caráter com presença dos adultos e verdade bíblica. “Comunicação do Evangelho” — histórias que apresentam Jesus e abrem conversas sobre a fé. O Natal pode participar dos dois.

**Origem do nome:** Ner, luz/lâmpada, e Lev, coração, com referências de marca aos Salmos 119:105 e 119:11. Usar o texto institucional de referência sem inventar uma tradução literal mais ampla. A inspiração geracional e as parteiras podem aparecer em uma seção editorial breve, se o usuário aprovar a redação; não precisam dominar a página ou representar perigo comercial urgente.

**Visão:** jogos, atividades e distribuição missionária como projetos futuros, com estágio explícito. Moçambique pode ser apresentado como intenção de impacto; não usar mapa com entregas, contadores ou parceiros ainda não confirmados. Sem botão de doação nesta fase.

**Critério de validação:** a missão é cristã e compreensível para uma família nova na marca; a visão futura não parece execução já concluída.

## Página 11 Igrejas e parceiros

**Objetivo:** receber pedidos institucionais sobre o S01 e a NerLev, com informação suficiente para uma conversa.

**Título:** “Uma história para partilhar com a sua comunidade.”

**Apoio:** “Conheça o Natal de Davi e converse connosco sobre livros para famílias, encontros de leitura e trabalho com crianças.”

**Seções:** apresentação do S01 e amostra; possibilidades de uso; modalidades de conversa; pedido de contato; próximos passos. Modalidades: compra para famílias/grupos, revenda, encontro de leitura e outra necessidade institucional. Apoio missionário aparece como assunto de conversa, sem cobrança automática ou promessa fiscal.

**Formulário:** instituição; nome do adulto responsável; email; município/país; modalidade; quantidade aproximada opcional; mensagem. Telefone opcional somente se útil ao retorno. Não exigir denominação, documentos da igreja ou dados de crianças nesta primeira conversa. Newsletter separada e opcional.

**Botão:** “Pedir uma proposta”. Apoio: “Vamos analisar o seu pedido e entrar em contacto.” Não prometer resposta em 24 horas ou reserva de estoque sem operação definida.

**Sucesso:** “Recebemos o pedido da sua instituição”, com resumo e referência. Dizer que proposta, preço e disponibilidade serão confirmados. Não transformar automaticamente a referência de €5 em oferta universal para igrejas.

**Estados:** preenchimento, validação, envio, falha, sucesso e nova tentativa sem duplicação. As instituições prospectadas no planejamento não aparecem como parceiras confirmadas.

**Critério de validação:** um responsável consegue pedir avaliação ou quantidade sem ser tratado como consumidor individual ou aceitar uma revenda já contratada.

## Página 12 Ajuda e contacto

**Objetivo:** responder às dúvidas que bloqueiam a reserva e oferecer um caminho real de atendimento.

**Título:** “Como podemos ajudar?”

**Seções:** atalhos para reservas, pagamentos, produção/entrega e leitura; FAQ; formulário; acesso a termos e privacidade. O contato deve estar acessível também nas páginas de reserva e pagamento.

**Perguntas essenciais:**

- “Qual é a diferença entre reserva gratuita e paga?” → interesse sem cobrança versus compra antecipada com condições próprias.
- “A impressão em cinco dias úteis é o prazo para receber?” → impressão começa após liberação; envio e transporte são etapas adicionais.
- “Posso oferecer o livro no Natal?” → consultar a janela de entrega efetivamente publicada; não garantir uma data ainda não fechada.
- “Onde posso ler uma amostra?” → P03, sem inscrição obrigatória.
- “Quero vários exemplares para uma instituição.” → P11.
- “O pagamento ficou pendente ou parece repetido.” → consultar estado/referência e pedir suporte antes de repetir.
- “Como cancelo ou peço um reembolso?” → condições da campanha e canal de atendimento; o texto definitivo depende da operação escolhida.

**Formulário:** email; assunto; mensagem; referência de reserva/pedido opcional. Nome do adulto opcional. Não solicitar números de cartão, palavras-passe ou comprovativos sensíveis no texto livre. Nota curta para evitar dados de crianças.

**Sucesso:** “Recebemos a sua mensagem.” Exibir referência se registrada; não confundir envio do formulário com envio confirmado de email. Canal público definitivo é um item a fornecer, sem inventar endereço `@nerlev.com`.

**Critério de validação:** um visitante encontra a resposta sobre prazo e sabe como falar com a NerLev quando uma operação falha.

## Página 13 Termos e condições

**Objetivo:** apresentar as condições reais de reserva/compra com leitura confortável e acesso pelo contexto adequado. O design não fornece parecer ou texto jurídico final.

**Estrutura a desenhar:** título; versão/data; índice; identificação do vendedor; produtos e edição; reserva gratuita; pré-venda e condição de financiamento se houver; preços/portes; pagamentos; produção/entrega; cancelamento/reembolso; atendimento. A ordem e a redação serão fechadas com a operação real.

**Leitura:** coluna de largura moderada, títulos hierárquicos, parágrafos legíveis, índice que funciona em telemóvel e acesso permanente ao contato. Evitar caixa estreita com rolagem interna para todo o texto.

**No protótipo:** anotar fora da tela os dados jurídicos e comerciais pendentes. Pode-se testar a densidade com blocos de trabalho explicitamente identificados como conteúdo a fornecer; não inventar obrigações, prazos legais, razão social ou cadastro fiscal.

**Estados:** versão atual, ligação a uma seção a partir da pré-venda e retorno ao ponto anterior. A compra futura deverá guardar a versão aplicável; essa regra não precisa aparecer como texto técnico para o cliente.

**Critério de validação:** o usuário chega à seção relevante antes de pagar e consegue voltar sem perder a escolha.

## Página 14 Privacidade

**Objetivo:** explicar as finalidades de dados de adultos, reservas, compras e contato com linguagem clara e comportamento coerente.

**Estrutura a desenhar:** responsável e contato; dados por finalidade; inscrição gratuita; compra/entrega; comunicações de marketing; questionário opcional; serviços utilizados; conservação; escolhas e pedidos; cookies; versão/data.

**Regras de conteúdo para o desenho:** separar solicitação operacional de newsletter; preservar a opção de recusar marketing; mostrar a diferença entre formulário de reserva e questionário; não afirmar que emails e moradas nunca são coletados quando a compra precisará deles. O texto atual do site deverá ser atualizado na implementação para refletir os fluxos novos.

**Preferências:** ligação para rever cookies e canais para questões de privacidade. Desenhar o painel de escolhas como componente comum, não como obstáculo obrigatório à amostra.

**Critério de validação:** a pessoa entende o que é necessário para sua solicitação e o que é opcional, sem depender de linguagem de infraestrutura.

## Página 15 Questionário existente

**Objetivo:** manter o percurso complementar para pais, com a identidade nova e o conteúdo existente.

**Entrada proposta:** “Temas para conversar em família.” Apoio: “Um questionário orientativo para adultos, com sugestões de leitura e conversa.” Manter a explicação de que não é diagnóstico; não prometer medir desenvolvimento ou determinar o que a criança precisa.

**Estrutura:** introdução; ação “Começar”; progresso; uma pergunta de cada vez; opções com rótulos completos; navegação; duas perguntas abertas opcionais; escolha separada de pesquisa editorial; resultado. O site atual tem sete perguntas estruturadas. Não alterar perguntas, pesos ou recomendações no trabalho de design.

**Perguntas abertas:** preservar o aviso de não incluir nomes, escola, endereço ou elementos identificáveis da criança. Pular essa etapa deve ser simples. O resultado não fica bloqueado por email ou pesquisa.

**Estados:** entrada, pergunta, resposta escolhida, gravação, erro com recuperação, etapa opcional e conclusão. O componente deve acompanhar teclado e leitor de ecrã, além do toque.

**Critério de validação:** o quiz pode ser usado sem desviar o percurso de lançamento e sem nova promessa diagnóstica.

## Página 16 Resultado do questionário

**Objetivo:** apresentar os temas e orientações do fluxo existente, mantendo email e lançamento como escolhas adicionais.

**Estrutura:** tema principal; tema secundário; sugestões práticas já existentes; recomendação de livro correspondente; captura de email opcional; navegação para o catálogo. A recomendação segue o tema real, sem forçar o S01 como resposta a todas as situações.

**Captura:** “Quer receber este resultado por email?”; campo email; novidades opcionais desmarcadas. Para um tema sem livro disponível, aviso honesto e opção de novidades, sem criar produto ou data de lançamento.

**S01:** pode aparecer em uma faixa editorial separada “Conheça também o Natal de Davi”, identificada como lançamento, sem alegar que foi indicado pelo resultado.

**Estados:** resultado válido, sem livro correspondente, email em envio, registo realizado com falha de email, resultado não encontrado/expirado. Não usar uma mensagem única de “verifique a caixa de entrada” quando o envio não foi confirmado.

**Critério de validação:** o adulto vê o resultado completo antes de decidir deixar email.

## Página 17 Erro e recuperação

**Objetivo:** oferecer um próximo passo claro quando uma página ou serviço não está disponível.

**Página não encontrada:** “Não encontrámos esta página.” Apoio: “Pode voltar ao início ou conhecer o Natal de Davi.” Ações para P01 e P02; identidade da NerLev e contato, sem números técnicos como texto principal.

**Indisponibilidade:** “Não conseguimos concluir agora.” Preservar dados já preenchidos no formulário; oferecer nova tentativa e ajuda. Uma falha de pagamento não deve conduzir a uma página genérica que perca a referência da operação.

**Imagens indisponíveis:** espaço preserva proporção e texto alternativo; CTA continua acessível. **Resultado pessoal inválido:** mensagem neutra, sem revelar se outra pessoa existe no banco.

**Critério de validação:** cada falha tem uma ação de recuperação adequada e não afirma sucesso.

## O que precisa voltar validado do Claude Design

O retorno deve incluir todas as páginas/modelos desta matriz, a versão desktop e a versão de telemóvel, as ligações entre elas e os estados indicados. A validação cobre hierarquia, texto de trabalho, identidade, leitor da amostra e clareza entre as reservas. Cobrança real, texto jurídico final, conteúdo de terceiros e publicação conservam suas próprias confirmações antes da ativação.

# Design fornecido para a construcao NerLev

## Objetivo

Referencia visual: prototipo v04 preservado no repositorio. Este artefato registra o design ja apresentado e seu mapa de paginas, sem alterar artes ou marcar a capa como aprovada. A autorizacao atual do usuario e construir usando Mastermind; a abertura comercial permanece dependente dos itens explicitados.

## Entradas

- docs/launch/plano-atualizacao_2026-11-23_v01/00-plano-geral.md SHA256 e6a7629c6ebcd27a78517400de2ceaf2e726e8f7f767bc3239dbab36c291c776
- docs/launch/plano-atualizacao_2026-11-23_v01/01-paginas-e-painel.md SHA256 eee25e2310464a4ab85c3b0492deffd0a545bf033344704fc3804651122f318a
- docs/launch/plano-atualizacao_2026-11-23_v01/02-dados-stripe-e-operacao.md SHA256 738b80a9b21f2de509980ad93e414643e77906837af171de1e118bafac3c9930
- docs/launch/plano-atualizacao_2026-11-23_v01/03-backlog-e-validacao.md SHA256 38a0e197920fa756c3d6386eeabf1dedb3914e7c464a9d2bec40dd6e3431d3fb
- docs/launch/dados-e-backoffice_2026-11-23_v01/02-dados-iniciais.json SHA256 7c793a2874ed346ad8191f30be8370669ec416454708a718cf0f59cfda66eff5
- docs/design/natal-davi_prototipo_2026-11-23_v04/README.md SHA256 970fff7632ac31a331dbb35614492bcba82b9c837107916bfd5e529c836219e6
- docs/design/natal-davi_prototipo_2026-11-23_v04/evidencias/validacao.json SHA256 2764ce5ef244dc3a622b043af084c0ff1bb1924952838a2d2bcbc38792b6b41d

## Resultado

# Páginas e painel da nova NerLev

O design de referência é o protótipo v04. Os códigos P01 a P20 servem para localizar cada tela no material de design. As rotas abaixo são propostas para produção e devem manter os slugs canónicos existentes. `{locale}` cobre PT, EN, ES e FR; trocar o idioma não muda o país escolhido nem a edição do pedido.

## Regras comuns

**Cabeçalho:** marca, Natal de Davi, livros, missão, igrejas, ajuda, idioma e país. No telemóvel, menu com acesso direto à amostra e às opções. O questionário continua acessível, com o lançamento de Natal como foco da página inicial.

**Rodapé:** atendimento, WhatsApp, termos, privacidade, preferências de cookies e identificação correta do vendedor brasileiro. Não usar o endereço da igreja como sede da empresa.

**País:** escolha visível e alterável, sem inferência pelo idioma ou localização do dispositivo. Sem país escolhido, história e amostra são livres e a oferta pede a escolha. Com Portugal, interesse e pré-venda local; noutros países, oferta internacional quando conferida e registo de novidades. O servidor volta a validar a elegibilidade da oferta.

**Componentes:** cartões do livro e do ponto, preço, quantidade, avisos, formulários, resumo, estados de pagamento, acompanhamento, erros e botões partilham a mesma implementação. Estados reais vêm do servidor. Botões do revisor, dados fictícios e simulações ficam fora da produção.

## Mapa das páginas

| Tela | Rota proposta | Conteúdo e comportamento |
| --- | --- | --- |
| P01 Início | `/{locale}` | Destaque do S01, proposta da coleção, amostra e ofertas por país; B01 e missão como conteúdo complementar |
| P02 Natal de Davi | `/{locale}/livros/he-took-my-place-davi` | Livro, ficha, sinopse, páginas reais, comparação gratuito/pago, levantamento, prazo da campanha e perguntas frequentes |
| P03 Amostra | `/{locale}/livros/he-took-my-place-davi/amostra` | Leitor das duplas propostas, navegação por página, modo texto, ampliação e oferta no fim |
| P04 Interesse | `/{locale}/reservar` | Portugal: interesse gratuito com quantidade e igreja opcional; exterior: novidades no país, sem promessa de reserva ou envio |
| P05 Pré-venda | `/{locale}/pre-venda` | Quantidade, ponto obrigatório, adulto que levanta, email, total e condições; só avança com oferta elegível |
| P05b Pagamento | Página hospedada Stripe | Sessão do pedido criada no servidor; valor/quantidade/ponto congelados para essa tentativa |
| P06 Interesse confirmado | `/{locale}/reserva/confirmada` | Referência, quantidade e preferência quando aplicáveis; explica que não houve compra; convite elegível à pré-venda |
| P07 Pagamento | `/{locale}/pagamento/resultado` | Estado confirmado no servidor: a confirmar, pago, pendente, falhou, expirou ou não concluído; sem duplicar cobrança |
| P08 Livros | `/{locale}/livros` | B01 e S01, com modalidades próprias e destinos por país/edição |
| P09 B01 | `/{locale}/livros/when-i-am-afraid-davi` | Preservar livro atual, disponibilidades e metadados confirmados; não herdar o preço nem a campanha do Natal |
| P10 Missão | `/{locale}/missao` | Propósito da NerLev e leitura em família, sem inventar parceiros, alcance ou disponibilidade de serviços |
| P11 Igrejas | `/{locale}/parceiros` | Explica divulgar campanha e ser ponto; formulário de parceria; solicitação não ativa ponto ou desconto |
| P12 Ajuda | `/{locale}/ajuda` | FAQ por assunto, email/WhatsApp, formulário com referência opcional e instruções de agendamento |
| P13 Termos | `/{locale}/termos` | Oferta, vendedor, preço, cobrança, fornecimento, disponibilidade, levantamento e condições finais de compra |
| P14 Privacidade | `/{locale}/privacidade` | Finalidades e contactos; pagamentos, igrejas, emails, campanhas, questionário, conservação e cookies |
| P15 Questionário | `/{locale}/descobrir` | Preservar perguntas, pesos e fluxo; manter consentimentos e acesso ao lançamento como funções separadas |
| P16 Resultado | `/{locale}/resultado/[session]` | Preservar recomendação e captura opcional; oferta do S01 segue o país; página privada fora do índice |
| P17 Falhas | Not found e error boundaries | Recuperação útil para rota, campanha, ponto, sessão, amostra ou pedido indisponível, sem expor dados |
| P18 Campanha | `/{locale}/igrejas/[slug]/natal` | Uma página por cadastro publicado, com origem de divulgação e ponto sugerido, se houver |
| P19 Pedido | `/{locale}/pedido/[acesso]` | Acompanhamento privado, referência, livro, quantidade, ponto, disponibilidade, agendamento e código quando pronto |
| P20 Entregas | `/{locale}/igreja/entregas` | Acesso de responsável autenticado; busca por código e entrega integral apenas no ponto autorizado |

## Detalhes dos percursos principais

### P01 e P02 Apresentar a oferta

Ordem sugerida: livro e pergunta central da história; amostra; leitura em família; modalidades; ponto de levantamento; etapas e disponibilidade; FAQ; convite final. Mostrar €10 junto da pré-venda, com edição em português, país e levantamento. Mostrar a data de encerramento sem dar a entender que o livro estará pronto no Natal.

Retirar metas de financiamento e valores ilustrativos. O vendedor assegura o fornecimento dos pedidos pagos. A gestão pode registar a origem dos exemplares, mas o visitante português vê a mesma obra e condições acordadas.

No bloco do ponto, usar Unanimis Setúbal, Estrada da Graça, 192, com aviso prévio e marcação por email/WhatsApp. Não inventar código postal, horário de culto como horário de levantamento ou um responsável local.

### P03 Ler sem barreiras

Usar apenas as páginas e a transcrição conferidas no material editorial. As três duplas atuais são a proposta de recorte; fechar o aceite desse recorte antes de publicar. Não redesenhar o miolo ou adaptar frases do livro ao traduzir a interface.

No telemóvel, abrir uma página de cada vez com texto legível; oferecer dupla, ampliação e modo texto. Incluir anterior/seguinte, progresso, alternativa de texto e recuperação de imagem. Não pedir email para ler. No fim, apresentar a oferta correspondente ao país.

### P04 e P06 Registar interesse

Portugal: email, quantidade inteira positiva, país, nome opcional, igreja preferida opcional e campo para pedir outra igreja. Marketing é uma escolha separada e inicialmente desmarcada. No exterior, registar email e país para novidades, sem quantidade ou ponto obrigatórios.

Ao guardar, produzir referência real e confirmação. Falha de email não apaga o registo. Tratar repetição como atualização/duplicado conforme a finalidade, sem inflar interesse acumulado. A ligação de recuperação ou edição não pode expor uma reserva por referência previsível.

“Comprar em pré-venda” aproveita os dados da intenção e permite confirmar a quantidade. Uma intenção de três exemplares convertida numa compra de três continua a representar três livros vendidos, não seis.

### P05 Escolher e rever antes de pagar

Campos: quantidade, ponto ativo, nome do adulto que levanta, email e aceite da versão publicada dos termos. Newsletter separada. Não recolher morada de casa para levantamento; dados de faturação necessários seguem a configuração comercial definida para o pagamento.

Resumo: livro/edição, €10 por exemplar, quantidade, ponto, transporte até à igreja assumido pela NerLev e total. Depois da escolha, apresentar endereço e agendamento do ponto. Com três exemplares, o total é €30.

Antes de criar o pedido/sessão, o servidor confere campanha aberta, país, ponto ativo, quantidade, preço, condições publicadas e ausência de tentativa concorrente para a mesma operação. Se o ponto for suspenso durante o preenchimento, pedir nova escolha. Mudar o país preserva o formulário mas recalcula a elegibilidade; não inicia uma compra internacional automaticamente.

### P05b e P07 Pagar e regressar

Identificar o Stripe como prestador e informar a saída para sua página. O site não recebe números de cartão. O retorno apresenta dados do pedido autorizado e o estado consultado no servidor; um parâmetro da URL não confirma pagamento.

Enquanto pendente ou a confirmar, oferecer acompanhamento/atualização sem incentivar novo pagamento. Voltar pelo cancelamento do Checkout significa que aquela tentativa não foi concluída; não declarar reembolso ou cancelamento definitivo de um pedido que possa ter outra confirmação. Estado desconhecido oferece ajuda com referência, sem garantir que não houve débito.

### P18 Divulgar por igreja

Link/QR público contém só o identificador da campanha. Para Portugal, sugerir o ponto da campanha se estiver ativo, deixando o comprador confirmar ou escolher outro ponto. Conservar a origem mesmo quando o levantamento mudar.

Uma igreja que só divulga não aparece como ponto. Com país internacional, a igreja aparece como origem de divulgação e não fornece instruções locais de levantamento. Campanha suspensa, encerrada ou inválida oferece amostra, página do livro e ajuda. Não gerar páginas manualmente para cada igreja.

### P19 Acompanhar e agendar

Usar ligação privada com segredo aleatório, acesso revogável e resposta sem cache público. Permitir recuperar acesso por email e referência com resposta neutra; a referência sozinha não abre dados. Tokens, emails e códigos não entram em analytics.

Separar pagamento de disponibilidade. O código só aparece para pedido pago, integralmente disponível e não entregue/cancelado. O aviso explica o agendamento com Leonardo/NerLev. Pedido entregue mostra data e estado final; ponto alterado/suspenso apresenta orientação específica sem pedir novo pagamento.

### P20 Entregar uma vez

O responsável vê apenas o necessário para entregar: referência, nome do adulto, livro, quantidade e estado do pedido encontrado no seu ponto. Nenhum seletor público permite assumir outra igreja. Uma identidade pode ter vários pontos somente por atribuição administrativa explícita.

Depois da conferência, exigir confirmação da quantidade integral e registar a entrega numa operação atómica. Duas consultas simultâneas não podem produzir duas baixas. Repetição apresenta “já entregue”. Falha de rede mantém a situação anterior até consulta ao servidor. QR da campanha nunca serve como código do pedido.

## Painel administrativo

Rota administrativa proposta: `/admin`, com layout próprio e fora da negociação de idioma do site. Usar autenticação do Payload se a integração for adotada e reutilizá-la nas operações da igreja. A aplicação atual não tem autenticação de responsáveis; isso faz parte da entrega.

| Área | Ações e campos principais | Quem usa |
| --- | --- | --- |
| Visão geral | Pedidos pagos/pendentes, quantidades por título/ponto, lotes, emails com falha e divergências Stripe | Administrador |
| Igrejas | Criar, editar, guardar rascunho, publicar/suspender/arquivar; nome, slug, município, país e papéis | Administrador |
| Pontos | Igreja, endereço, instruções, contacto público, agendamento, responsáveis e estado | Administrador |
| Campanhas | Livro/edição, igreja de origem, ponto sugerido, início/fim, publicação, ligação e QR | Administrador |
| Oferta e configurações | Vendedor, atendimento, preço, condições versionadas e abertura/fecho da pré-venda | Administrador |
| Pedidos de parceria | Rever solicitação, responder operacionalmente e converter em rascunho de igreja, sem ativação automática | Administrador |
| Pedidos | Consultar detalhe, origem, ponto, pagamentos, mensagens e histórico; executar ações permitidas | Administrador; entrega limitada em P20 |
| Lotes | Criar, abastecer, alocar pedidos, confirmar transporte/recebimento e disponibilidade | Administrador |
| Responsáveis | Convidar, atribuir pontos, retirar acesso, conferir histórico | Administrador |

As telas de pedidos e lotes são visões operacionais com ações de negócio. Mesmo dentro do painel, não devem permitir editar diretamente “pago”, “reembolsado” ou “entregue” como se fossem campos editoriais.

### Formulário de nova igreja

1. Identificação pública: nome, slug, país e município.
2. Participação: divulga a campanha; é ponto de levantamento; as duas opções são independentes.
3. Endereço e funcionamento: rua, número, complemento/código postal quando confirmados e instruções.
4. Contacto público: atendimento geral da NerLev ou contacto específico autorizado.
5. Gestão privada: responsável e contas autorizadas; esses dados não aparecem na página pública.
6. Estado: rascunho, ativo, suspenso ou arquivado. A publicação da campanha é separada da ativação do ponto.

Validar os dados obrigatórios e a participação antes da ativação. Um ponto ativo não significa estoque disponível. Ao suspender, impedir novas escolhas e manter os pedidos existentes acessíveis. Sem eliminação em cascata de encomendas. Gerar ligação e QR quando a campanha estiver pronta para publicação.

## Critérios visuais e de conteúdo

Rever as páginas a 360, 390 e 1440 px, além de teclado e ampliação. Usar fontes e tokens do design validado, imagens responsivas e dimensões reservadas para evitar saltos. O rodapé deve acomodar a identificação empresarial sem cortar texto.

PT/EN/ES/FR precisam ter todos os textos da nova experiência; uma interface traduzida não anuncia uma edição inexistente. Quando uma edição internacional não estiver conferida, mostrar a edição disponível de forma explícita ou oferecer novidades/ajuda. Metadados desconhecidos do B01 ficam fora da página pública até conferência específica.

Termos e privacidade têm de corresponder à operação real antes de recolher dados e abrir cobrança. Nenhum placeholder “A confirmar”, destinatário fictício, comprovativo simulado ou logotipo de parceiro sem autorização deve chegar à versão pública.


## Limites

Registro de contexto e planejamento. Nenhum teste de aplicacao, integracao Stripe, migracao ou publicacao e declarado concluido por este artefato. Aprovar livros, capas ou ativar producao nao faz parte desta importacao.

## Verificacao

Hashes das entradas e skills conferidos pelo comando registrado no envelope. Evidencias anteriores sao citadas com sua proveniencia, sem simular nova execucao.

# Modelo de dominio e integracoes

## Objetivo

Separar gestao em nerlev_cms e operacao em nerlev. A igreja de origem nao e necessariamente o ponto de levantamento. Preco/edicao/endereco/termos ficam fotografados no pedido. Pagamento, disponibilidade e entrega sao dimensoes separadas. Entrega unica e atomica, restrita ao ponto autorizado.

## Entradas

- docs/launch/plano-atualizacao_2026-11-23_v01/00-plano-geral.md SHA256 e6a7629c6ebcd27a78517400de2ceaf2e726e8f7f767bc3239dbab36c291c776
- docs/launch/plano-atualizacao_2026-11-23_v01/01-paginas-e-painel.md SHA256 eee25e2310464a4ab85c3b0492deffd0a545bf033344704fc3804651122f318a
- docs/launch/plano-atualizacao_2026-11-23_v01/02-dados-stripe-e-operacao.md SHA256 738b80a9b21f2de509980ad93e414643e77906837af171de1e118bafac3c9930
- docs/launch/plano-atualizacao_2026-11-23_v01/03-backlog-e-validacao.md SHA256 38a0e197920fa756c3d6386eeabf1dedb3914e7c464a9d2bec40dd6e3431d3fb
- docs/launch/dados-e-backoffice_2026-11-23_v01/02-dados-iniciais.json SHA256 7c793a2874ed346ad8191f30be8370669ec416454708a718cf0f59cfda66eff5
- docs/design/natal-davi_prototipo_2026-11-23_v04/README.md SHA256 970fff7632ac31a331dbb35614492bcba82b9c837107916bfd5e529c836219e6
- docs/design/natal-davi_prototipo_2026-11-23_v04/evidencias/validacao.json SHA256 2764ce5ef244dc3a622b043af084c0ff1bb1924952838a2d2bcbc38792b6b41d

## Resultado

# Dados Stripe e operação de levantamento

Esta é a arquitetura proposta para implementação. Os nomes podem ser ajustados às convenções do projeto, preservando as responsabilidades, regras e garantias descritas. O Stripe foi escolhido pelo usuário; Payload continua como proposta sujeita à prova técnica inicial.

## Organização dos módulos

Manter os módulos atuais e acrescentar responsabilidades com limites claros. Evitar uma reescrita geral ou um motor genérico de comércio para esta primeira campanha.

| Responsabilidade nova | Casos de uso |
| --- | --- |
| Mercado e ofertas | Escolher país; calcular modalidades disponíveis; obter oferta por produto/edição; aplicar prazo e estado da campanha |
| Igrejas e campanhas | Consultar ponto publicado; gerir parceria; resolver origem da divulgação e ponto sugerido |
| Interesses | Criar/atualizar intenção gratuita ou inscrição internacional; recuperar acesso; converter em pedido |
| Pedidos | Validar compra; guardar dados acordados; apresentar resultado e acompanhamento privado |
| Pagamentos | Criar sessão Stripe; receber eventos; sincronizar pagamento/reembolso; reconciliar divergências |
| Levantamento | Criar lotes; alocar exemplares; confirmar disponibilidade; entregar integralmente; auditar exceções |
| Notificações | Gravar tarefas de email, enviar, repetir falhas e apresentar estado de envio |

Cada módulo segue o padrão existente `domain`, `application`, `infrastructure`, `ui` e composição no seu `actions.ts`. Regras de preço, elegibilidade e entrega pertencem aos casos de uso, não aos componentes ou aos formulários do CMS.

### Contratos de entrada

| Operação proposta | Entrada controlada | Autorização e resultado |
| --- | --- | --- |
| Registar interesse | Produto/edição, país, email e campos aplicáveis | Pública, validada e limitada; referência e acesso de confirmação |
| Criar pedido | Oferta, quantidade, ponto, adulto, email, versão aceite e origem | Pública com proteção contra abuso; pedido consistente e acesso limitado à sua compra |
| Iniciar pagamento | Pedido autorizado e identidade da tentativa | Servidor revalida estado; devolve a sessão própria, sem receber preço do cliente |
| Consultar pagamento/pedido | Acesso privado e pedido vinculado | Somente dados desse pedido |
| Recuperar acesso | Email e referência | Resposta neutra; nova ligação enviada ao destinatário conferido |
| Consultar código de levantamento | Código e sessão autenticada | Consulta limitada ao âmbito do responsável |
| Confirmar entrega | Pedido encontrado e identidade da operação | Revalida ponto, pagamento e disponibilidade na transação |
| Receber evento Stripe | Corpo original e assinatura | Route Handler dedicado; evento persistido e processado sem sessão do navegador |

Usar Server Actions no padrão do projeto para os formulários; Route Handler para o webhook e necessidades HTTP específicas. Evitar duas implementações independentes da mesma regra em REST e Server Actions. Uma chamada interna só usa privilégio elevado quando o caso de uso já estabeleceu sua autorização.

## Banco e fontes canónicas

### Gestão no schema nerlev_cms

| Coleção ou configuração | Conteúdo |
| --- | --- |
| Igrejas | ID estável, nome, slug, país, município, papéis, confirmação da participação e estado |
| Pontos | ID estável, igreja, endereço, agendamento, contactos públicos, instruções e estado |
| Campanhas | Slug, livro/edição, igreja de origem, ponto sugerido, publicação e calendário |
| Oferta e vendedor | Preço em cêntimos, moeda, mercado, modalidade, identidade/atendimento e versões das condições |
| Utilizadores de gestão | Identidade autenticada, perfil e atribuições por ponto |
| Pedidos de parceria | Solicitação recebida, dados de contacto privados, estado de análise e eventual igreja criada |

Configurações gerais podem ser Globals do Payload; não é necessário criar uma coleção com múltiplos registros para um único vendedor. Mudanças na oferta criam nova versão para compras futuras. Respostas públicas contêm apenas a projeção publicada; contactos internos e contas de gestão não entram no JSON público.

Slugs publicados e ligações de QR devem permanecer estáveis. Uma alteração de slug exige alias/redirecionamento; não reutilizar um link de campanha antigo para uma oferta diferente sem tratamento explícito.

O adaptador Postgres do Payload usa conexão própria e oferece `schemaName` experimental, com `push` de desenvolvimento ativado por padrão. Proposta: `nerlev_cms`, `push: false`, criação automática de banco desativada, migrações explícitas e papel de banco restrito. Provar a geração e aplicação das migrações numa base isolada antes do banco compartilhado. [Adaptador Postgres](https://payloadcms.com/docs/database/postgres).

Não mover o cliente Supabase existente de `nerlev` para `public`. Não expor as tabelas do CMS ou os pedidos a `anon` por conveniência. Conferir privilégios de tabelas, funções, sequências e RLS no ambiente efetivo. As políticas permissivas usadas no questionário anónimo não servem de modelo para os dados dos compradores.

Páginas de campanha e listas de pontos devem resolver novos cadastros sem exigir rebuild. Usar leitura no servidor e uma política explícita de cache/invalidação após publicar, editar ou suspender. Mesmo que um visitante ainda veja uma lista em cache, a criação da compra confere o estado atual. Acompanhamento e operações autenticadas não usam cache público.

### Operação no schema nerlev

| Tabela proposta | Campos e restrições essenciais |
| --- | --- |
| `launch_interests` | Email, país, idioma, produto/edição, quantidade quando PT, preferência de ponto, origem, consentimento separado e referência; deduplicação por finalidade/edição/mercado |
| `orders` | ID, referência, país, email, adulto que levanta, origem, ponto estável, cópia do endereço, versão das condições, valor/moeda e estados separados |
| `order_items` | Livro, edição, título apresentado, quantidade, preço unitário e total em cêntimos; primeiro lançamento tem uma linha S01 |
| `payment_attempts` | Pedido, identidade da tentativa, sessão Checkout, PaymentIntent quando existir, valor/moeda, ambiente, estado e chave de idempotência |
| `stripe_events` | Evento único por conta/ambiente/ID, objeto relacionado, recebimento, processamento, resultado e tentativas; só o payload necessário |
| `fulfillment_batches` | Título/edição, ponto, origem interna de abastecimento, quantidades e estados de preparação/transporte/recebimento |
| `batch_allocations` | Associação de pedidos/quantidades ao lote; não alocar mais exemplares do que o disponível |
| `pickup_deliveries` | Pedido, ponto, quantidade integral, responsável, data e identidade da operação; uma entrega final por pedido nesta versão |
| `order_events` | Histórico de transições e ações administrativas, com ator, motivo e data |
| `order_access_tokens` | Hash do segredo de acompanhamento/recuperação, validade, revogação e finalidade |
| `notification_outbox` | Tipo, entidade, versão do aviso, destino, estado, tentativas e chave única para evitar duplicação |

Consolidar tabelas quando isso simplificar a implementação sem perder as restrições. A relação com as igrejas usa identificador estável do CMS e dados históricos no pedido. Não duplicar a lista de igrejas num segundo cadastro editável. Não criar vínculos com tabelas de outros produtos.

### Invariantes

- Preço unitário do S01: `1000`, moeda `EUR`; total calculado com inteiros, não com ponto flutuante ou valor enviado pelo navegador.
- Estado de interesse não conta como venda. Uma conversão guarda o vínculo com a intenção, sem duplicar a quantidade vendida.
- Referência legível, acesso privado e código de levantamento são valores diferentes. Uma referência ou QR de campanha não autoriza consulta/entrega.
- O pedido guarda livro, edição, quantidade, preço, ponto, endereço e condições aceites. Alterar cadastro não muda o contrato histórico silenciosamente.
- O mesmo pedido pode ter tentativas falhadas ou expiradas; apenas uma tentativa pagável deve estar ativa de cada vez. Uma nova tentativa não pode ignorar uma confirmação ainda incerta.
- Pedido pago não está automaticamente pronto. Código de levantamento depende de disponibilidade completa.
- Uma entrega é atómica e única, inclusive com cliques simultâneos de dois responsáveis.

## Stripe do pedido à confirmação

### Criar a tentativa

1. Receber a intenção de compra no servidor e validar os campos, mercado PT, campanha, termos e ponto ativo.
2. Resolver a oferta vigente e calcular o total. Guardar pedido e cópia comercial antes de contactar o Stripe.
3. Criar/reutilizar uma tentativa identificada de forma estável. Um duplo clique ou repetição por timeout usa a mesma identidade e chave de idempotência, com os mesmos parâmetros. [Idempotência na API Stripe](https://docs.stripe.com/api/idempotent_requests).
4. Criar Checkout hospedado para pagamento único, com preço EUR e quantidade do pedido. Usar Price ID versionado ou `price_data` gerado pelo servidor, escolhendo um padrão único na integração. Não permitir ajustar quantidade dentro do Checkout nesta entrega.
5. Guardar o ID da sessão e redirecionar para a URL devolvida pelo Stripe. O cliente não fornece uma URL arbitrária de destino.
6. A metadata leva identificação NerLev e IDs internos do pedido/tentativa. O sistema resolve a igreja e os dados completos no seu banco; não enviar códigos privados ou dados desnecessários na metadata.

O Checkout hospedado permite criar a sessão no servidor e redirecionar o comprador. Esta é a recomendação para reduzir o formulário de pagamento próprio e manter o vínculo com o pedido escolhido. Métodos de pagamento só são anunciados depois de conferidos na conta real. [Checkout](https://docs.stripe.com/checkout/quickstart).

### Receber eventos

Endpoint proposto: `POST /api/stripe/webhook`, fora das rotas localizadas. Validar a assinatura sobre o corpo original e conferir ambiente, conta, objeto, vínculo com pedido, moeda e valor. Persistir o evento de forma durável antes de responder sucesso; se não for possível persistir, permitir nova tentativa do provedor. Processar depois com repetição segura. O Stripe pode repetir eventos ou entregá-los fora de ordem. [Webhooks Stripe](https://docs.stripe.com/webhooks).

Eventos a avaliar e fixar conforme a versão da API e os métodos habilitados:

| Evento ou situação | Comportamento local |
| --- | --- |
| Checkout concluído e pagamento confirmado | Confirmar a tentativa e o pedido uma só vez; iniciar preparação e aviso |
| Checkout concluído com pagamento pendente | Manter pendente; não liberar código ou entrega |
| Sucesso posterior de método assíncrono | Confirmar pela mesma função idempotente |
| Falha posterior de método assíncrono | Registar falha e apresentar orientação, sem nova cobrança automática |
| Sessão expirada | Encerrar a tentativa se não houver confirmação; permitir novo checkout conforme elegibilidade |
| Reembolso confirmado | Sincronizar valor reembolsado e bloquear entrega incompatível; não confundir pedido de reembolso com conclusão |
| Contestação/divergência | Sinalizar exceção para gestão, com estado de pagamento preservado e solução auditada |

O conjunto inicial deve cobrir `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed` e `checkout.session.expired`, além dos eventos de reembolso escolhidos na integração. Finalização do Checkout e sucesso financeiro são condições diferentes em métodos com confirmação posterior. [Catálogo de eventos](https://docs.stripe.com/api/events/types).

Marcar um evento como processado somente depois de aplicar a transição ou gravar sua execução recuperável. Duplicados, objetos repetidos e concorrência passam pela mesma restrição de negócio. Um evento antigo não pode reverter reembolso ou entrega. Conferir o estado atual do provedor quando houver conflito.

### Mostrar o retorno e reconciliar

P07 consulta a tentativa de forma autorizada e pode pedir ao servidor uma atualização ao Stripe. A mesma função de sincronização é usada pelo webhook e pela recuperação; nenhum parâmetro `success` da URL marca um pedido como pago. Compra confirmada continua válida mesmo que o cliente não volte à página. [Fulfillment](https://docs.stripe.com/checkout/fulfillment.md?ui=full-page).

Criar conciliação de tentativas antigas/pendentes, pagamentos recebidos sem transição local e falhas de evento. Se a conta Stripe também atender outros produtos, processar somente os objetos vinculados à NerLev. Reembolso pode começar no Dashboard pelo administrador nesta primeira versão; seu resultado volta ao pedido pelo sincronizador. O operador da igreja não pode reembolsar nem alterar pagamento. [Reembolsos Stripe](https://docs.stripe.com/refunds).

Fechar antes da abertura as regras de sessões iniciadas perto do prazo e de pagamentos confirmados depois do fecho. Receber e conciliar eventos continua obrigatório depois de desligar novas compras. Qualquer valor recebido sem correspondência válida gera exceção de gestão, nunca desaparece por a campanha estar fechada.

## Estados de pagamento e de levantamento

| Dimensão | Estados propostos |
| --- | --- |
| Tentativa | Criada, Checkout aberto, a confirmar, pendente, paga, falhou, expirada |
| Situação financeira do pedido | Não pago, pendente, pago, reembolso em processamento, parcialmente reembolsado, reembolsado, exceção |
| Preparação | Aguarda pagamento, exemplares em preparação, lote em preparação, em transporte, recebido no ponto, pronto, entregue, suspenso/cancelado |

As transições devem ser explícitas, com motivo e ator. Estado “em impressão” só é usado quando houver impressão local confirmada. O percurso geral não exige uma impressão local para todas as encomendas, porque existe abastecimento alternativo.

Reembolso parcial ou divergência exige análise antes de entregar; não deve concluir automaticamente a entrega integral ou cancelar silenciosamente toda a encomenda. A regra comercial final será registrada nas condições. Correção de uma baixa usa evento compensatório com motivo e autorização, sem apagar o histórico.

## Lotes e disponibilidade

1. Consultar pedidos pagos por título, edição e ponto, separando interesse gratuito e tentativas pendentes.
2. Registar a aquisição/produção internamente e conferir que a obra, idioma e características correspondem à oferta.
3. Organizar lotes e alocações. Transporte é assumido pela NerLev; o comprador não recebe uma cobrança posterior de portes.
4. Confirmar recebimento no ponto e disponibilidade dos exemplares alocados.
5. Marcar como pronto apenas o pedido integral e elegível; gerar/ativar código privado e gravar aviso na outbox.
6. Enviar email com endereço, instrução de marcação, contacto e acesso privado. “Lote recebido” não marca encomendas não pagas como prontas.
7. Após conferência no ponto, executar entrega única e atualizar o acompanhamento.

A primeira versão faz entrega integral por pedido. Se faltarem exemplares ou houver uma necessidade de entrega parcial, o caso fica com a gestão até existir uma política e uma implementação próprias; o sistema não marca todos como entregues por uma baixa parcial.

Suspender o ponto bloqueia novas compras nesse local. Pedidos existentes mantêm o endereço histórico e entram no tratamento operacional necessário. Mudar ponto de um pedido pago requer ação do administrador, histórico e nova comunicação, sem alterar a origem da divulgação.

## Emails e tarefas recuperáveis

Mensagens: interesse registado, resultado de pagamento quando aplicável, pedido confirmado, acesso/recuperação, pronto para levantamento e alteração relevante de ponto/estado. Newsletter não é requisito para essas mensagens e continua a ter finalidade separada.

Usar domínio remetente próprio verificado no Resend; `baxhentech@gmail.com` é atendimento e Reply-To. O remetente atual `onboarding@resend.dev` é de sandbox e precisa ser substituído para o lançamento. [Domínios Resend](https://resend.com/docs/dashboard/domains/introduction).

Gravar a tarefa de mensagem na mesma transação da mudança de negócio. Uma falha de envio não apaga o interesse nem o pagamento. Repetir com limite e estado visível no painel; deduplicar por pedido/tipo/versão do aviso.

Proposta inicial: processador de eventos/outbox/reconciliação em lotes pequenos, com agendamento Netlify e execução manual controlada para recuperação. O horário do agendador é UTC; o prazo comercial é interpretado em Europe/Lisbon. A agenda automática só corre em deploy publicado, portanto staging precisa de invocação de teste própria. [Scheduled Functions](https://docs.netlify.com/build/functions/scheduled-functions/).

## Acesso e dados privados

Administrador NerLev gere cadastros e operação. Responsável por ponto consulta e entrega apenas no seu âmbito. O cliente usa acesso privado ao pedido, sem precisar criar uma conta pessoal nesta etapa. Reutilizar autenticação do Payload nas áreas de gestão, caso adotado, sem introduzir um segundo sistema independente de responsáveis.

Operações da Local API executadas em nome de um utilizador precisam do contexto autenticado e de `overrideAccess: false`; essa API ignora controle de acesso por padrão. Uma conta autenticada não ganha acesso a todos os pontos. [Permissões da Local API](https://payloadcms.com/docs/local-api/access-control).

Não confiar em botões escondidos ou em um ID de ponto enviado pelo cliente para autorizar ações. O servidor consulta a atribuição real. Código de outro ponto retorna indisponibilidade para aquela sessão, sem revelar dados do comprador. Criar limites específicos para recuperação, consultas de código, formulários e checkout; indisponibilidade de autorização nunca permite uma entrega.

O PostHog atual inicia a medição sem consentimento e inclui query strings no pageview. Antes das novas páginas privadas, impedir inicialização até à escolha de cookies e excluir acompanhamento, retorno do pagamento, recuperação, administração e entrega. Remover tokens, emails, referências e códigos de URLs de medição, logs e relatórios; usar eventos agregados da campanha pública. O histórico transacional necessário fica no banco da operação.

## Migração e recuperação futura

Manter migrações, exportação e restauração independentes da NerLev. A migração futura inclui `nerlev`, `nerlev_cms`, arquivos necessários, configurações de autenticação, segredos no destino e tarefas de processamento. Conferir sequências/IDs, vínculos e contas de responsáveis. Durante corte de banco, pausar novas compras de forma controlada e preservar/reprocessar eventos recebidos; trocar o banco não pode duplicar pagamento ou email.

O ensaio de restauração deve comprovar: mesmo pedido, mesmo ponto, mesmo estado financeiro, mesmo histórico e entrega única. Backups e exportações do produto não devem incluir dados do Cut Engine ou de outros schemas.

## Ambientes e configuração

| Configuração | Aplicação |
| --- | --- |
| Stripe secret key e webhook secret | Somente servidor; valores distintos entre teste e produção; versão da API fixada e eventos compatíveis |
| Price ID ou mapeamento da oferta | Identidade por ambiente, conferida contra valor/moeda da oferta versionada |
| Conexão do CMS e segredo de autenticação | Somente servidor; schema e papel limitados ao produto |
| Supabase | Preservar factories em `src/shared/infrastructure/supabase/client.ts`; segredos de serviço nunca no navegador |
| Resend e remetente | Credencial de servidor, domínio verificado, From e Reply-To definidos |
| URL do site | URLs de retorno e links de email correspondem ao ambiente, sem levar teste ao domínio de produção |
| Campanha e bloqueio operacional | Estado comercial na gestão; bloqueio de manutenção no servidor pode impedir novas compras sem apagar pedidos |

Atualizar validadores de ambiente e exemplos sem valores reais. Não copiar credenciais de outros produtos para o código ou para os documentos. Manter scripts de migração fora da inicialização automática de cada request/build. Na hospedagem, verificar conexões, execução das tarefas e armazenamento persistente antes de habilitar uploads; nesta etapa as artes existentes podem continuar versionadas como assets estáticos.


## Limites

Registro de contexto e planejamento. Nenhum teste de aplicacao, integracao Stripe, migracao ou publicacao e declarado concluido por este artefato. Aprovar livros, capas ou ativar producao nao faz parte desta importacao.

## Verificacao

Hashes das entradas e skills conferidos pelo comando registrado no envelope. Evidencias anteriores sao citadas com sua proveniencia, sem simular nova execucao.

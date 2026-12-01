# Decisoes confirmadas propostas e pendentes

## Objetivo

Confirmadas pelo usuario: EUR10, Stripe, Portugal, Unanimis/endereco, contactos, transporte pelo vendedor e fornecimento mesmo com procura baixa. Propostas tecnicas: Payload, schemas isolados, Checkout hospedado, outbox e entrega integral. Pendentes para abertura real: configuracao da conta Stripe, faturacao, condicoes finais, calendario fisico, remetente e responsaveis. Autorizacao atual: pode construir usando o mastermind. Nao registrar aprovacao do livro, da capa ou de publicacao.

## Entradas

- docs/launch/plano-atualizacao_2026-11-23_v01/00-plano-geral.md SHA256 e6a7629c6ebcd27a78517400de2ceaf2e726e8f7f767bc3239dbab36c291c776
- docs/launch/plano-atualizacao_2026-11-23_v01/01-paginas-e-painel.md SHA256 eee25e2310464a4ab85c3b0492deffd0a545bf033344704fc3804651122f318a
- docs/launch/plano-atualizacao_2026-11-23_v01/02-dados-stripe-e-operacao.md SHA256 738b80a9b21f2de509980ad93e414643e77906837af171de1e118bafac3c9930
- docs/launch/plano-atualizacao_2026-11-23_v01/03-backlog-e-validacao.md SHA256 38a0e197920fa756c3d6386eeabf1dedb3914e7c464a9d2bec40dd6e3431d3fb
- docs/launch/dados-e-backoffice_2026-11-23_v01/02-dados-iniciais.json SHA256 7c793a2874ed346ad8191f30be8370669ec416454708a718cf0f59cfda66eff5
- docs/design/natal-davi_prototipo_2026-11-23_v04/README.md SHA256 970fff7632ac31a331dbb35614492bcba82b9c837107916bfd5e529c836219e6
- docs/design/natal-davi_prototipo_2026-11-23_v04/evidencias/validacao.json SHA256 2764ce5ef244dc3a622b043af084c0ff1bb1924952838a2d2bcbc38792b6b41d

## Resultado

# Plano de atualização do site NerLev

Data: 23 de novembro de 2026. Objetivo: transformar o protótipo do Natal de Davi numa operação de lançamento com amostra, interesse gratuito, pré-venda em Portugal, cobrança pelo Stripe e levantamento em igrejas. Este plano prepara a implementação; o design final ainda precisa de aceite do usuário. Não altera o site publicado, instala CMS, migra banco ou ativa pagamentos.

## Definições vigentes

| Tema | Definição |
| --- | --- |
| Produto prioritário | S01, Ele tomou o meu lugar — Uma história de Davi, edição física em português, 36 páginas, de Leonardo Rebouças Batista |
| Preço final | €10 por exemplar; total dos livros calculado pela quantidade |
| Interesse gratuito | Regista intenção de compra, sem pagamento, garantia de exemplar ou autorização de levantamento |
| Compra paga | Pagamento integral antecipado pelo Stripe, com compromisso de fornecimento do vendedor |
| Mercado direto | Portugal, com escolha do ponto antes de pagar; sem envio postal nesta fase |
| Encerramento | Natal, interpretado como 25/12/2026, em Europe/Lisbon; hora exata continua a ser configurada |
| Fornecimento | Não depende de meta mínima; a alternativa de abastecimento para baixo volume é interna à NerLev |
| Impressão local | Até cinco dias úteis após o início confirmado pela gráfica; não é o prazo de levantamento |
| Transporte dos lotes | Por conta de Leonardo/NerLev, sem portes adicionais ao comprador |
| Primeiro ponto | Unanimis Setúbal, Estrada da Graça, 192, Setúbal |
| Agendamento | Após aviso de disponibilidade, por baxhentech@gmail.com ou WhatsApp +351 932 529 986, com Leonardo/NerLev |
| Vendedor | Baxhen, com identificação jurídica e endereço brasileiro já consolidados no pacote cadastral |
| Outros países | Sem pré-venda direta; opção Amazon quando o destino da edição estiver conferido, mais registo de novidades no país |
| Amazon em Portugal | Não apresentar no percurso público; abastecimento alternativo não é uma opção de compra do visitante português |

Encerrar a campanha no Natal não equivale a garantir o levantamento até ao Natal. O prazo público deve explicar essa distinção junto da oferta, das condições e da confirmação.

## Base existente e trabalho novo

O código atual usa Next.js 16.3.6, React, TypeScript, next-intl, Supabase/Postgres, Resend, PostHog e Netlify. Os módulos existentes são catálogo, questionário, feedback, leads, atribuição e analytics. As migrações atuais pertencem ao schema `nerlev`, no banco compartilhado com outro produto. As funcionalidades de pedido, Stripe, igrejas e entrega ainda precisam ser implementadas.

O catálogo atual em `src/modules/catalog/domain/books.ts` contém B01. S01 precisa entrar como produto próprio, sem substituir o B01. `src/lib/i18n/routing.ts` tem PT, EN, ES e FR, com inglês como idioma padrão. Parte da documentação antiga ainda descreve três idiomas; o código atual orienta esta atualização. O protótipo v04 foi revisto em PT/EN e não comprova revisão de ES/FR.

O protótipo é a referência visual e de comportamento. Seus pedidos em memória, identidades de demonstração, controles de revisão e estados forçados não entram na aplicação real.

## Arquitetura proposta

Manter o site no repositório existente, com os módulos e a separação entre domínio, casos de uso, infraestrutura e interface. Usar Stripe para pagamentos e Resend para mensagens transacionais. Manter o banco compartilhado por enquanto, com isolamento dos dados NerLev e possibilidade de exportar o produto depois.

**Payload é a proposta para gestão de igrejas, pontos, campanhas e configurações.** A primeira fase deve provar a compatibilidade e o isolamento antes de consolidar sua adoção. Catálogo editorial, textos do livro e questionário continuam nas fontes versionadas nesta entrega. O CMS não passa a aprovar livros nem a editar pagamentos livremente.

| Área | Fonte e responsabilidade |
| --- | --- |
| Catálogo e amostra | Código/assets versionados e registros editoriais existentes |
| Igrejas, pontos e campanhas | Payload, em `nerlev_cms`, caso a prova técnica seja aprovada |
| Preço e condições vigentes | Oferta versionada na gestão; cada compra guarda uma cópia imutável |
| Interesses, pedidos e operação | Aplicação, em `nerlev`, com migrações próprias |
| Cobrança | Stripe; estado local sincronizado e auditável |
| Entrega | Casos de uso da aplicação; baixa única no banco |
| Questionário | Motor e definições atuais, sem alterar perguntas, pesos ou pontuação |

Não haverá duas listas manuais de igrejas. O site lê a projeção pública dos cadastros publicados; a encomenda guarda o ponto escolhido e os dados acordados na compra. Uma alteração de endereço exige tratamento explícito dos pedidos antigos.

## Fases e dependências

| Fase | Trabalho | Entrega verificável | Depende de |
| --- | --- | --- | --- |
| F0 | Fechar referência visual, matriz comercial, versões e estratégia do CMS | Escopo aceito e prova de compatibilidade/isolamento | Plano e protótipo v04 |
| F1 | Preparar banco, permissões, ambientes e modelos de domínio | Migrações ensaiadas numa base isolada; dados reais preparados | F0 |
| F2 | Construir a gestão de igrejas, pontos e campanhas | Adicionar e publicar uma segunda igreja sem editar código | F1 |
| F3 | Implementar layout e páginas públicas, catálogo S01, amostra e regra por país | Navegação responsiva e oferta correta nos quatro idiomas | F0; leitura da gestão depende de F2 |
| F4 | Implementar interesse gratuito e pedidos | Interesse confirmado e pedido consistente, sem cobrança ativa | F1, F2 e formulários de F3 |
| F5 | Integrar Stripe e resultado do pagamento | Compra completa em teste, com confirmação confiável no servidor | F4 |
| F6 | Implementar lotes, acompanhamento, entrega e notificações | Pedido pago torna-se pronto e é entregue uma só vez | F2, F4 e F5 |
| F7 | Concluir textos, acessibilidade, idiomas, SEO, medição e operação | Homologação dos percursos e prontidão comercial | F3 a F6 |
| F8 | Publicar e abrir a pré-venda | Versão publicada com monitorização e plano de recuperação | F7 e decisões de abertura concluídas |

A interface pública pode ser desenvolvida enquanto a gestão e o banco são preparados. A abertura da cobrança depende de toda a cadeia entre pedido, confirmação, acompanhamento e entrega; não apenas do botão do Stripe.

### F0 Definir a implementação

1. Usar a v04 como referência e apresentar o aceite final de design com as pendências reais identificadas. Não presumir aprovação pela validação técnica anterior.
2. Conferir os estados sem país, Portugal, outros países, campanha ativa/encerrada e ponto suspenso.
3. Testar integração mínima Payload/Next/Netlify num ambiente separado. A documentação consultada exige, na linha Next 16, 16.4.5 ou superior abaixo de 17 e versões específicas de Node; a base atual precisa de compatibilização. Fixar versões testadas e o lockfile. [Requisitos do Payload](https://payloadcms.com/docs/getting-started/installation).
4. Separar layout e rotas administrativas do site localizado, preservando as URLs públicas e os quatro idiomas.
5. Registrar a decisão nova de gestão em ADR próprio, sem apagar o ADR histórico de conteúdo em Git. Se a prova do Payload falhar, manter os mesmos contratos e avaliar painel próprio limitado; não desviar as migrações para schemas de outros produtos.

### F1 Preparar os dados

Criar migrações separadas para `nerlev` e `nerlev_cms`, controles de acesso, IDs estáveis, histórico e tarefas transacionais. Ensaiar instalação e recuperação numa base de desenvolvimento sem dados pessoais reais. Conferir o resultado antes de executar qualquer migração no banco compartilhado. A lista de tabelas e estados está em [dados e operação](02-dados-stripe-e-operacao.md).

### F2 Habilitar a gestão

Entregar cadastro de igrejas, pontos, campanhas, responsáveis e configurações. Importar somente a Unanimis e os dados confirmados; nenhuma igreja ou encomenda fictícia do protótipo. Inicialmente Leonardo pode gerir o agendamento sem inventar um responsável da igreja. O vínculo administrativo para entregar livros deve existir antes da operação real.

### F3 Atualizar a experiência pública

Transportar o design para componentes de produção, com cabeçalho, navegação, rodapé, seletor de país, livro S01, leitor de amostra e ofertas distintas. Conservar o B01 e o questionário. Preparar textos em PT/EN/ES/FR, com a edição física em português explicitada em qualquer idioma. O mapa completo está em [páginas e painel](01-paginas-e-painel.md).

### F4 Gravar interesse e pedido

Separar o registo gratuito da compra. Implementar validação, proteção contra abuso, persistência, conversão de interesse sem somar quantidades, fotografia dos dados comerciais e tratamento de falhas. A referência do pedido, o acesso privado e o código de levantamento são identificadores diferentes.

### F5 Cobrar pelo Stripe

Recomendação de integração: Checkout hospedado com sessão criada pelo servidor para o pedido. A página NerLev recolhe quantidade e ponto; o Stripe recolhe os dados de pagamento. Preço, moeda e quantidade são conferidos no servidor antes da sessão. [Checkout hospedado](https://docs.stripe.com/checkout/quickstart).

O retorno do navegador mostra o estado confirmado pelo servidor. Webhooks e reconciliação garantem que uma compra paga não dependa de o cliente voltar à página. A preparação de livros começa após confirmação do pagamento; autorização para levantamento continua dependente da disponibilidade física. [Confirmação e fulfillment](https://docs.stripe.com/checkout/fulfillment.md?ui=full-page).

### F6 Operar o levantamento

Criar lotes por título/edição e ponto, confirmar recebimento, marcar pedidos completos como prontos e enviar o aviso. O comprador agenda por email/WhatsApp. O responsável autenticado procura o código, confere nome e quantidade e regista a entrega integral. O servidor impede repetição, entrega em outro ponto, pagamento pendente e pedido cancelado.

### F7 Homologar

Executar os percursos prioritários e as verificações existentes, concluir textos e configurações comerciais, confirmar domínio remetente e contactos, testar recuperação de acesso e falhas de mensagens. Rever responsividade, leitor, teclado, leitores de ecrã e os quatro idiomas. Os [critérios de aceite](03-backlog-e-validacao.md) definem o que deve passar.

### F8 Publicar e acompanhar

Preparar a versão para revisão em staging com Stripe de teste. Antes da abertura, conferir conta de produção, produto/preço em EUR, webhook e domínio remetente. Publicar o site com a compra inicialmente controlada por configuração; abrir a campanha depois da conferência. Desligar novas compras deve preservar acompanhamento, emails pendentes e atendimento dos pedidos existentes.

## O que precisa estar decidido antes da cobrança

| Item | Situação e ação |
| --- | --- |
| Conta Stripe | Prestador escolhido; conferir conta vinculada ao vendedor, capacidade de cobrança em EUR, credenciais por ambiente e métodos realmente disponíveis |
| Faturação e impostos | Definir a operação com o responsável contabilístico e distinguir a confirmação do Stripe da documentação fiscal a emitir |
| Condições de compra | Fechar cancelamento, devolução, reembolso, prazo de não levantamento, terceiros e mudança de ponto |
| Prazo da campanha | Configurar o instante de encerramento em Europe/Lisbon e o tratamento de sessões iniciadas antes do fecho |
| Disponibilidade | Confirmar o calendário físico antes de prometer uma data; manter aviso e agendamento enquanto não houver data fechada |
| Remetente | Verificar domínio próprio para emails automáticos; Gmail permanece atendimento e Reply-To |
| Gestão da entrega | Criar acesso de Leonardo e, quando designados, dos responsáveis locais |
| Material público | Fechar capa, recorte da amostra e destinos internacionais conferidos; não promover uma edição sem disponibilidade confirmada |

Essas pendências não impedem preparar código, design, testes, cadastros ou integração em modo de teste.

## Escopo da primeira abertura

Inclui um título de Natal na pré-venda direta, interesse gratuito, igrejas e campanhas escaláveis, Stripe, acompanhamento privado, avisos, agendamento e entrega integral por código. O painel deve permitir verificar pagamentos pendentes, pedidos por ponto, lotes, falhas de email e divergências de conciliação.

Ficam para outra etapa: correio para Europa, múltiplos produtos no mesmo carrinho, descontos automáticos, comissões por igreja, conta pessoal do comprador, transferência autónoma entre pontos, entrega parcial, logística avançada e migração editorial completa para CMS. A estrutura de dados deve permitir evoluir sem anunciar esses serviços agora.

## Custos e acompanhamento

Priorizar a infraestrutura já existente, sem contratar nova hospedagem ou banco apenas para iniciar a campanha. O núcleo do Payload tem licença MIT; isso não elimina uso de recursos, armazenamento, emails ou custos do Stripe. Conferir as condições das contas existentes e o uso previsto antes da abertura, sem assumir gratuidade ilimitada. [Licença Payload](https://github.com/payloadcms/payload/blob/main/LICENSE.md).

Na gestão, separar quantidade paga, receita bruta, reembolsos, taxas reais do prestador e custos de abastecimento/transporte. Os orçamentos de impressão continuam internos. O preço público confirmado permanece €10 por exemplar, e uma baixa procura não converte a compra em campanha cancelável por falta de meta.

As fases são ordenadas por dependência, sem uma promessa artificial de prazo de desenvolvimento. Após F0, estimar o esforço restante com base no resultado da integração e nas condições comerciais ainda por fechar. O calendário de impressão só começa com o início confirmado da produção local.

## Documentos de execução

- [Páginas públicas e painel](01-paginas-e-painel.md).
- [Dados, Stripe e operação](02-dados-stripe-e-operacao.md).
- [Backlog e validação](03-backlog-e-validacao.md).
- [Fontes e estado do plano](04-fontes-e-status.json).
- [Dados comerciais consolidados](../dados-e-backoffice_2026-11-23_v01/00-dados-confirmados.md).
- [Protótipo v04](../../design/natal-davi_prototipo_2026-11-23_v04/README.md).


## Limites

Registro de contexto e planejamento. Nenhum teste de aplicacao, integracao Stripe, migracao ou publicacao e declarado concluido por este artefato. Aprovar livros, capas ou ativar producao nao faz parte desta importacao.

## Verificacao

Hashes das entradas e skills conferidos pelo comando registrado no envelope. Evidencias anteriores sao citadas com sua proveniencia, sem simular nova execucao.

# Loja postal NerLev — operação e abertura

15/12/2026. Referência da implementação `store` v2, dos ensaios e da configuração inicial do banco remoto. **A migração foi aplicada e a Data API foi verificada; a cobrança em produção continua desligada.** O README principal e parte da documentação de arquitetura preservam etapas anteriores do projeto. Validar um build local não comprova publicação do site em produção.

## Definições comerciais e pendências

Atualização posterior à configuração Stripe: o proprietário confirmou que a faturação das vendas expedidas de Portugal ainda não está definida; autorizou a morada de devolução em Setúbal nos termos públicos/documentos e aprovou Amazon livre fora de Portugal com inscrição facultativa separada. A [revisão dos termos e privacidade](legal-review-2026-12-15-v02.md) descreve a implementação e o que continua a impedir a abertura. Os bloqueios de cobrança permanecem desligados.

- B01 em português: €10 por exemplar; compra em Portugal, incluindo Madeira e Açores. Expedição em até cinco dias úteis; esse prazo não é uma promessa de entrega ao destinatário em cinco dias.
- O proprietário confirmou **90 exemplares disponíveis** em 15/12/2026. A entrada provisória anterior foi preservada, e uma atualização administrativa marcou `inventoryConfirmed=true`, com revisão e histórico, sem nova entrada nem movimento de estoque: saldo 90, reservas zero e alocações zero. A quantidade de 400 refere-se à próxima tiragem e não condiciona os pedidos do estoque atual. Confirmar o saldo não ativa checkout ou cobrança.
- A semente mantém saldo zero e `inventoryConfirmed=false`. Não representa a contagem física nem autoriza publicar disponibilidade. O recebimento real deve usar o ajuste administrativo idempotente, com motivo e histórico.
- **Estimativa autorizada em 15/12/2026:** o proprietário autorizou usar 118 g por exemplar como referência e estimar a embalagem. Foram adotados **150 g e €2,25 por embalagem, até 10 livros por volume**, substituindo a provisão anterior de €0,80. Esses dados são válidos para homologação sem aguardar pesagem; são estimativas, não medições do exemplar local ou do pacote pronto.
- Referência Amazon consultada em 15/12/2026: a [edição portuguesa B01, ASIN B0HKYZ1LHN](https://www.amazon.es/dp/B0HKYZ1LHN), informa 118 g, 36 páginas, 20,96 × 0,23 × 20,96 cm e ISBN 9798176507119. Os 118 g constituem a referência de peso autorizada para o cálculo inicial; não comprovam que o exemplar da gráfica local foi pesado.
- Base da embalagem: a [PIT Variofix, artigo 20152](https://www.pitpackaging.pt/embalagem-para-envio/caixas-de-envio/embalagens-de-cartao-ondulado/embalagem-para-livro-variofix), publica dimensões internas de 225 × 225 × 60 mm, aproximadamente 106 g e preço de €1,89 com IVA para 25–74 unidades (€1,69 para 75–149). A provisão de 150 g reserva mais 44 g para etiqueta, proteção e variação; os €2,25 reservam mais €0,36 sobre o preço do menor escalão citado para consumíveis. Esse acréscimo é estimado, não orçamento do fornecedor nem frete de aquisição cotado. Não foi feita compra de embalagens.
- A capacidade de 10 é uma escolha operacional conservadora: dez livros de referência ocupam cerca de 23 mm de altura e pesam 1.180 g; com a embalagem estimada, o volume fica em 1.330 g. O livro de 209,6 × 209,6 mm cabe nas dimensões internas citadas, e essa capacidade mantém folga em relação aos 60 mm de altura e ao limite de 2 kg do motor. Pedidos maiores são divididos em volumes; não se presume capacidade ilimitada por causa da gratuidade.
- O motor usa a tarifa **CTT Editorial Nacional Normal 2026, sem Serviço Especial de Registo**, conferida na [página oficial](https://www.ctt.pt/empresas/solucoes-de-gestao-e-setoriais/solucoes-setoriais/editores-e-livreiros/correio-editorial-nacional) e no [preçário 2026, página 24](https://www.ctt.pt/contentAsset/raw-data/67a2c94d-1224-450d-8c9a-c62269cb1717/file/e69f5381-d2f8-498f-af1b-dd67112a29ff/export/tarifario_2025_revisto.pdf#page=24), codificada em [shipping.ts](../src/modules/store/domain/shipping.ts). Cada volume admite até 2 kg, incluindo embalagem. A tarifa tem validade configurada e não é prorrogada automaticamente para 2027.
- Abaixo de €40 de livros, cada remessa cobra porte calculado pelo peso estimado autorizado, embalagem estimada e margem de €2. A partir de €40 no subtotal global dos livros, **todas as remessas do carrinho têm frete gratuito**. O limiar exclui o próprio frete; os custos internos continuam registrados.
- Estoque disponível e pré-venda podem originar remessas distintas. O checkout inclui as cobranças de envio de cada remessa no total apresentado antes do pagamento. Datas e condições de uma pré-venda futura precisam de definição própria.

Parâmetros de trabalho adotados para a homologação:

| Parâmetro                             |          Valor | Origem                                              |
| ------------------------------------- | -------------: | --------------------------------------------------- |
| `weightGrams` do B01-pt               |          118 g | Referência Amazon autorizada; não medido localmente |
| `shipping.packagingWeightGrams`       |          150 g | Estimativa conservadora da embalagem completa       |
| `shipping.packagingCostMinor`         |   225 cêntimos | Provisão de €2,25 por volume                        |
| `shipping.maxBooksPerParcel`          |             10 | Capacidade operacional estimada                     |
| `shipping.marginMinor`                |   200 cêntimos | Margem comercial de €2 por volume cobrado           |
| `shipping.freeShippingThresholdMinor` | 4.000 cêntimos | Subtotal global de livros do pedido                 |
| `shipping.registered`                 |        `false` | Editorial Normal, sem suplemento de registo         |

Tabela provisória para B01-pt a €10, aplicando os parâmetros acima e arredondamento a cêntimos:

| Livros | Peso estimado dos volumes | Porte CTT | Embalagem estimada |  Frete cobrado ao cliente | Total com livros |
| -----: | ------------------------- | --------: | -----------------: | ------------------------: | ---------------: |
|      1 | 268 g                     |     €0,91 |              €2,25 |                     €5,16 |           €15,16 |
|      2 | 386 g                     |     €1,24 |              €2,25 |                     €5,49 |           €25,49 |
|      3 | 504 g                     |     €1,92 |              €2,25 |                     €6,17 |           €36,17 |
|      4 | 622 g                     |     €2,00 |              €2,25 |                     €0,00 |           €40,00 |
|     10 | 1.330 g                   |     €2,47 |              €2,25 |                     €0,00 |          €100,00 |
|     11 | 1.330 g + 268 g           |     €3,38 |              €4,50 | €0,00 em ambos os volumes |          €110,00 |

Nos pedidos abaixo do limiar, o frete soma porte CTT, €2,25 de embalagem e €2 de margem por volume. Desde quatro B01 a €10, o subtotal de livros atinge €40 e zera a cobrança de todas as remessas, mesmo quando separam estoque e pré-venda. O porte e a embalagem continuam sendo custos da operação. A autorização para estimar não confirma o estoque nem ativa `legalReady`, checkout ou cobrança em produção; a abertura continua sujeita aos demais controles.

Os parâmetros foram salvos em produção pela RPC administrativa, com histórico explícito da referência Amazon e das estimativas. `shipping.confirmed=true` registra o aceite operacional desses parâmetros, sem alegar pesagem. Política em rascunho, checkout, cobrança live e demais controles de abertura continuam fechados. A conferência encontrou zero pedidos de produção, incluindo TEST, e preservou os catálogos do legado e dos outros produtos. Prova externa: `nerlev-store-backup_2026-12-15_v01/shipping-estimates-accepted-2026-12-15T04-06-41-987Z.json`. A confirmação posterior dos 90 exemplares, sem duplicação, consta em `nerlev-stock-confirmation_2026-12-15_v01/stock-confirmation-proof_v01.json`.

## Arquitetura e fonte dos dados

[Tipos](../src/modules/store/domain/types.ts), [portas](../src/modules/store/application/ports.ts) e [casos de uso](../src/modules/store/application/use-cases.ts) separam catálogo, cotação, pedido, tentativa Stripe, pagamento, estoque e remessa. Valores são inteiros em cêntimos EUR. A morada é validada e persistida antes de criar a sessão Stripe.

O catálogo comercial, preços, política operacional e estoque ficam no PostgreSQL, em objetos `nerlev.store_*`. O adaptador usa o cliente de servidor `service_role`, sempre no schema `nerlev`. A Data API não deve conceder leitura de compradores, contatos ou execução das RPCs a `anon`, `authenticated` ou `PUBLIC`.

O Payload autentica o administrador; as ações da loja exigem novamente perfil `admin` e origem válida. Não há uma coleção ORM paralela de pedidos ou de saldo. Alterar a quantidade disponível enviada pelo formulário de produto não altera o estoque: apenas os movimentos administrativos e as transações de reserva/alocação/expedição o fazem.

O lançamento S01 com levantamento em igreja permanece no módulo `commerce`, nas tabelas e rotas anteriores. A nova integração usa metadata Stripe `product=nerlev_store`, inbox/outbox e endpoints próprios; não altera pedidos nem lotes do fluxo antigo.

O público recebe projeções sem endereço privado do remetente e sem decomposição de custos ou margem. Acompanhamento requer uma capacidade privada; referência pública e ID de sessão Stripe não autorizam leitura do pedido. Os tokens usam namespace `store:v2` e hash, aproveitando o segredo de acesso existente sem misturar autorizações com o legado.

## Rotas implementadas

Os segmentos entre colchetes são padrões de rota, não valores reais de acesso.

| Rota                                                    | Finalidade                                                                      |
| ------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `/[locale]/livros` e `/[locale]/livros/[slug]`          | Catálogo, edição e entrada no carrinho ou canal internacional.                  |
| `/[locale]/comprar/[sku]`                               | Acesso à edição escolhida e formulário do canal internacional quando aplicável. |
| `/[locale]/loja/carrinho`                               | Itens, cotação, morada, termos e início do checkout.                            |
| `/[locale]/loja/pagamento`                              | Retorno Stripe, vinculado ao acesso privado do navegador.                       |
| `/[locale]/loja/pedido/[token]`                         | Acompanhamento privado.                                                         |
| `/[locale]/loja/pedido/recuperar`                       | Recuperação com resposta pública neutra.                                        |
| `/[locale]/loja/novidades` e `/[locale]/loja/sugestoes` | Newsletter e sugestões.                                                         |
| `/[locale]/loja/newsletter/confirmar` e `/cancelar`     | Confirmação e cancelamento por capacidade recebida no email.                    |
| `/[locale]/loja/gestao`                                 | Catálogo, política, estoque, remessas e comunicação; somente administrador.     |
| `POST /api/store/stripe/webhook`                        | Corpo original assinado; persistência durável na inbox.                         |
| `POST /api/store/maintenance`                           | Reconciliação e outbox, com autenticação própria de serviço.                    |

A função Netlify `store-maintenance` chama apenas a própria implantação a cada cinco minutos. Uma prévia não deve recorrer ao domínio de produção. Desligar novas compras não é motivo para interromper a reconciliação de sessões já existentes ou o acesso aos pedidos.

## Configuração e controles de abertura

Nenhum segredo deve ser registrado neste documento, no Git, em screenshots ou em logs. Conferir o ambiente e o contexto de implantação antes de configurar valores.

| Configuração                                             | Estado seguro / finalidade                                                                    |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `NERLEV_STORE_CHECKOUT_ENABLED`                          | Ausente ou `false`: não cria checkout da loja.                                                |
| `NERLEV_STORE_LIVE_PAYMENTS_ENABLED`                     | Ausente ou `false`: impede cobrança com chave live.                                           |
| `STRIPE_SECRET_KEY`                                      | Chave do ambiente correto; homologação usa apenas teste.                                      |
| `STORE_STRIPE_WEBHOOK_SECRET`                            | Assinatura do novo endpoint; independente de `STRIPE_WEBHOOK_SECRET` legado.                  |
| `STRIPE_ACCOUNT_ID`                                      | Conferência opcional da conta esperada.                                                       |
| `NEXT_PUBLIC_SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` | Projeto de dados correto; a chave de serviço permanece exclusivamente no servidor.            |
| `ORDER_ACCESS_SECRET`                                    | Pelo menos 32 caracteres; preservar o segredo existente e planejar qualquer rotação.          |
| `NEXT_PUBLIC_SITE_URL`                                   | Origem canônica; live exige HTTPS. URLs de retorno ficam congeladas na tentativa.             |
| `NERLEV_MAINTENANCE_SECRET`                              | Protege a manutenção; pelo menos 32 caracteres.                                               |
| `RESEND_API_KEY` e `EMAIL_FROM`                          | Envio por domínio próprio verificado. O worker não usa Gmail nem remetente sandbox como From. |
| Configuração Payload existente                           | Mantém a autenticação administrativa; não confere autorização de compra por si só.            |

A política remota permanece `draft`, com `checkoutEnabled=false`, `legalReady=false`, versões de termos/privacidade nulas e `acceptsAudience=false`. Os parâmetros estimados de transporte estão aceites, e o remetente foi cadastrado privadamente. B01-pt tem saldo confirmado de 90, `held=0` e `allocated=0`. Os quatro flags de ambiente da loja e do legado foram conferidos como `false` na Netlify. Abrir um flag não supera os demais bloqueios nem a falta de condições comerciais finais. A [preparação Stripe de produção](stripe-production-preparation-2026-12-15.md) registra a conta conferida, a nova chave restrita TEST criada e homologada, a chave restrita LIVE criada com os mesmos quatro escopos e o webhook LIVE criado com 11 eventos. Chave LIVE, segredo de assinatura e identificação da conta foram salvos apenas como segredos de Netlify Production. A chave LIVE não foi instalada nos contextos preview, branch ou local nem armazenada em arquivo. Após publicar, executar o checklist operacional de verificação, preservando a cobrança OFF; não se afirmam resultados de uma implantação ainda não verificada. Nenhum teste financeiro LIVE foi realizado.

Os controles anteriores `NERLEV_CHECKOUT_ENABLED`, `NERLEV_LIVE_PAYMENTS_ENABLED` e os campos de habilitação/prontidão da oferta S01 permanecem desligados. Ativar a loja não autoriza reabrir a campanha antiga.

O SDK Stripe fixado define a versão de API usada pelo gateway. Conferir o endpoint contra essa versão sem alterar globalmente a versão da conta. O gateway da loja trabalha com cartão e verifica total, moeda, ambiente, tentativa e metadata antes de aceitar o estado financeiro.

## Transações e rotina operacional

Uma cotação guarda revisões de catálogo/política, preços, itens, volumes e validade. O SQL reconfere esses dados, peso, tarifa, margem e frete gratuito. O cliente envia identificadores e quantidades; não determina os valores cobrados.

O início do checkout cria pedido, tentativa e reservas numa transação, bloqueando SKUs em ordem estável. A mesma operação e conteúdo recuperam o resultado; reutilizar o identificador com outro conteúdo é rejeitado. O saldo disponível é `on_hand - held - allocated`.

Pagamento confirmado converte reserva em alocação. A expedição física baixa o saldo uma única vez e registra custo real, rastreio quando existir e email transacional. Pré-venda paga aguarda fornecimento: receber exemplares e preparar a remessa são ações explícitas. Confirmar pagamento não inventa estoque.

Tempo local vencido, retorno ao carrinho ou falha de rede não liberam reserva. A liberação exige estado terminal Stripe reconciliado. Uma criação sem sessão associada continua recuperável com a mesma chave, parâmetros e prazo persistidos; falhas recebem backoff. Pagamento tardio sem estoque suficiente fica pago e em espera para resolução. Reembolso libera alocações não expedidas, mas nunca repõe automaticamente exemplares já enviados; devolução física exige movimento próprio.

Inbox/outbox têm deduplicação, leases e limites de tentativas. Emails só são marcados enviados após confirmação do provedor; o payload privado é limpo ao concluir. Verificar filas e falhas na operação, sem alterar manualmente um pedido para “pago”.

Para o canal Amazon fora de Portugal, o destino precisa estar conferido por edição/país. O link é livre, sem exigir nome ou email. A inscrição de novidades é facultativa, separada do acesso à Amazon; informação familiar opcional limita-se a quantidade/faixas etárias, sem nomes ou nascimento de menores. A newsletter exige confirmação por email; somente assinantes confirmados do idioma escolhido entram na fila, com nova verificação antes do envio e cancelamento das mensagens pendentes ao retirar a assinatura.

## Migração, backup e publicação

1. Identificar endpoint, projeto, schemas e histórico de migrações. Fazer backup protegido dos objetos/dados da NerLev e ensaiar restauração em banco isolado. Preservar os segredos necessários à leitura dos acessos existentes fora do Git.
2. Ensaiar a cadeia de migrações e a nova [20261215120000_store_postal.sql](../supabase/migrations/20261215120000_store_postal.sql). Ela adiciona somente objetos `nerlev.store_*`; não modifica `public`, outro produto ou o schema do CMS. Build e deploy não a aplicam automaticamente.
3. Conferir RLS, privilégios explícitos, RPCs da Data API e acesso real do servidor. O papel do CMS não deve ganhar administração do schema operacional para permitir o checkout.
4. Publicar código compatível com os controles fechados. Configurar homologação separada e testar a integração real de teste antes de qualquer chave live. Não importar compradores fictícios para produção.
5. A quantidade de 90 já foi confirmada sem nova entrada. Ajustes futuros usam somente a diferença por movimento administrativo; não repetir o recebimento inicial com outro identificador. Para peso e embalagem, usar a estimativa autorizada acima: 118 g por livro, 150 g e €2,25 por embalagem, até 10 livros por volume. Não bloquear essa etapa aguardando pesagem nem registrar os valores como medidos. Concluir políticas comerciais/privacidade/faturação, mantendo os controles de abertura fechados. O remetente privado já foi cadastrado. Manter as versões de texto efetivamente publicadas coerentes com a configuração.
6. Somente após os testes isolados e a confirmação de ativação, habilitar a compra no ambiente e na política pretendidos. Conferir o novo webhook, a manutenção e as comunicações antes da abertura.

O retorno seguro é fechar novas compras e preservar banco, webhook, manutenção e acompanhamento. Não apagar tabelas nem restaurar um backup antigo sobre pedidos novos. Um rollback de aplicação precisa continuar atendendo as rotas v2 já usadas por clientes; voltar para uma versão que desconhece esses pedidos exige tratamento próprio. A migração aditiva não tem um rollback destrutivo automático.

## Testes e limite da evidência atual

Usar Node compatível com `package.json` e pnpm 10.13.1. Comandos locais existentes:

```powershell
pnpm verify
pnpm translations:check
pnpm build
node scripts/test-store-sql.mjs
pnpm test:sql
```

O script da loja não lê `.env`, URLs de banco ou APIs: cria PGlite temporário com dados fictícios. Evidência em arquivo é opcional via `NERLEV_STORE_SQL_EVIDENCE_PATH` e exige caminho novo. Nunca sobrescrever uma prova anterior. O comando `pnpm test:sql` também percorre a cadeia histórica e verifica a preservação do fluxo antigo.

O ensaio local atualizado passou **287 verificações**, incluindo backup/restauração em memória e as quatro edições B01 da fonte canônica. EN/ES/FR permanecem listadas, com venda doméstica desativada, saldo zero e pesos não confirmados. Nenhum destino Amazon é semeado como verificado. Lint dos arquivos de persistência e testes passou. A evidência sanitizada foi guardada fora do Git como `nerlev-store-sql-proof_20261215_v02.json`; a prova anterior foi preservada.

Antes da migração, foi preparado um backup lógico protegido **somente do schema `nerlev`** do banco remoto, com TLS 1.3 verificado e transação de leitura. O dump INSERT de 263.274 bytes compartilhou o snapshot exportado usado nas contagens. A restauração local recuperou as mesmas contagens das 21 tabelas. Foi ensaiada **somente a nova migração**, sem reaplicar as antigas; catálogo e contagens do legado restaurado permaneceram iguais. Os hashes dos catálogos remotos `public`/`platform_v2` e do legado também permaneceram iguais durante esse ensaio preparatório.

Prova sanitizada externa: `nerlev-store-backup_2026-12-15_v01/backup-restoration-and-store-rehearsal.json`. O dump e inventários detalhados ficam em diretório privado, com ACL restrita, fora do Git. A fonte SQL conferida pelos dois ensaios é:

```text
20261215120000_store_postal.sql
SHA-256 cb0647fd01e05fce3298b44f8300dad5c236cb7da4657ef8999ac3bb5783d764
```

Após a autorização, essa fonte exata foi aplicada remotamente numa transação com `lock_timeout` e lock de migração. O registro `supabase_migrations` recebeu a versão `20261215120000` com o SQL/hash conferidos. Catálogos do legado e dos outros produtos permaneceram inalterados. A leitura PostgREST com `service_role` retornou HTTP 200 para as quatro edições e para a RPC administrativa, sem pedidos de produção. A leitura anônima de pedidos e a execução anônima da RPC retornaram HTTP 401. Os privilégios SQL de tabelas e funções foram conferidos como negados tanto para `anon` quanto para `authenticated`; não foi criado nem simulado um JWT de usuário autenticado.

A configuração operacional posterior registrou a entrada provisória de 90 pelo histórico de estoque e salvou o remetente pela RPC de política, usando o UUID do administrador existente. Preço de €10, pesos nulos, embalagem não confirmada, versões nulas e gates fechados foram preservados. O endereço permaneceu fora das projeções de produtos; a leitura anônima da política privada retornou HTTP 401. Os identificadores duráveis das operações ficam protegidos fora do Git para permitir retries sem duplicação.

Provas sanitizadas adicionais ficam na mesma pasta externa: `store-migration-and-dataapi.json`, `initial-inventory-*.json` e `sender-policy-*.json`. Elas não contêm o endereço do remetente. O backup e os arquivos de configuração privados não devem ser incluídos no repositório.

Nos ensaios anteriores, passaram **279 testes globais**, lint, typecheck e build de produção em ambiente isolado. A revisão visual no navegador interno identificou e corrigiu o overflow horizontal da versão inglesa. Esses resultados não representam uma nova execução nesta atualização documental nem, por si sós, comprovam integração de pagamento ou envio de emails; a integração Stripe TEST foi verificada separadamente, como registrado a seguir.

As provas atuais não avaliam a restauração nativa de toda a infraestrutura Supabase. PGlite serializa conexões; essa limitação foi complementada por uma prova isolada em **PostgreSQL 17.12 nativo, com 15 verificações concluídas**. Dois workers ficaram bloqueados simultaneamente na disputa pelo estoque: somente um confirmou a transação e o outro recebeu `out_of_stock`, sem reservas ou movimentos órfãos. Os servidores locais criados para o ensaio foram encerrados. Evidência externa: `nerlev-store_2026-12-15/native-concurrency_2026-12-15_v02/native-concurrency-evidence.json`.

## Homologação Stripe TEST — 15/12/2026

**Homologação Stripe TEST concluída nos cenários abaixo**, com chamadas reais à API de teste, usando a chave de teste já existente, API `2026-11-18.endive` e Stripe CLI oficial `1.56.4`. PostgreSQL, PostgREST e CMS da homologação ficaram em ambientes locais isolados. Foram enviados **zero emails** nesses ensaios da loja.

O ensaio de núcleo concluiu **24 verificações** em dois pedidos:

| Pedido de QA          |  Total | Resultado verificado                                                       |
| --------------------- | -----: | -------------------------------------------------------------------------- |
| Compra de um livro    | €15,16 | Pagamento aprovado (`paid`) e reembolso confirmado (`refunded`)            |
| Compra de dois livros | €25,49 | Pagamento recusado; sessão de Checkout posteriormente expirada (`expired`) |

Foram registrados cinco eventos únicos com estado `applied`; dois reenvios de eventos receberam HTTP 200. Após os dois pedidos de núcleo, o saldo de QA voltou a **20 físicos / 0 reservados / 0 alocados** (`on_hand / held / allocated`). Esses números pertencem à fixture local, não à entrada provisória de 90 exemplares de produção.

O fluxo completo também foi exercitado no navegador interno, contra o Next local na porta **46326**: compra de um B01 pela server action real, pagamento no Stripe Checkout TEST com o cartão de teste terminado em `4242` e retorno ao próprio Next. A página mostrou **Pagamento confirmado / Em preparação**, frete de **€5,16**, total de **€15,16** e carrinho vazio. Essa compra constituiu o terceiro pedido da homologação. O reembolso total TEST foi confirmado no Stripe e conciliado pela rota HTTP de manutenção do próprio Next, com HTTP 200 e zero falhas. O saldo voltou a **20 físicos / 0 reservados / 0 alocados**. Ao recarregar a página no navegador interno, pedido e remessa mostraram **Cancelado**, com pagamento **Reembolsado**.

A rota HTTP real de webhook do Next também rejeitou uma assinatura inválida com HTTP 400 (`invalid_signature`), preservando as oito entradas já existentes no inbox e sem persistir o evento fictício. As provas sanitizadas, fora do Git, são `nerlev-stripe-test_2026-12-15/harness_v01/core-final-proof-20261215-040350.json`, `nerlev-stripe-test-local_2026-12-15_v01/next-third-2026-12-15T04-04-28-461Z-after-refund.json` e `next-invalid-signature-proof_v01.json` nessa última pasta. Os testes não alteraram o código da aplicação.

A prova conjunta registra três pedidos TEST em estado terminal, oito eventos únicos aplicados e zero emails enviados. O gate temporário `checkoutEnabled` da política local foi fechado após o ensaio, mantendo as fixtures e o saldo **20 / 0 / 0**. Evidências externas: `nerlev-stripe-test_2026-12-15/harness_v01/joint-final-proof-20261215-040542.json` e `nerlev-stripe-test-local_2026-12-15_v01/qa-final-closed-gate-proof_v01.json`.

Na conferência do site de produção pelo navegador interno, `/pt/comprar/B01-pt` continuou mostrando **Disponibilidade em preparação**, com o botão de adicionar desativado e sem checkout iniciado. Os gates de checkout e cobrança live de produção permanecem **OFF**. A chave de teste não foi instalada na Netlify e não foram criados pedidos TEST na base de produção.

O envio de emails transacionais de pedido/expedição e os demais cenários operacionais ainda não exercitados fisicamente continuam como limites específicos da evidência. A compra e o pagamento em Stripe TEST já foram homologados; isso não comprova entrega de livros, envio dessas comunicações ou autorização para abrir cobrança em produção. Segredos, endereço privado do remetente, URLs de Checkout e capacidades de acesso aos pedidos ficam fora deste documento.

### Nova credencial restrita TEST — prova adicional

A nova `rk_test_`, criada com os quatro escopos previstos para a integração, passou **25 verificações reais** no ambiente local isolado: compra de um livro por €15,16, recusa de dois por €25,49, retry e reenvios sem duplicação, expiração confirmada pelo Stripe e reconciliação de reembolso. O gateway restrito criou com sucesso as linhas de livro e entrega com produtos/preços inline e realizou as leituras; a mesma chave realizou a expiração. **A criação do reembolso TEST usou a antiga `sk_test_` auxiliar**, separadamente, sem atribuir essa permissão à chave restrita.

Essa rodada aplicou sete eventos únicos, com nove recebimentos assinados HTTP 200, incluindo dois reenvios. Os dois pedidos QA ficaram terminais e a fixture regressou a **20 / 0 / 0**. Houve **zero emails enviados e duas notificações pendentes na outbox de QA**; não se afirma entrega de emails de pedido ou expedição. A nova prova não é teste LIVE e não usou a base de produção para pedidos fictícios.

A auditoria de produção posterior foi somente de leitura: **90 / 0 / 0**, `inventoryConfirmed=true`, política em rascunho, controles fechados, zero pedidos, zero tentativas e zero notificações. Provas sanitizadas externas: `nerlev-restricted-stripe_2026-12-15_v01/harness_v02/restricted-final-proof-2026-12-15T08-23-31-677Z.json` e `nerlev-restricted-stripe-local_2026-12-15_v01/production-final-readonly-2026-12-15T08-22-52-707Z.json`. A chave LIVE e o webhook foram criados, e os segredos foram salvos apenas em Production; essas ações posteriores não alteram a evidência TEST nem comprovam recebimento LIVE. Após publicar, executar as verificações de configuração, webhook, manutenção e bloqueio público descritas na [preparação de produção](stripe-production-preparation-2026-12-15.md).

## DNS e estado do email

### Ensaio posterior de emails de pedido

Os quatro emails EMAIL01 de confirmação, recuperação, expedição fictícia e atualização financeira foram enviados pelo worker real em base isolada, exclusivamente ao proprietário, com identificação explícita de TESTE. O Gmail da Baxhen mostrou as quatro mensagens na Inbox; a confirmação apresentou os três anexos de termos, privacidade e formulário. A atualização indicou expressamente o reembolso fictício e o acesso de recuperação recebido abriu a página local de QA. Esta verificação não criou um pagamento nem uma encomenda em produção.

A revisão posterior do proprietário alterou os documentos de retorno e o acesso Amazon. Foi enviada apenas uma nova confirmação EMAIL02, com novos snapshots v03, preservando a prova EMAIL01 e evitando repetir os outros envios. Aceitação Resend e receção Gmail são verificações separadas, registadas nas provas externas. A segunda execução do worker não reenviou mensagens. Os ensaios não alteram a decisão de abertura nem resolvem a faturação.

Provas externas relativas à raiz dos artefatos: `nerlev-order-email_2026-12-15_v01/email-final-verification-1797333970690.json`, `nerlev-order-email_2026-12-15_v01/gmail-receipt-proof_v01.json` e `nerlev-order-email_2026-12-15_v02/email02-final-verification-1797334286382.json`. Os trechos anteriores sobre ausência de envio referem-se aos ensaios Stripe anteriores.

Foram publicados pela interface Cloudflare os três registros autorizados, com a tabela salva conferida: TXT `resend._domainkey` e CNAMEs `rsend` e `send`, estes em modo DNS only. Os três registros também responderam no DNS público. Depois da propagação, o Resend confirmou o domínio como verificado e pronto para envio.

Na Netlify, foram configurados apenas no contexto Production o remetente `pedidos@nerlev.com`, o email do Payload e a chave de envio já existente; os dois flags novos de checkout/cobrança ficaram explicitamente `false`. Um único email técnico foi enviado ao endereço administrativo confirmado pelo proprietário e apareceu como `delivered` no Resend. Não foi criado pedido, pagamento ou inscrição em newsletter para esse teste. Os controles de abertura permanecem fechados.

Evidências sanitizadas externas na pasta `nerlev-store_2026-12-15`: `email-dns-publication.json` preserva o momento inicial pendente; `email-production-settings.json` registra a configuração; `owner-email-test.json` registra a aceitação; `email-ready_20261215.json` registra a confirmação de entrega. A revisão final no navegador interno passou 64 combinações de página/idioma/largura, sem overflow ou selo Netlify; `browser-final-layout.json` guarda os resultados. Os testes visuais usaram provedores vazios e todos os flags de pagamento desligados.

Para a cobertura restante da homologação isolada e da operação, usar a matriz abaixo, considerando os cenários já comprovados nas seções anteriores:

1. Quatro controles legados fechados, dois flags novos fechados por padrão e ausência de persistência simulada em falhas.
2. Duas compras disputando a última unidade; replay da operação; preço/revisão alterados entre cotação e checkout; termos vencidos; edição sem venda doméstica.
3. Compra de um e vários títulos, volumes separados por peso/disponibilidade, limite de 2 kg, Portugal continental/ilhas e limiar de €40 aplicado a todas as remessas.
4. Falha antes/depois da criação Stripe, tentativa sem Session associada, webhook repetido/fora de ordem, expiração confirmada, pagamento tardio e reembolso parcial/total antes/depois da expedição.
5. Acesso privado, recuperação neutra, bloqueio a não administradores e origem inválida; ausência de endereço do remetente, custos internos e capacidades privadas nas projeções públicas/logs.
6. Confirmação/expedição de emails apenas para destinatários de teste autorizados; newsletter pendente versus confirmada, idioma, cancelamento e fila obsoleta; falhas do provedor sem falso sucesso.

**Produção continua bloqueada** até resolver as pendências operacionais/comerciais restantes e obter a confirmação de ativação. A homologação Stripe TEST inicial, o encerramento dos três pedidos fictícios e a rodada adicional de 25 verificações com a nova chave restrita estão concluídos. As credenciais e o webhook foram criados, mas isso não abre cobrança. Após publicar, executar o checklist da preparação de produção e registar os resultados efetivos, sem criar um pagamento LIVE para esse fim. Permanecem os limites específicos de comunicação e operação registrados. A estimativa de pesos/embalagem autorizada não exige aguardar pesagem para homologação. O documento não altera esses controles.

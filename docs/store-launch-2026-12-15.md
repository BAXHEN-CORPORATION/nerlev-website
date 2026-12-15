# Loja postal NerLev — operação e abertura

15/12/2026. Referência da implementação `store` v2, dos ensaios e da configuração inicial do banco remoto. **A migração foi aplicada e a Data API foi verificada; a cobrança real continua desligada.** O README principal e parte da documentação de arquitetura preservam etapas anteriores do projeto. Validar um build local não comprova publicação do site em produção.

## Definições comerciais e pendências

- B01 em português: €10 por exemplar; compra em Portugal, incluindo Madeira e Açores. Expedição em até cinco dias úteis; esse prazo não é uma promessa de entrega ao destinatário em cinco dias.
- O proprietário informou **cerca de 90 exemplares existentes**. Uma entrada administrativa idempotente registrou provisoriamente 90, com motivo de contagem física pendente, ator administrador existente e `inventoryConfirmed=false`. O saldo não autoriza vender enquanto não for confirmado. A quantidade de 400 refere-se à próxima tiragem e não condiciona os pedidos do estoque atual.
- A semente mantém saldo zero e `inventoryConfirmed=false`. Não representa a contagem física nem autoriza publicar disponibilidade. O recebimento real deve usar o ajuste administrativo idempotente, com motivo e histórico.
- Peso do exemplar, peso da embalagem e capacidade por embalagem ainda precisam ser medidos. **€0,80 é uma provisão para embalagem**, não um custo confirmado nem autorização para cobrar essa hipótese.
- Referência Amazon consultada em 15/12/2026: a [edição portuguesa B01, ASIN B0HKYZ1LHN](https://www.amazon.es/dp/B0HKYZ1LHN), informa 118 g, 36 páginas, 20,96 × 0,23 × 20,96 cm e ISBN 9798176507119. Esses dados não confirmam o exemplar da gráfica local nem o peso embalado; não devem preencher `weightGrams` de produção antes da conferência física.
- O motor usa a tarifa editorial CTT de 2026 codificada em [shipping.ts](../src/modules/store/domain/shipping.ts). Cada volume admite até 2 kg, incluindo embalagem. A tarifa tem validade configurada e não é prorrogada automaticamente para 2027.
- Abaixo de €40 de livros, cada remessa cobra porte calculado pelo peso, embalagem confirmada e margem de €2. A partir de €40 no subtotal global dos livros, **todas as remessas do carrinho têm frete gratuito**. O limiar exclui o próprio frete; os custos internos continuam registrados.
- Estoque disponível e pré-venda podem originar remessas distintas. O checkout inclui as cobranças de envio de cada remessa no total apresentado antes do pagamento. Datas e condições de uma pré-venda futura precisam de definição própria.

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

A política remota permanece `draft`, com `checkoutEnabled=false`, `legalReady=false`, versões de termos/privacidade nulas, `acceptsAudience=false` e transporte não confirmado. O remetente foi cadastrado privadamente, sem publicar o endereço. O saldo B01-pt é provisoriamente 90, com `held=0`, `allocated=0` e inventário não confirmado. Os novos flags de ambiente não foram ativados nesta etapa. Abrir um flag não supera os demais bloqueios, nem falta de peso, tarifa ou dados obrigatórios.

Os controles anteriores `NERLEV_CHECKOUT_ENABLED`, `NERLEV_LIVE_PAYMENTS_ENABLED` e os campos de habilitação/prontidão da oferta S01 permanecem desligados. Ativar a loja não autoriza reabrir a campanha antiga.

O SDK Stripe fixado define a versão de API usada pelo gateway. Conferir o endpoint contra essa versão sem alterar globalmente a versão da conta. O gateway da loja trabalha com cartão e verifica total, moeda, ambiente, tentativa e metadata antes de aceitar o estado financeiro.

## Transações e rotina operacional

Uma cotação guarda revisões de catálogo/política, preços, itens, volumes e validade. O SQL reconfere esses dados, peso, tarifa, margem e frete gratuito. O cliente envia identificadores e quantidades; não determina os valores cobrados.

O início do checkout cria pedido, tentativa e reservas numa transação, bloqueando SKUs em ordem estável. A mesma operação e conteúdo recuperam o resultado; reutilizar o identificador com outro conteúdo é rejeitado. O saldo disponível é `on_hand - held - allocated`.

Pagamento confirmado converte reserva em alocação. A expedição física baixa o saldo uma única vez e registra custo real, rastreio quando existir e email transacional. Pré-venda paga aguarda fornecimento: receber exemplares e preparar a remessa são ações explícitas. Confirmar pagamento não inventa estoque.

Tempo local vencido, retorno ao carrinho ou falha de rede não liberam reserva. A liberação exige estado terminal Stripe reconciliado. Uma criação sem sessão associada continua recuperável com a mesma chave, parâmetros e prazo persistidos; falhas recebem backoff. Pagamento tardio sem estoque suficiente fica pago e em espera para resolução. Reembolso libera alocações não expedidas, mas nunca repõe automaticamente exemplares já enviados; devolução física exige movimento próprio.

Inbox/outbox têm deduplicação, leases e limites de tentativas. Emails só são marcados enviados após confirmação do provedor; o payload privado é limpo ao concluir. Verificar filas e falhas na operação, sem alterar manualmente um pedido para “pago”.

Para o canal Amazon fora de Portugal, o destino precisa estar conferido por edição/país. O formulário exige nome/email; dados opcionais das crianças são somente quantidade/faixas etárias. Não recolher nomes ou nascimento de menores. Aceitar marketing é independente do acesso à Amazon ou da compra. A newsletter exige confirmação por email; somente assinantes confirmados do idioma escolhido entram na fila, com nova verificação antes do envio e cancelamento das mensagens pendentes ao retirar a assinatura.

## Migração, backup e publicação

1. Identificar endpoint, projeto, schemas e histórico de migrações. Fazer backup protegido dos objetos/dados da NerLev e ensaiar restauração em banco isolado. Preservar os segredos necessários à leitura dos acessos existentes fora do Git.
2. Ensaiar a cadeia de migrações e a nova [20261215120000_store_postal.sql](../supabase/migrations/20261215120000_store_postal.sql). Ela adiciona somente objetos `nerlev.store_*`; não modifica `public`, outro produto ou o schema do CMS. Build e deploy não a aplicam automaticamente.
3. Conferir RLS, privilégios explícitos, RPCs da Data API e acesso real do servidor. O papel do CMS não deve ganhar administração do schema operacional para permitir o checkout.
4. Publicar código compatível com os controles fechados. Configurar homologação separada e testar a integração real de teste antes de qualquer chave live. Não importar compradores fictícios para produção.
5. Conferir fisicamente a entrada provisória de 90 e, se necessário, registrar somente a diferença por novo movimento administrativo; não repetir a entrada com outro identificador. Medir peso/embalagem, confirmar custos e preencher políticas comerciais/privacidade/faturação. O remetente privado já foi cadastrado. Manter as versões de texto efetivamente publicadas coerentes com a configuração.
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

Também passaram **279 testes globais**, lint, typecheck e build de produção em ambiente isolado. A revisão visual no navegador interno identificou e corrigiu o overflow horizontal da versão inglesa. Isso não comprova pagamento real ou envio real de emails.

As provas atuais não avaliam a restauração nativa de toda a infraestrutura Supabase. A homologação completa de pagamento/comunicação permanece pendente. PGlite serializa conexões; essa limitação foi complementada por uma prova isolada em **PostgreSQL 17.12 nativo, com 15 verificações concluídas**. Dois workers ficaram bloqueados simultaneamente na disputa pelo estoque: somente um confirmou a transação e o outro recebeu `out_of_stock`, sem reservas ou movimentos órfãos. Os servidores locais criados para o ensaio foram encerrados. Evidência externa: `nerlev-store_2026-12-15/native-concurrency_2026-12-15_v02/native-concurrency-evidence.json`.

## DNS e estado do email

Foram publicados pela interface Cloudflare os três registros autorizados, com a tabela salva conferida: TXT `resend._domainkey` e CNAMEs `rsend` e `send`, estes em modo DNS only. Os três registros também responderam no DNS público. Depois da propagação, o Resend confirmou o domínio como verificado e pronto para envio.

Na Netlify, foram configurados apenas no contexto Production o remetente `pedidos@nerlev.com`, o email do Payload e a chave de envio já existente; os dois flags novos de checkout/cobrança ficaram explicitamente `false`. Um único email técnico foi enviado ao endereço administrativo confirmado pelo proprietário e apareceu como `delivered` no Resend. Não foi criado pedido, pagamento ou inscrição em newsletter para esse teste. Os controles de abertura permanecem fechados.

Evidências sanitizadas externas na pasta `nerlev-store_2026-12-15`: `email-dns-publication.json` preserva o momento inicial pendente; `email-production-settings.json` registra a configuração; `owner-email-test.json` registra a aceitação; `email-ready_20261215.json` registra a confirmação de entrega. A revisão final no navegador interno passou 64 combinações de página/idioma/largura, sem overflow ou selo Netlify; `browser-final-layout.json` guarda os resultados. Os testes visuais usaram provedores vazios e todos os flags de pagamento desligados.

Na homologação isolada, conferir:

1. Quatro controles legados fechados, dois flags novos fechados por padrão e ausência de persistência simulada em falhas.
2. Duas compras disputando a última unidade; replay da operação; preço/revisão alterados entre cotação e checkout; termos vencidos; edição sem venda doméstica.
3. Compra de um e vários títulos, volumes separados por peso/disponibilidade, limite de 2 kg, Portugal continental/ilhas e limiar de €40 aplicado a todas as remessas.
4. Falha antes/depois da criação Stripe, tentativa sem Session associada, webhook repetido/fora de ordem, expiração confirmada, pagamento tardio e reembolso parcial/total antes/depois da expedição.
5. Acesso privado, recuperação neutra, bloqueio a não administradores e origem inválida; ausência de endereço do remetente, custos internos e capacidades privadas nas projeções públicas/logs.
6. Confirmação/expedição de emails apenas para destinatários de teste autorizados; newsletter pendente versus confirmada, idioma, cancelamento e fila obsoleta; falhas do provedor sem falso sucesso.

**Produção continua bloqueada** até concluir a homologação, os dados físicos/comerciais pendentes e a confirmação de ativação. O documento não altera esses controles.

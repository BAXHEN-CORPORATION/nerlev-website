> Atualização de estado: Este documento preserva a preparação e a instrução de cobrança desligada de 15/12. A autorização posterior de abertura e o procedimento fiscal manual estão registados em [abertura de 17/12/2026](store-live-release-2026-12-17.md).

# Preparação de produção — Stripe NerLev

15/12/2026. O proprietário autorizou confirmar 90 exemplares, criar as credenciais restritas TEST/LIVE e o webhook, configurar os segredos LIVE exclusivamente na Netlify Production e preparar os textos legais. **Não autorizou abrir o checkout nem realizar cobranças reais.** As duas chaves e o webhook LIVE foram criados; a chave LIVE, a assinatura e a identificação da conta estão salvas em Production. As verificações após publicar constam no checklist operacional abaixo; o salvamento das variáveis não é prova de uma implantação verificada.

## Estoque confirmado

O proprietário confirmou os 90 exemplares B01-pt já cadastrados. A RPC administrativa marcou `inventoryConfirmed=true`, com revisão e histórico, sem nova entrada de estoque: `on_hand=90`, `held=0`, `allocated=0`, delta zero. A política de abertura permaneceu em rascunho e produção continuou sem pedidos.

Prova sanitizada externa: `nerlev-stock-confirmation_2026-12-15_v01/stock-confirmation-proof_v01.json`. Backups privados antes/depois foram preservados fora do Git.

## Conta Stripe conferida

A leitura pelo Workbench no navegador interno confirmou a conta LIVE Baxhen. O identificador da conta fica na configuração protegida, fora deste documento:

- País: Brasil.
- Pessoa jurídica: LEONARDO REBOUCAS BATISTA & CIA LTDA, correspondente à identificação do vendedor no site.
- Nome comercial no Stripe: BAXHEN CORPORATION.
- `charges_enabled=true` e `payouts_enabled=true`.
- Nenhuma exigência em `currently_due` ou `past_due`; `disabled_reason=null`.

Essa leitura não criou pagamento, sessão de Checkout, cliente ou repasse. A prontidão da conta Stripe não define o enquadramento fiscal das vendas com estoque e expedição em Portugal.

## Credencial TEST validada; credencial LIVE criada e salva

A interface exibe uma chave antiga com o valor oculto e uma opção para copiar seu identificador, sem recuperação do segredo. Não foi alterada nem substituída.

Foram criadas as credenciais restritas `NerLev website homologacao`, em TEST, e `NerLev website production`, em LIVE. A verificação adicional da criação foi concluída. A leitura posterior da configuração LIVE no Stripe confirmou os mesmos quatro escopos da TEST, sem alterações de permissão. A criação e o salvamento das credenciais não autorizam abrir cobrança:

| Recurso             | Permissão TEST e LIVE concedida |
| ------------------- | ------------------------------- |
| Checkout Sessions   | Escrita                         |
| Charges and Refunds | Leitura                         |
| Payment Disputes    | Leitura                         |
| Payment Intents     | Leitura                         |

Não foram concedidas às novas chaves permissões para criar repasses, transferências, contas Connect ou reembolsos pela API. A chave TEST foi ensaiada com chamadas reais no ambiente isolado, incluindo a criação de Checkout com produtos e preços inline, como registrado abaixo. Essa prova não é uma cobrança nem um ensaio financeiro LIVE.

A credencial de permissões limitadas usa o prefixo `rk_live_`. O suporte aos prefixos `sk_live_`, `rk_live_`, `sk_test_` e `rk_test_` foi corrigido num classificador compartilhado pelos gateways e controles de abertura da loja e do módulo legado. Uma chave LIVE continua exigindo o respectivo flag LIVE e nunca é classificada como TEST. Chaves públicas, de assinatura e prefixos desconhecidos são recusados. Essa correção não ativa nenhum fluxo.

A chave LIVE foi salva como segredo de servidor em `STRIPE_SECRET_KEY`, exclusivamente no contexto **Production** da Netlify. Os contextos de preview, branch e local não receberam a chave LIVE; ela também não foi armazenada em arquivo local. `STRIPE_ACCOUNT_ID` já foi salvo como configuração protegida exclusiva de Production, sem valor nos previews. A credencial TEST permanece no ambiente isolado, fora da Netlify de produção. Não publicar segredos ou identificadores e não criar chaves adicionais em retries.

## Homologação real da nova chave restrita TEST

O gateway e a reconciliação passaram **25 verificações** usando a nova `rk_test_`, com PostgreSQL/PostgREST locais isolados, código/SQL da loja e eventos assinados reais. O ensaio comprovou compra de um livro por **€15,16**, recusa do pedido de dois livros por **€25,49**, retry sem duplicação, reenvios de webhook, expiração confirmada pelo Stripe e reconciliação de reembolso. Também conferiu a cotação de quatro livros a €40 com portes gratuitos.

A chave restrita criou os produtos/preços inline do livro e do envio no Checkout e realizou as leituras necessárias. A expiração usou essa mesma chave. **A criação do reembolso TEST usou separadamente a antiga `sk_test_` auxiliar**, com proteção de conta e objeto do ensaio; não se atribui permissão de escrita de reembolso à nova chave. O gateway e a reconciliação continuaram usando apenas a credencial restrita.

Foram aplicados sete eventos únicos; nove recebimentos assinados retornaram HTTP 200, incluindo dois reenvios. Ao final, os dois pedidos de QA ficaram em estados terminais, e a fixture voltou a **20 físicos / 0 reservados / 0 alocados**. Foram enviados **zero emails** nesta rodada; duas notificações ficaram pendentes na outbox de QA. Isso não comprova entrega de comunicações.

A auditoria de produção posterior foi somente de leitura: preservou os **90 exemplares confirmados**, sem reservas ou alocações, política em rascunho, versões nulas, controles fechados, **zero pedidos, zero tentativas e zero notificações**. Não houve sessão, pagamento ou teste LIVE, nem pedido TEST na base de produção.

Provas sanitizadas externas, relativas à raiz dos artefatos:

- `nerlev-restricted-stripe_2026-12-15_v01/harness_v02/restricted-final-proof-2026-12-15T08-23-31-677Z.json`.
- `nerlev-restricted-stripe-local_2026-12-15_v01/production-final-readonly-2026-12-15T08-22-52-707Z.json`.

## Webhook LIVE criado; verificação após publicar

O inventário inicial de destinos LIVE estava vazio. Foi criado o destino próprio:

- Nome: `NerLev store production`.
- URL: `https://nerlev.com/api/store/stripe/webhook`.
- Origem: somente a própria conta, sem contas conectadas.
- Formato: snapshot, chamado «Instantâneo» na interface.
- API: `2026-11-18.endive`, correspondente ao SDK instalado; sem alterar globalmente a versão da conta.

Eventos específicos selecionados:

```text
checkout.session.completed
checkout.session.expired
payment_intent.succeeded
payment_intent.payment_failed
charge.refunded
refund.created
refund.updated
refund.failed
charge.dispute.created
charge.dispute.updated
charge.dispute.closed
```

O destino foi criado com os 11 eventos acima. O gateway distingue a loja pela metadata `product=nerlev_store`. O segredo de assinatura foi salvo como `STORE_STRIPE_WEBHOOK_SECRET`, **secreto e exclusivo de Netlify Production**, sem valor nos previews; permanece separado do webhook legado e do segredo temporário da Stripe CLI. A criação do destino e o salvamento das variáveis não comprovam recebimento ou processamento LIVE. Após publicar, verificar a configuração efetiva e a rotina de manutenção segundo o checklist abaixo, mantendo a cobrança desligada.

Referências oficiais: [chaves](https://docs.stripe.com/keys), [webhooks](https://docs.stripe.com/webhooks) e [passagem a produção](https://docs.stripe.com/get-started/checklist/go-live).

As quatro permissões correspondem às chamadas explícitas do gateway na [referência de permissões](https://docs.stripe.com/keys/permissions-reference). O ensaio real com a credencial restrita TEST agora comprova também os escopos da integração, incluindo a criação inline; não é necessário ampliar permissões nem criar uma sessão LIVE como substituto dessa prova.

## Controles que continuam fechados

| Controle                             | Estado exigido nesta preparação             |
| ------------------------------------ | ------------------------------------------- |
| `NERLEV_STORE_CHECKOUT_ENABLED`      | `false`                                     |
| `NERLEV_STORE_LIVE_PAYMENTS_ENABLED` | `false`                                     |
| `NERLEV_CHECKOUT_ENABLED`            | `false`                                     |
| `NERLEV_LIVE_PAYMENTS_ENABLED`       | `false`                                     |
| Política `publicationStatus`         | `draft`                                     |
| Política `checkoutEnabled`           | `false`                                     |
| Política `legalReady`                | `false`                                     |
| Versões finais da política           | Nulas até conclusão e publicação dos textos |
| Campanha antiga S01                  | Permanece fechada                           |

Confirmar o estoque ou instalar credenciais não supera esses controles. Nenhuma sessão LIVE deve ser criada para «testar» esta preparação. A homologação financeira já concluída usa o ambiente TEST isolado, registrado em [operação da loja](store-launch-2026-12-15.md).

### Checklist operacional após publicar

Os quatro flags de ambiente acima foram conferidos como `false` na Netlify. Publicar preservando esses bloqueios e a política em rascunho. **Os itens abaixo são verificações a executar; não são resultados já obtidos nesta preparação:**

- Após publicar, verificar a presença dos segredos no contexto Production e a ausência da chave LIVE nos demais contextos, sem revelar valores.
- Após publicar, verificar a rejeição de assinatura inválida no webhook, a execução da manutenção e a rotina programada de cinco minutos. Registar o resultado efetivamente observado, sem simular uma cobrança LIVE.
- Após publicar, verificar a compra pública indisponível, os flags de checkout/LIVE fechados e a política em rascunho, com `legalReady=false` e versões finais nulas.
- Após publicar, conferir somente por leitura que o estoque e a ausência de novos pedidos/tentativas de produção foram preservados; não criar pedido TEST na base de produção.

A abertura comercial continua uma decisão distinta, depois das pendências em [termos e privacidade](legal-readiness_2026-12-15.md). Não realizar cobrança LIVE para verificar esta preparação. A entrega dos emails transacionais da loja permanece uma evidência separada do teste técnico de email anterior.

## Verificação desta preparação

Na rodada de código anterior, passaram typecheck, lint, os **329 testes unitários**, a conferência das traduções e o build de produção com prestadores vazios e todos os flags de pagamento desligados. Os testes novos daquela rodada distinguem os quatro prefixos, preservam os bloqueios de checkout/LIVE e rejeitam eventos assinados do ambiente errado, sem rede Stripe. Não são uma nova execução nesta atualização documental; as 25 verificações reais da chave restrita constituem a prova adicional descrita acima.

No navegador interno, as páginas de termos e privacidade foram conferidas nas quatro línguas em larguras reais de 1280 e 375 px: 16 combinações, sem overflow horizontal e com aviso de revisão em todas. A compra pública em `nerlev.com/pt/comprar/B01-pt` permaneceu desativada depois da confirmação do estoque. Esses checks visuais não comprovam processamento LIVE. O estado documentado é: TEST restrita criada e homologada; LIVE restrita criada e salva apenas em Netlify Production; webhook LIVE criado; assinatura e identificação da conta também salvas apenas em Production; cobrança OFF. A verificação da implantação deve seguir o checklist após publicar, sem presumir resultados.

# Preparação de produção — Stripe NerLev

15/12/2026. A autorização desta etapa cobre confirmar 90 exemplares, preparar Stripe de produção e redigir os termos e a privacidade. **Não autoriza abrir o checkout nem realizar cobranças reais.**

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

## Credencial preparada, ainda não criada

A interface exibe uma chave antiga com o valor oculto e uma opção para copiar seu identificador, sem recuperação do segredo. Não foi alterada nem substituída.

Foram preenchidas as revisões de duas credenciais exclusivas para a integração própria do servidor: `NerLev website production` no ambiente LIVE e `NerLev website homologacao` em TEST, com as mesmas permissões limitadas:

| Recurso | Permissão proposta |
| --- | --- |
| Checkout Sessions | Escrita |
| Charges and Refunds | Leitura |
| Payment Disputes | Leitura |
| Payment Intents | Leitura |

Não foram solicitadas permissões para criar repasses, transferências, contas Connect ou reembolsos pela API. A criação das credenciais ainda não foi enviada. A chave TEST equivalente permite conferir os escopos antes de instalar a LIVE. A regra de segurança do navegador exige confirmação no momento de criar novo acesso persistente; a autorização para preparar a configuração não substitui essa confirmação.

A credencial de permissões limitadas usa o prefixo `rk_live_`. O suporte aos prefixos `sk_live_`, `rk_live_`, `sk_test_` e `rk_test_` foi corrigido num classificador compartilhado pelos gateways e controles de abertura da loja e do módulo legado. Uma chave LIVE continua exigindo o respectivo flag LIVE e nunca é classificada como TEST. Chaves públicas, de assinatura e prefixos desconhecidos são recusados. Essa correção não ativa nenhum fluxo.

Depois dessa confirmação, guardar a credencial LIVE exclusivamente no contexto **Production** da Netlify, como segredo de servidor em `STRIPE_SECRET_KEY`, e conferir `STRIPE_ACCOUNT_ID`. A credencial TEST permanece no ambiente isolado, fora da Netlify de produção. Não publicar os segredos e não criar chaves adicionais em retries.

## Webhook preparado, ainda não criado

O inventário inicial de destinos LIVE estava vazio. Foi preenchido um destino próprio:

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

O envio do formulário de criação ainda não foi feito. O destino encaminhará eventos desses tipos da conta para o servidor NerLev. O gateway distingue a loja pela metadata `product=nerlev_store`. O segredo de assinatura deve ser salvo na Netlify como `STORE_STRIPE_WEBHOOK_SECRET`, separado do webhook legado e do segredo temporário usado pela Stripe CLI na homologação.

Referências oficiais: [chaves](https://docs.stripe.com/keys), [webhooks](https://docs.stripe.com/webhooks) e [passagem a produção](https://docs.stripe.com/get-started/checklist/go-live).

As quatro permissões correspondem às chamadas explícitas do gateway na [referência de permissões](https://docs.stripe.com/keys/permissions-reference). A criação de Checkout com produtos/preços inline deve ainda ser ensaiada com uma credencial limitada TEST de escopos equivalentes antes da abertura. O ensaio anterior com a chave TEST existente comprovou o fluxo financeiro, mas não o escopo dessa nova credencial. Não ampliar permissões nem criar uma sessão LIVE como substituto dessa prova.

## Controles que continuam fechados

| Controle | Estado exigido nesta preparação |
| --- | --- |
| `NERLEV_STORE_CHECKOUT_ENABLED` | `false` |
| `NERLEV_STORE_LIVE_PAYMENTS_ENABLED` | `false` |
| Política `publicationStatus` | `draft` |
| Política `checkoutEnabled` | `false` |
| Política `legalReady` | `false` |
| Versões finais da política | Nulas até conclusão e publicação dos textos |
| Campanha antiga S01 | Permanece fechada |

Confirmar o estoque ou instalar credenciais não supera esses controles. Nenhuma sessão LIVE deve ser criada para «testar» esta preparação. A homologação financeira já concluída usa o ambiente TEST isolado, registrado em [operação da loja](store-launch-2026-12-15.md).

Após salvar as credenciais, publicar uma implantação com os mesmos bloqueios e verificar configuração, rejeição de assinatura inválida, rotina de manutenção e compra pública indisponível. A abertura comercial continua uma etapa distinta, depois das pendências em [termos e privacidade](legal-readiness_2026-12-15.md).

## Verificação desta preparação

Passaram typecheck, lint, os **329 testes unitários**, a conferência das traduções e o build de produção com prestadores vazios e todos os flags de pagamento desligados. Os testes novos distinguem os quatro prefixos, preservam os bloqueios de checkout/LIVE e rejeitam eventos assinados do ambiente errado, sem rede Stripe.

No navegador interno, as páginas de termos e privacidade foram conferidas nas quatro línguas em larguras reais de 1280 e 375 px: 16 combinações, sem overflow horizontal e com aviso de revisão em todas. A compra pública em `nerlev.com/pt/comprar/B01-pt` permaneceu desativada depois da confirmação do estoque. Esses checks não são prova de credenciais instaladas: os três formulários continuam na etapa anterior à criação.

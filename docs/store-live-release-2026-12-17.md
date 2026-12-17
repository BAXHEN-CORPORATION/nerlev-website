# Abertura da loja postal — 17/12/2026

O proprietário autorizou expressamente a abertura dos pagamentos reais pelo Stripe da Baxhen brasileira, com tratamento manual dos documentos fiscais aplicáveis fora do site. Esta decisão substitui a instrução anterior de manter a cobrança desligada. A autorização é comercial; não constitui parecer fiscal nem confirmação das questões ainda em análise pela contabilidade.

## Escopo da publicação

- Apenas `B01-pt`, **Quando tenho medo — Uma história de Davi**, edição física portuguesa, €10 por exemplar. Estoque confirmado: 90 unidades antes da abertura, sem reservas ou alocações.
- Entrega em Portugal continental, Madeira e Açores. Expedição em até cinco dias úteis após pagamento confirmado; não é promessa de entrega nesse prazo ou antes do Natal.
- Portes calculados por remessa, com as estimativas já autorizadas de peso e embalagem. A partir de €40 de subtotal de livros, todas as remessas da encomenda têm portes gratuitos.
- Ativar somente `NERLEV_STORE_CHECKOUT_ENABLED` e `NERLEV_STORE_LIVE_PAYMENTS_ENABLED`, no contexto Production da Netlify. As opções da antiga pré-venda de Natal continuam desligadas. Nenhuma chave ou permissão nova é necessária.
- Publicar a política da loja com `checkoutEnabled` e `legalReady` verdadeiros e versões `nerlev-store-terms-2026-12-17-v1` / `nerlev-store-privacy-2026-12-17-v1`. O campo histórico `legalReady`, apresentado no painel como “Condições comerciais conferidas”, regista a liberação comercial pelo proprietário; não certifica validação jurídica ou fiscal profissional.
- Registos promocionais e sugestões permanecem com a configuração anterior. Não se alteram outros livros, o estoque de outras edições ou destinos Amazon.

## Documentação e procedimento manual

Os termos e a privacidade publicados em quatro idiomas passam a explicar o processamento dos pagamentos pelo Stripe e o tratamento manual, pelo vendedor, dos documentos fiscais aplicáveis. Não é ativado o produto adicional Stripe Invoicing, um emissor fiscal, cálculo automático de IVA, uma isenção ou uma taxa fiscal presumida. O comprovativo de pagamento não é apresentado como documento fiscal.

Cada cotação e pedido continuam a conservar os três documentos apresentados ao comprador (termos, privacidade e modelo de livre resolução), com versão, idioma e hash. O email de confirmação anexa as cópias aceites; a alteração da página não reescreve pedidos existentes.

O operador deve acompanhar os pedidos pagos no painel de gestão, guardar as referências do pedido e do pagamento para o tratamento fiscal manual, preparar os livros e a embalagem, expedir e registar a remessa no painel. O envio de documentos fiscais e a sua conciliação com a contabilidade são tarefas externas ao site. Contacto público: baxhentech@gmail.com. A ativação não resolve as perguntas sobre enquadramento fiscal, faturação de operações em Portugal, conservação fiscal, acordos de tratamento, representante ou mecanismos de reclamação já identificadas na revisão anterior.

## Verificação e recuperação

A base de produção foi lida com TLS validado antes da abertura: 90 exemplares, zero pedidos, tentativas Stripe, eventos de pagamento ou emails pendentes. A alteração da política será feita pela função administrativa existente, com revisão concorrente e registo do administrador, conservando endereço, tarifas, estoque e demais campos.

Para suspender novas compras, desmarcar “Permitir cobrança” na política da loja; as verificações de publicação e ambiente permanecem independentes. Não desligar a receção de webhooks, o acompanhamento dos pedidos ou a manutenção das operações já iniciadas. Não reduzir estoque por fora dos movimentos administrativos. As credenciais LIVE continuam restritas à Netlify Production.

A verificação desta abertura não inclui efetuar uma compra ou cobrança real pelo agente. Os testes financeiros em modo TESTE e os testes dos emails foram concluídos no ambiente isolado em 15/12, conforme [preparação Stripe](stripe-production-preparation-2026-12-15.md) e [revisão dos documentos e emails](legal-review-2026-12-15-v02.md). O resultado desta publicação é registado abaixo depois da validação.

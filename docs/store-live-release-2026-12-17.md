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

A verificação desta abertura não inclui efetuar uma compra ou cobrança real pelo agente. Os testes financeiros em modo TESTE e os testes dos emails foram concluídos no ambiente isolado em 15/12, conforme [preparação Stripe](stripe-production-preparation-2026-12-15.md) e [revisão dos documentos e emails](legal-review-2026-12-15-v02.md).

## Resultado verificado

- Código da abertura publicado em `main`, commit `0c44824`, implantação Netlify `6b23913a9643da07967178f3`, estado Published, conferido no navegador interno.
- As duas opções de ambiente foram salvas exclusivamente em Production, preservando vazios os contextos de prévia e desenvolvimento. A política foi publicada pela RPC administrativa existente e passou da revisão 4 para a 5, com as duas versões de documentos acima. Endereço, tarifas, campos não relacionados à abertura e dados dos quatro produtos foram preservados.
- A conta Stripe existente foi consultada em modo LIVE: país BR, `charges_enabled=true`, `payouts_enabled=true`, sem requisitos vencidos ou motivo de bloqueio. O destino existente da loja está habilitado, com os 11 eventos esperados e API `2026-11-18.endive`. Nenhuma chave foi criada, revelada, copiada ou alterada nesta abertura.
- Navegador interno em produção: comprar `B01-pt`, adicionar ao carrinho, cotar um exemplar (€10 + €5,16 = €15,16), consultar os três documentos da cotação e cotar quatro exemplares (€40 + €0 = €40). O consentimento contratual permanece desmarcado e obrigatório; não se apresentou marketing quando esse fluxo está fechado. O carrinho usado na conferência foi esvaziado.
- Termos e privacidade conferidos nas quatro línguas: oito páginas com versões corretas, tratamento fiscal manual e sem as antigas frases que afirmavam bloqueio por faturação.
- Nova leitura da base após a conferência: 90 unidades em estoque, zero reservadas ou alocadas, zero pedidos, tentativas Stripe, eventos de pagamento ou notificações. Foram criadas apenas cotações sem dados pessoais; nenhuma sessão de checkout LIVE nem cobrança foi criada pelo agente.
- Manutenção autenticada da implantação publicada: HTTP 200, sem falhas de eventos, conciliação ou emails. O webhook permanece a aguardar eventos reais; esta chamada vazia não comprova uma compra LIVE completa.
- Verificações locais: 395 testes em 29 ficheiros, tipos, ESLint, traduções, build de produção (99 páginas), verificação de segredos e `git diff --check` concluídos sem falhas.

Provas sanitizadas preservadas fora do Git em `nerlev-live-release_2026-12-17_v01` no diretório de artefactos desta sessão. A tarifa postal configurada é válida até **31/12/2026**; é necessário rever a tabela para vender em 2027. O bloqueio por tarifa expirada permanece ativo.

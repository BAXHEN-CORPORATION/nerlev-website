# Validação do protótipo NerLev v02

23 de novembro de 2026 · navegador interno · resultado: validação parcial, com duas correções pendentes.

**A v02 atende à direção visual e resolveu os principais problemas da v01. Ainda não considero encerrada a validação funcional do design:** o pedido muda de identidade ao consultar o código no painel da igreja, e a campanha internacional conserva instruções de levantamento em Portugal.

Este é um parecer técnico sobre o protótipo. A aprovação do design e da capa continua sendo do usuário. Não houve implementação no site, alteração de banco, cobrança, envio real de email ou publicação.

## Versão e escopo

Foi inspecionada a pasta `docs/design/natal-davi_prototipo_2026-11-23_v02`, aberta pela configuração **prototipo-natal-v02**, porta **4518**, em `.claude/launch.json`. A configuração antiga continua apontando para a v01 na porta 4517. A barra interna ainda diz “Protótipo v01”; esse rótulo deve ser atualizado para evitar confusão de versões.

A conferência foi independente dos testes descritos no README. Incluiu navegação real nos percursos principais, dados de demonstração personalizados e comparação com o código. Foram usados tamanhos de 1440, 390 e 360 px; não foi repetida toda a matriz de cerca de 70 estados/31 testes mencionada pelo autor do protótipo.

## O que passou

| Critério | Resultado observado |
| --- | --- |
| País independente de idioma | Portugal foi preservado ao mudar a interface para inglês, sem menção Amazon na pré-venda. |
| Portugal sem Amazon | Home, oferta local do S01, pré-venda e fim da amostra conferidos sem acesso Amazon. |
| Brasil sem pré-venda NerLev | Link direto para P05 bloqueia a compra local e mostra o percurso internacional. |
| País sem destino confirmado | Suíça mostra ajuda/aviso, sem inventar botão de compra ou entrega local. |
| País ainda não escolhido | P05 pede o país antes de apresentar o formulário pago. |
| Sem pontos ativos | P05 oferece interesse gratuito e amostra, sem continuar para pagamento. |
| Igreja obrigatória | O formulário vazio apontou igreja, nome, email e condições como campos a corrigir. Um ponto suspenso não avançou ao pagamento e pediu outra igreja. |
| Ausência de correio | P05 e a transição de pagamento usam levantamento na igreja; não pedem morada de envio nem cotam portes. |
| Origem e levantamento distintos | Campanha A foi conservada enquanto a preferência/ponto passou para B. A revisão do pedido identificou B. |
| Interesse convertido em compra | Nome, email, três exemplares e ponto B passaram de P04/P06 para P05; o consentimento de novidades continuou desmarcado. Isto não comprova deduplicação financeira no banco. |
| Revisão e pagamento simulado | A revisão, o prestador simulado e o acompanhamento pago conservaram quantidade, total de referência e igreja B. |
| Pagamento separado de disponibilidade | O acompanhamento pago ainda aguardava produção e não mostrava código de levantamento. O código apareceu no estado de demonstração “pronto”. |
| Bloqueios na tela da igreja | Pagamento pendente, produção em curso, outro ponto, já entregue, cancelado/reembolsado e código inválido não ofereceram ação de entrega. |
| Entrega única do pedido padrão | A entrega do registro padrão Maria/2/A exigiu conferência e, na segunda consulta, foi bloqueada como já entregue. Não equivale ao teste do pedido personalizado descrito abaixo. |
| Miniaturas | Em 360 px, três seletores alinhados, com rótulos corretos, sem mensagens de erro e sem botões aninhados. |
| Leitura móvel | Em 390 px, a amostra abriu por página, com dupla, texto e ampliação disponíveis. |
| Passos móveis | Em 360 px, “Passo 1 de 3 · Escolha e igreja”, sem a quebra problemática da versão anterior. |
| Fim da amostra | Portugal apresentou compra local sem Amazon; Brasil apresentou Amazon sem compra local. |

Não foram registrados erros de JavaScript no console durante os percursos conferidos. Nas medições móveis de P02, P05 e fim da amostra, a largura do documento não excedeu a largura da janela. Isso não é uma certificação de acessibilidade ou de todas as páginas.

## Correção 1 — O código consulta outro pedido no painel da igreja

**Prioridade alta para encerrar o percurso de levantamento do protótipo.** É uma inconsistência entre dados de demonstração; não foi observada uma entrega real ou acesso a dados de clientes.

Reprodução:

1. Abrir a campanha `igreja-exemplo`, escolher Portugal e registar interesse como **Joana Demonstração**, três exemplares, igreja preferida **B**.
2. Converter o interesse em compra, confirmar as condições e percorrer o prestador simulado e a confirmação do pagamento.
3. P19 preserva **Joana / 3 exemplares / igreja B**. Na variante “pronto”, apresenta o código **DEMO-7K4Q-2MX**.
4. Procurar esse código em P20, que está na sessão de demonstração da igreja **A**.
5. A tela consulta **Maria Exemplo / 2 exemplares / igreja A**, com a mesma referência **P-DEMO-0001**, e oferece a entrega nesse ponto.

O esperado seria a sessão A bloquear o pedido que pertence à B. Uma sessão de demonstração autorizada para B deveria encontrar Joana e os três exemplares. Sem essa ligação coerente, o protótipo não demonstra o controle solicitado de ponta a ponta.

Causa no protótipo: `js/pages-c.js:112–115` imprime um código fixo em P19; a tabela `ORDERS` em `js/pages-c.js:149` possui outro registro fixo para esse código; a sessão operacional fica fixada em A em `js/pages-c.js:159`. O acompanhamento lê `S.lastOrder`, enquanto o painel consulta outra coleção.

**Ajuste pedido:** usar um registro de demonstração compartilhado entre confirmação, acompanhamento, código e entrega. Simular perfis autorizados de A e B pela camada de revisão, sem criar um seletor público que conceda acesso a qualquer igreja. A baixa deve atualizar o mesmo pedido e impedir a segunda entrega. Isso pode ser feito inteiramente com dados simulados, sem banco ou integrações reais.

Evidências:

- [P19: Joana, três exemplares, igreja B e código](evidencias/p19-joana-tres-exemplares-igreja-b.jpg).
- [P20: o mesmo código consulta Maria, dois exemplares, igreja A](evidencias/p20-mesmo-codigo-maria-dois-igreja-a.jpg).

## Correção 2 — Campanha mostra levantamento no percurso Brasil

**Prioridade média.** O bloqueio do checkout internacional funciona; o problema é a mensagem contraditória na página da campanha.

Na rota `#pt-p18--c-igreja-exemplo--pais-BR`, o bloco comercial mostra corretamente Brasil, Amazon e a informação de que a pré-venda/levantamento NerLev só funcionam em Portugal. Logo abaixo, a mesma tela apresenta **“Levantamento nesta igreja”**, **“Ponto participante”** e a instrução **“A igreja vem sugerida na compra [...] Pode escolher outra igreja participante”**.

O bloco `pointBlock` é construído conforme a igreja e inserido em P18 sem condicionar a exibição ao mercado (`js/pages-c.js:57–60,72–74`).

**Ajuste pedido:** manter a identidade da igreja como origem da divulgação, mas apresentar o bloco de levantamento e as instruções de escolha do ponto somente no mercado Portugal. Na variante internacional, manter Amazon quando houver destino conferido, amostra, novidades no país e ajuda. Sem país escolhido, pedir a escolha antes da oferta de levantamento.

[Captura da campanha com Brasil e instruções de levantamento](evidencias/p18-brasil-com-levantamento-portugal.jpg).

## Pendências previstas para a implementação

Igrejas, responsáveis, endereço e calendário reais; transporte dos lotes até cada ponto; preço e condições finais; prestador de pagamento; vendedor e atendimento; regras de mudança de ponto, não levantamento e terceiro a levantar; destinos Amazon por país/edição; autenticação e acesso privado.

Esses dados continuam corretamente tratados como pendências do protótipo. Os links Amazon são identificados pelo autor como “conferidos — demonstração”: **não foram verificados comercialmente nesta validação**. A ausência de autenticação real, banco e processador também é esperada nesta etapa; não se declara segurança de produção validada.

Não foi comprovada deduplicação de reservas, contagem do financiamento ou baixa concorrente em banco. Não foram executados todos os estados de falha de rede e permissão. Os bloqueios e a entrega única descritos acima são os comportamentos observados na simulação.

## Para concluir esta rodada

Corrigir os dois pontos, atualizar o rótulo de versão e repetir os casos **campanha A → compra/levantamento B → código → bloqueio em A → entrega em B → segunda tentativa bloqueada** e **campanha portuguesa + país Brasil**. O restante da direção visual pode ser preservado.

[Pedido curto para devolver ao Claude Design](01-ajustes-claude-design.md).

![Miniaturas corrigidas na v02 em 360 px](evidencias/p02-miniaturas-corrigidas-360.jpg)

# Ajustes finais do protótipo NerLev v02

A validação independente confirmou os ajustes principais: país separado do idioma, pré-venda apenas em Portugal, levantamento na igreja sem correio, origem da campanha separada do ponto escolhido, conversão de interesse em compra, miniaturas corrigidas, leitor móvel por página e passos compactos. Preserve essa direção visual.

Antes de encerrar o design, faça as duas correções abaixo numa nova versão identificada, preservando a v02. Continua sendo protótipo: sem banco, cobrança, envio de mensagens ou publicação. A implementação do site vem depois da validação do usuário.

## 1. Usar o mesmo pedido no acompanhamento e na entrega

Hoje é possível criar **Joana Demonstração / 3 exemplares / igreja B**, com origem na campanha A. P19 mostra esses dados e fornece **DEMO-7K4Q-2MX**. Em P20, esse código encontra o registro fixo **Maria Exemplo / 2 exemplares / igreja A**, referência **P-DEMO-0001**, e permite entregar em A.

O código de P19 e o registro de P20 precisam representar o mesmo pedido de demonstração. Não é necessário conectar um backend: use uma fonte de dados simulados compartilhada e atualize o estado do mesmo pedido ao confirmar a entrega. Códigos e referências de pedidos distintos não devem colidir.

Permita simular, na camada de revisão, um responsável autorizado da igreja A e outro da B. Isso não deve virar um seletor público que permita acessar qualquer ponto.

Validar o percurso completo:

1. Campanha A → interesse de três exemplares → conversão em compra → levantamento B.
2. Nome, quantidade, igreja e referência permanecem iguais na revisão, no pagamento simulado e no acompanhamento.
3. Pago mas não pronto não libera código.
4. Pronto libera o código daquele pedido.
5. Sessão A consulta o código e recebe “outro ponto”, sem dados do pedido e sem ação de entrega.
6. Sessão B encontra o comprador e os três exemplares corretos.
7. Confirmar entrega atualiza P20 e o acompanhamento do mesmo pedido para “Entregue”.
8. Nova consulta não permite outra entrega.

Preservar os bloqueios já existentes: pendente, produção em curso, cancelado/reembolsado, já entregue e referência inválida.

Referências: `js/pages-c.js:112–115` (código fixo), `:149` (registro fixo em ORDERS) e `:159` (ponto da sessão fixado em A).

## 2. Retirar instruções de levantamento da campanha internacional

Em `#pt-p18--c-igreja-exemplo--pais-BR`, a oferta Amazon está correta, mas ainda aparece o bloco “Levantamento nesta igreja” com a orientação de que a igreja virá sugerida na compra e poderá ser trocada. Isso contradiz o percurso internacional.

Exiba o bloco de levantamento e as instruções de escolha de igreja somente quando o país de compra for Portugal. Para Brasil e outros países, mantenha a igreja como origem da divulgação e preserve amostra, opção Amazon quando houver destino conferido, novidades no país e ajuda. Sem país escolhido, pedir a escolha antes da oferta de levantamento.

Referência: `js/pages-c.js:57–60,72–74` (`pointBlock` inserido sem condição de mercado).

## Conferência da nova entrega

Atualize a identificação da barra de revisão: na pasta v02 ela ainda mostra “Protótipo v01”. Apresente as duas correções em 1440 e 390/360 px. Não altere as artes do livro nem considere a capa aprovada por causa desta revisão. A conferência real dos destinos Amazon continua pendente antes de ativar o site.

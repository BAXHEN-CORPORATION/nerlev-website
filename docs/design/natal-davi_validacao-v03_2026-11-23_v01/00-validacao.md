# Revisão do protótipo NerLev v03

23 de novembro de 2026 · navegador interno · resultado: **os dois achados da v02 foram corrigidos; nenhum novo bloqueio foi encontrado no escopo conferido**.

A v03 está tecnicamente apta para o aceite final do design pelo usuário. Este parecer não registra essa aprovação, não aprova a capa e não inicia a implementação do site.

## Versão e método

Pasta conferida: `docs/design/natal-davi_prototipo_2026-11-23_v03`, configuração `prototipo-natal-v03` em `.claude/launch.json`, porta 4519. A barra identifica corretamente “Protótipo v03”. As versões anteriores foram preservadas.

A revisão concentrou-se nos dois achados anteriores e nas regressões diretamente afetadas pela nova fonte de pedidos. O percurso foi repetido no navegador, com dados personalizados de demonstração, e comparado com o código. Foram conferidas apresentações em 390, 360 e 1440 px. Não foi repetida toda a matriz de telas/estados descrita no README do autor.

## 1. Pedido, código e entrega — corrigido

O caso que falhou na v02 foi repetido:

| Etapa | Resultado observado |
| --- | --- |
| Entrada | Campanha da igreja A, país Portugal. |
| Interesse gratuito | Joana Demonstração, três exemplares, preferência de levantamento na igreja B. |
| Conversão em compra | Quantidade e ponto B preservados; origem da campanha A mantida separadamente. |
| Prestador simulado | Joana, três exemplares, igreja B e referência própria `P-DEMO-0201`; total de referência €30. |
| Pago, aguardando produção | P19 mostrou os mesmos dados, sem código de levantamento. |
| Disponível no ponto, simulado pela camada de revisão | P19 exibiu o código próprio `DEMO-6V34-01`, conservando Joana, três exemplares, igreja B e a referência. |
| Consulta pelo responsável A | “Este código pertence a outro ponto de levantamento”, sem nome/quantidade do pedido e sem ação de entrega. |
| Consulta pelo responsável B | Mesmo código, Joana, três exemplares e referência `P-DEMO-0201`. |
| Falha de rede na confirmação | Nenhuma entrega registrada. Ao voltar a P19, o mesmo pedido continuava pronto para levantar. |
| Nova tentativa com rede normal | Entrega de três exemplares registrada pelo responsável B. |
| Acompanhamento após a entrega | P19 passou a “Pedido entregue”, conservou os dados e deixou de mostrar o código de levantamento. |
| Segunda consulta | P20 informou que o pedido já foi entregue e não permitiu nova baixa. |

Os códigos e referências acima são exclusivamente os da sessão de demonstração. Não são credenciais ou pedidos reais.

A nova `js/orders.js` centraliza os pedidos simulados; confirmação, acompanhamento e entrega passaram a consultar o mesmo registro. A troca do perfil A/B ocorre somente na camada de revisão, sem seletor público para conceder acesso a outros pontos.

Também foram repetidos os bloqueios com os novos registros fixos: pagamento pendente, produção em curso, cancelado/reembolsado e código inexistente. Nenhum ofereceu entrega. Os casos de outro ponto e já entregue foram conferidos no próprio pedido personalizado.

## 2. Campanha internacional — corrigido

Com **Brasil** selecionado em P18, a igreja aparece como origem da divulgação, com amostra, opção Amazon e novidades no país. O bloco “Levantamento nesta igreja”, a sugestão de ponto na compra e a ação de pré-venda local deixaram de aparecer.

Conferências adicionais:

- Em 360 px, Brasil manteve o percurso internacional, sem instruções de levantamento ou compra local.
- Sem país escolhido, a oferta pediu a escolha do país e não apresentou o bloco de levantamento.
- Com interface em inglês e país Portugal, apareceram as informações de levantamento e nenhuma menção Amazon na página pública da campanha.
- Nas medições da campanha em 360 e 1440 px, o documento não excedeu a largura da janela.

## Direção visual e limites

A identidade e a organização visual podem ser mantidas. Os arquivos de CSS e os assets herdados da v02 foram comparados para registrar a continuidade da base visual. Não foram encontrados erros de JavaScript no console durante os percursos desta revisão.

Este resultado vale para o **protótipo simulado**. Autenticação real por igreja, acesso privado do comprador, confirmação de pagamento, baixa concorrente, persistência, contagem financeira e isolamento do banco serão implementados e testados na etapa técnica. A conferência comercial dos destinos Amazon continua pendente; esta revisão não afirma disponibilidade/entrega real em cada país.

Pontos participantes e responsáveis reais, endereços, calendário de levantamento, transporte dos lotes, preço final, vendedor/atendimento e condições comerciais ainda precisam ser fechados para a abertura da pré-venda. Esses itens já estão identificados nas notas do protótipo e não foram inventados para encerrar a revisão do design.

**Próximo passo:** aceite final do design pelo usuário e, em seguida, implementação conforme o escopo acordado. Não há nova rodada obrigatória de correções de design decorrente deste parecer.

## Evidências da revisão

- [Campanha Brasil sem instruções de levantamento, em 390 px](evidencias/p18-brasil-sem-instrucoes-levantamento-390.jpg).
- [Campanha Brasil em 360 px](evidencias/p18-brasil-sem-levantamento-360.jpg).
- [Pedido pronto com código próprio](evidencias/p19-joana-pronto-390.jpg).
- [Consulta bloqueada na sessão A](evidencias/p20-sessao-a-bloqueada-390.jpg).
- [Pedido correto na sessão B](evidencias/p20-sessao-b-joana-tres-exemplares-390.jpg).
- [Entrega dos três exemplares](evidencias/p20-entrega-joana-tres-exemplares-390.jpg).
- [O mesmo pedido entregue no acompanhamento](evidencias/p19-mesmo-pedido-entregue-390.jpg).
- [Segunda entrega bloqueada](evidencias/p20-segunda-entrega-bloqueada-390.jpg).

As observações de navegação e o manifesto desta pasta registram o escopo e os hashes das fontes/evidências. Não incluem credenciais ou dados de clientes.

![Pedido correto na igreja B, já entregue e sem possibilidade de segunda entrega](evidencias/p20-pedido-correto-entregue-1440.jpg)

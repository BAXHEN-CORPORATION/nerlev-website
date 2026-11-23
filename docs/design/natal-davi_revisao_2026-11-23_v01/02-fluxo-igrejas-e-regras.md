# Revisão por página e fluxo de levantamento

23 de novembro de 2026 · complemento de design ao planejamento de 18/11.

As regras de país e de ausência de correio foram confirmadas pelo usuário. A solução de telas abaixo é uma proposta para validar no design. Não representa integração implementada ou parceria com igrejas já estabelecida.

## Regra de apresentação da oferta

| Contexto escolhido | Oferta de compra | Interesse gratuito | Logística |
| --- | --- | --- | --- |
| País ainda não escolhido | Escolher país antes da oferta comercial | Pode escolher o país no formulário | Amostra e história livres; sem prometer envio |
| Portugal, com ponto ativo | Pré-venda NerLev, se aberta e com condições finais | Registar interesse; ponto pode ser uma preferência | Levantamento na igreja confirmada |
| Portugal, sem ponto ativo | Não permitir continuar para pagamento | Registar interesse e pedir aviso de novos pontos | Sem correio nesta fase |
| Outros países, destino Amazon conferido | Comprar na Amazon, na edição identificada | Receber novidades no país, opcional | A loja externa apresenta disponibilidade e entrega |
| Outros países, sem destino conferido | Ajuda/consultar disponibilidade, sem compra local | Receber novidades no país, opcional | Sem promessa de entrega pela NerLev |

O país é uma escolha de compra/levantamento, não a nacionalidade da pessoa. Não pedir filiação religiosa, documentos da igreja ou localização do dispositivo. O idioma não determina o mercado. Qualquer sugestão automática futura deve poder ser corrigida.

## Matriz P01–P17

| Tela | Revisão proposta | Critério de validação |
| --- | --- | --- |
| P01 Início | Acrescentar escolha de país junto da oferta; em Portugal, síntese de levantamento; fora, compra Amazon do S01. Manter história e amostra. | Nenhuma menção Amazon com Portugal selecionado; nenhum CTA local pago fora de Portugal. |
| P02 S01 | Oferta regional; bloco “Como levantar o seu livro”; igreja, localidade e condições; substituir “Envio” por preparação do lote e levantamento. Corrigir miniaturas. | País e modalidade compreensíveis antes da decisão; impressão e retirada com estados distintos. |
| P03 Amostra | Manter três duplas reais sem cadastro; propor página inicialmente no móvel. No fim, ações conforme país e contexto da campanha. | Sair do leitor não perde campanha/ponto preferido; nenhum redirecionamento obrigatório durante a leitura. |
| P04 Interesse gratuito | País e quantidade; em Portugal, ponto opcional ou “Ainda não sei”; fora, aviso de novidades e opção Amazon. | Confirma interesse, não compra. Sem link de pré-venda portuguesa com Brasil selecionado. |
| P05 Pré-venda | Portugal explícito; escolher igreja ativa antes de pagar; nome do adulto, email, edição, quantidade, revisão do local e total. | Sem ponto confirmado não avança. Não pede morada de entrega nem cotação de portes. |
| P05b Prestador | Transição hospedada simulada com os mesmos livro, quantidade, ponto e total. | Não altera ponto nem cria nova encomenda; não apresenta formulário de cartão próprio. |
| P06 Confirmação gratuita | Referência de interesse, quantidade, país e preferência de igreja se houver. | Não exibe autorização de retirada. CTA de compra só aparece se a oferta for elegível. |
| P07 Resultado do pagamento | Manter estados existentes; no confirmado, mostrar ponto escolhido e acesso a P19. | Pendência não autoriza entrega; pagamento confirmado ainda pode estar em produção. |
| P08 Catálogo | Aplicar país a selos e CTAs de todos os cartões. | Nenhum B01 ou outro título entra automaticamente na campanha/financiamento S01. |
| P09 Outro livro | Preservar seus dados e canais próprios; Amazon só no mercado internacional. Em Portugal, interesse local específico quando não houver oferta confirmada. | Não inventar estoque, data, preço ou tiragem local para B01. |
| P10 Missão | Preservar conteúdo e visual; CTA final respeita país. | Não anunciar parceiros ou operação europeia como existentes. |
| P11 Igrejas e parceiros | Explicar “Divulgar a campanha” e “Ser ponto de levantamento” como possibilidades diferentes; acrescentar interesse em ponto de levantamento ao pedido. | Pedido recebido não ativa automaticamente igreja, campanha ou descontos. |
| P12 Ajuda | Acrescentar encontrar igreja, código, aviso de disponibilidade, mudança de ponto, alguém levantar por mim e ausência de correio. | Respostas consistentes com a operação; regras ainda abertas indicadas nas notas. |
| P13 Condições | Reservar seções para levantamento, disponibilidade, cancelamento, ponto suspenso e pedido não levantado, além dos itens já previstos. | Texto final depende das condições reais; esta revisão não o substitui por política jurídica inventada. |
| P14 Privacidade | Descrever país escolhido, referência da campanha, ponto do pedido e compartilhamento mínimo com responsável pela entrega. | Não mostrar listas de famílias ou pedidos a visitantes; não reutilizar automaticamente pedidos para marketing. |
| P15 Questionário | Preservar perguntas, pesos e finalidade; CTAs regionais apenas onde houver oferta. | Não tornar o questionário necessário para ler ou reservar. |
| P16 Resultado | Ajustar o cartão recomendado e o bloco do S01 ao país. | Resultado em português no Brasil tem compra internacional; resultado em inglês em Portugal tem oferta local. |
| P17 Recuperação | Acrescentar campanha inválida/encerrada, ponto indisponível e pedido não encontrado, sem expor dados. | Sempre oferece caminho válido: livro, pontos ativos, aviso ou ajuda. |

## P18 — Campanha de uma igreja

**Objetivo:** dar à igreja um link/QR de divulgação reconhecível e permitir atribuição da campanha sem criar uma página manual para cada instituição.

Rota proposta: `/pt/igrejas/[slug]/natal`. O slug identifica uma campanha cadastrada; não é uma credencial. Datas, fotos, logos e nomes reais só entram com evidência do parceiro. O protótipo usa uma igreja de demonstração identificada.

Ordem de conteúdo:

1. Logo NerLev, país e identificação da igreja/localidade.
2. “O Natal de Davi com a sua comunidade”, capa e breve apresentação do S01.
3. Resumo do ponto: participante ativo, localidade e orientação sobre quando o levantamento será liberado. Se a igreja só divulga e não é ponto, indicar isso.
4. “Ler a amostra” e ação comercial conforme o país.
5. Comparação curta de interesse gratuito e pré-venda no mercado Portugal.
6. Como funciona: escolher → pagar → acompanhar → receber aviso → levantar.
7. Informação do local e ajuda; sem prometer data não confirmada.

O link/QR não contém nome, email ou outros dados do comprador. A campanha pode sugerir o ponto da igreja quando ativo; o comprador confirma a escolha no resumo. A amostra usa o mesmo leitor S01 e conserva o contexto ao voltar.

Estados a desenhar: campanha ativa com ponto; campanha ativa apenas de divulgação; campanha encerrada; igreja suspensa como ponto; identificador inválido; país internacional. Um visitante fora de Portugal não recebe checkout local só por ter aberto um link de igreja portuguesa.

## P19 — Acompanhar a encomenda e levantar

**Objetivo:** mostrar ao comprador o que já aconteceu e a próxima ação, sem depender de ele interpretar o calendário da gráfica.

Acesso privado por ligação enviada ao email do pedido; desenhar alternativa de recuperar o acesso com email e referência. O conhecimento de um código curto e sequencial não pode expor o pedido. No protótipo, usar exclusivamente dados e códigos de demonstração.

Conteúdo:

- Referência do pedido, título/edição e quantidade.
- Pagamento: pendente, confirmado, cancelado ou reembolsado.
- Produção/levantamento: aguardando produção, em impressão, em preparação para o ponto, pronto para levantar, entregue.
- Igreja escolhida, localidade, endereço e instruções aprovadas.
- Data/janela somente quando confirmada; no estado anterior, “Avisamos quando estiver disponível para levantamento”.
- Código de retirada apresentado quando o pedido estiver pago e pronto, com equivalente textual ao QR.
- Ajuda e pedido de alteração de ponto; não permitir troca silenciosa depois que o lote já foi organizado.

**Texto proposto após pagar:** “Pagamento confirmado. O seu livro será levantado em [igreja], [localidade]. Avisamos quando estiver pronto.”

**Texto proposto quando pronto:** “O seu pedido está pronto para levantamento em [igreja]. Apresente este código nas condições indicadas abaixo.”

Não chamar o estado “pronto” apenas porque os cinco dias úteis da impressão passaram. O lote precisa ter chegado ao ponto e ter sua disponibilidade confirmada.

## P20 — Entrega pela igreja, acesso restrito

**Objetivo:** permitir que um responsável entregue os exemplares corretos uma única vez. É uma tela operacional simples, separada do site público. Desenhar a restrição de acesso; uma opção na barra de demonstração não equivale a autorização real.

Composição:

1. Identificação do ponto e do responsável autenticado; sair.
2. Localizar por referência de retirada ou ler QR, com entrada manual alternativa.
3. Pedido correspondente àquele ponto: nome de levantamento, referência, livro, quantidade e situação.
4. Ação “Confirmar entrega de [quantidade] exemplares”, seguida de conferência explícita.
5. Recibo visual “Entregue”, com data/hora e responsável.

Mostrar somente o necessário para a entrega. Não expor dados de cartão, respostas do questionário, lista de emails ou pedidos de outras igrejas. A igreja não muda o estado do pagamento nem marca reembolso.

Estados impeditivos: referência inexistente; pedido de outro ponto; pagamento pendente; produção em curso; pedido cancelado/reembolsado; já entregue; acesso sem permissão. Falha de rede não deve simular entrega concluída. Uma segunda tentativa não cria segunda baixa.

**Proposta de simplificação:** cada pedido possui um ponto e é levantado integralmente. Entrega parcial, delegação a outra pessoa e correção de baixa ficam como decisões operacionais a fechar, sem criar comportamento automático no design. Uma correção precisa manter o histórico.

Para a NerLev, prever em notas uma visão geral por título/ponto para organizar lotes. Um painel completo de marketing, comissões ou gestão de igrejas não é requisito para validar a página pública.

## Origem, pedido e retirada

| Identificador conceitual | Para que serve | O que não faz |
| --- | --- | --- |
| Campanha/igreja de origem | Saber qual divulgação trouxe o interesse ou a compra | Não comprova pagamento, não autoriza retirada e não determina o ponto final |
| Reserva gratuita | Identificar o interesse no S01/edição e quantidade | Não é pedido pago nem unidade financiada |
| Pedido | Ligar comprador, edição, quantidade, ponto e situação do pagamento | Não torna o lote automaticamente disponível |
| Código privado de retirada | Localizar/conferir o pedido elegível para entrega | Não é o QR público de marketing e não deve servir como listagem pública |
| Registro da entrega | Saber quem entregou, quando e quantos exemplares | Não deve apagar o histórico anterior |

Esses são conceitos para o design e a futura modelagem, não uma migração executada. A implementação deverá manter o isolamento já planejado do schema `nerlev` no banco compartilhado e permitir exportar as relações para um banco separado depois. Nenhum schema, tabela ou credencial foi alterado nesta revisão.

## Contagem por igreja e título

Separar quantidade de interesse, exemplares pagos líquidos de cancelamentos/reembolsos e exemplares entregues. Relatórios de origem e de ponto são visões diferentes dos mesmos pedidos, não dois conjuntos para somar ao financiamento.

Exemplo: campanha A trouxe uma compra de dois exemplares, com levantamento na igreja B. A registra duas unidades por origem; B organiza duas unidades para entrega. O S01 recebeu duas unidades pagas, não quatro.

A referência histórica de 360 exemplares a €10 ou 720 a €5 equivale a €3.600 brutos por título. Taxas e demais custos ainda precisam ser considerados na decisão de produção. Não transformar isso em contador público automático, meta líquida ou desconto universal para igrejas. Os custos de impressão permanecem fora das telas dos compradores.

## Textos de referência para as telas

| Local | Texto proposto |
| --- | --- |
| Oferta Portugal | Pré-venda em Portugal · levantamento em igrejas participantes |
| Método | Levantamento na igreja |
| Escolha do ponto | Onde pretende levantar o seu livro? |
| Sem igreja | A sua igreja ainda não aparece? Registe o seu interesse e peça um aviso quando houver um ponto disponível. |
| Antes de pagar | Vai levantar [quantidade] exemplar(es) em [igreja], [localidade]. |
| Impressão | Após o início confirmado pela gráfica, a impressão demora até cinco dias úteis. Avisamos quando o pedido estiver pronto no ponto escolhido. |
| Sem correio | Nesta fase, a pré-venda NerLev está disponível em Portugal, com levantamento nos pontos participantes. Não há envio por correio. |
| Outro país | Está fora de Portugal? Consulte o livro na Amazon. |
| Saída Amazon | Vai sair da NerLev. A loja apresenta preço, disponibilidade e opções de entrega. |

Os textos entre colchetes são dados do ponto/pedido, não conteúdo a inventar. A frase Amazon pertence apenas à variante internacional.

## Cenários para validar antes da implementação

- [ ] PT + Portugal: sem menções Amazon em home, cartões, produto, amostra, resultado e Ajuda.
- [ ] EN + Portugal: oferta local, mesmos pontos, sem acesso Amazon no percurso.
- [ ] PT + Brasil: Amazon como compra principal quando houver destino confirmado; sem checkout NerLev.
- [ ] País não escolhido: história e amostra livres; oferta pede escolha de país.
- [ ] Link de campanha portuguesa + país internacional: não habilita pré-venda local.
- [ ] Link direto P05 sem país/ponto: pede os dados e não avança ao pagamento.
- [ ] Campanha A + levantamento B: origem A conservada e ponto B explícito no resumo.
- [ ] Sem ponto ou igreja ainda não cadastrada: interesse gratuito, sem falsa retirada garantida.
- [ ] Ponto suspenso antes de pagar: escolher outro ou aguardar; se suspensão após a compra, mostrar contato/solução a combinar.
- [ ] Interesse convertido em compra: não conta duas vezes para o financiamento.
- [ ] Pago, mas em impressão: não libera código de entrega nem afirma que já pode levantar.
- [ ] Pronto no ponto correto: libera instruções/código e a entrega pelo responsável.
- [ ] Já entregue, reembolsado, pendente ou ponto diferente: impede nova entrega.
- [ ] Falha na confirmação de entrega: não mostra sucesso sem confirmação.
- [ ] Miniaturas normais, carregando e com falha: três estados distintos em 1440 e 360 px.
- [ ] Nome de igreja comprido, nenhuma igreja encontrada, teclado, foco, estados vazios e erros: legíveis em 390/360 px.

## Dados ainda necessários para fechar o design

Lista inicial de igrejas e quais aceitam ser ponto; nome/endereço público de cada ponto; responsável e condições de levantamento; quem leva os lotes da gráfica até os pontos; calendário; regra para pedido não levantado, terceiro levantar e mudança de ponto; preço final/custos obrigatórios; vendedor, atendimento e condições comerciais; destinos Amazon por país/edição. Não é preciso resolver a futura logística europeia para validar a primeira versão de Portugal.

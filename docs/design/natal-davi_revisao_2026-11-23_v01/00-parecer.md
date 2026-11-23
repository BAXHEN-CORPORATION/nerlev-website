# Revisão do design NerLev — Natal de Davi

23 de novembro de 2026 · parecer e pedido de revisão para o Claude Design · proposta para validação.

**A direção visual é adequada para continuar, mas o percurso comercial precisa de revisão antes da implementação.** A paleta, a capa em destaque, a tipografia editorial e a separação entre interesse gratuito e compra antecipada funcionam. A proposta atual ainda pressupõe envio postal, não permite escolher uma igreja de levantamento e não diferencia Portugal de outros países na oferta.

Este parecer não aprova o design nem a capa. A implementação do site continua dependente da validação do usuário. Os arquivos do protótipo v01 foram apenas inspecionados; os pedidos abaixo ainda precisam aparecer numa nova versão do design.

## Objeto e método

O arquivo `.claude/launch.json` é uma configuração de pré-visualização. A configuração `prototipo-natal` inicia um servidor Python na porta 4517, apontando para `docs/design/natal-davi_prototipo_2026-11-23_v01`. O design está nessa pasta, não dentro do JSON. A configuração abriu o protótipo corretamente e não exige mudança para esta revisão.

Inspeção feita no navegador interno: home, página do S01, leitor em modos dupla e página, reserva gratuita com país Brasil, erros da reserva paga, confirmação simulada de pagamento, menu móvel, página para igrejas e índice P01–P17. Conferência visual em 1440, 390 e 360 px, complementada pela leitura dos arquivos do protótipo. Não é uma auditoria completa de todos os estados e idiomas. Não houve cobrança, envio de formulários reais, ligação ao banco ou publicação.

## Regras confirmadas nesta conversa

| Tema | Regra vigente |
| --- | --- |
| Pré-venda direta NerLev | Apenas Portugal. |
| Gráfica da tiragem direta | Apenas Portugal por enquanto. |
| Levantamento | Desenhar a possibilidade de retirar numa igreja participante, com referência e controle. |
| Correio | Não oferecer envio postal nesta fase. Entrega para países europeus é uma possibilidade futura, sem promessa ou calendário. |
| Amazon | Mostrar o acesso apenas quando o país escolhido for diferente de Portugal; ocultar as menções no percurso Portugal. |
| S01 na Amazon | O usuário informou que já está disponível. Os registros editoriais #125, de 18/11, também identificam as edições PT e EN como Live na biblioteca KDP. |
| Impressão | Até cinco dias úteis após o início confirmado pela gráfica; isso não define quando o livro estará pronto na igreja. |
| Financiamento | Por título/edição; interesse gratuito e pedidos sem pagamento não financiam a impressão. |

**Proposta para o lançamento:** usar somente levantamento em pontos participantes confirmados no percurso pago. O usuário pediu a possibilidade de retirada na igreja, mas ainda não forneceu uma lista de pontos, responsáveis ou calendário. Esses dados não devem ser inventados pelo design.

## Achados que pedem revisão

### 1. País não controla o acesso à pré-venda — prioridade alta

Em P04, selecionar Brasil mostra apenas “O envio para fora de Portugal ainda não está definido”; o link “Conhecer a reserva paga” permanece disponível. Em P05 não existe escolha de país nem de ponto de levantamento. O visitante internacional chega ao mesmo percurso pago.

**Pedido:** criar uma escolha visível de país, independente de idioma, e aplicar a mesma regra na home, no livro, no fim da amostra, nos formulários e nos links diretos. Em Portugal, mostrar a oferta local. Em outros países, mostrar a opção Amazon e manter a amostra livre. P05 não deve permitir avançar para a pré-venda com um país diferente de Portugal.

### 2. O fluxo pressupõe correio e não registra a igreja — prioridade alta

P02 termina a linha de produção com “Envio”. P05 informa que a morada e os portes serão pedidos no prestador. P07 mantém portes e envio. Não há ponto de levantamento, responsável pela retirada ou estado “pronto para levantar”.

**Pedido:** substituir a logística do comprador por “Levantamento na igreja”. Escolher um ponto antes do pagamento; repetir nome, localidade, endereço e instruções na revisão do pedido e no acompanhamento. Remover morada de entrega, cotação de portes e promessa de correio. A eventual transferência do lote da gráfica para a igreja é uma operação a combinar, distinta da entrega postal ao comprador.

### 3. Amazon aparece em Portugal e falta o S01 internacional — prioridade alta

A home portuguesa mostra “Na Amazon” e um botão Amazon no cartão B01. O componente usa esse canal sem contexto de país. O objeto S01 em `js/data.js` não possui destino Amazon; só o B01 tem links registrados.

**Pedido:** aplicar a política por país a todas as menções públicas, inclusive cartões, detalhe, resultado do questionário e Ajuda. Não usar `/pt` ou `/en` para determinar país. No percurso internacional do S01, indicar a edição e o destino correto. O ASIN PT registrado é `B0HRPJVH9S` e o EN é `B0HRPNB6K3`; conferir a página comercial e a possibilidade de entrega no país antes de ativar cada destino. Um ASIN existente não comprova entrega em todos os marketplaces.

Não afirmar que a Amazon será sempre mais cara, mais rápida ou disponível em qualquer país. Não oferecer o preço local de referência como preço Amazon.

### 4. Miniaturas da amostra têm erro visual real — prioridade alta

Em P02, as três miniaturas exibem mensagens de carregamento/erro e botões “Tentar novamente” mesmo com as imagens carregadas. Em 360 px, o bloco perde a grelha de três itens e fica especialmente confuso.

Há duas causas no código do protótipo: `U.media()` inclui um botão de tentar novamente dentro de outro botão, o da miniatura; o navegador reorganiza esse HTML. Além disso, `.thumb span` sobrepõe a regra que esconde os estados de mídia. O rótulo acessível do seletor acaba sendo a mensagem de erro, em vez do número da dupla.

**Pedido:** uma única ação interativa por miniatura, rótulo “Dupla 1 · páginas 4–5”, estados ocultos na situação normal e retry fora do botão seletor. Carregamento, sucesso e falha devem aparecer separadamente. A correção é do protótipo visual antes de validar a amostra.

![Miniaturas com mensagens de erro sobre as imagens carregadas, em 360 px](evidencias/p02-miniaturas-360.jpg)

### 5. Ajustes secundários de leitura e clareza — prioridade média

- No leitor móvel, a dupla inteira deixa o texto pequeno. Propor modo página inicialmente abaixo de 600 px, preservando “Dupla”, ampliação e transcrição. A escolha continua do leitor.
- O indicador de três passos da compra quebra com a terceira etapa numa linha isolada em 390 px. Usar uma composição estável, por exemplo “Passo 1 de 3” e rótulo do passo atual.
- Reduzir a repetição de “reserva” na oferta. Proposta de rótulos: **“Registar interesse — gratuito”** e **“Comprar em pré-venda”**. A explicação de que o interesse não garante exemplar permanece próxima do botão.
- O protótipo tem marcações “A confirmar” dentro das telas. São úteis na revisão, mas preço provisório, identificação do vendedor e condições incompletas devem ficar identificados na camada de notas e resolvidos antes da versão pública.
- Os controles grafite do protótipo não fazem parte do cabeçalho final. Avaliar a dobra da página pública com essa camada recolhida; não retirar controles de revisão para esconder estados faltantes.

## O que preservar

Manter creme/azul NerLev, vinho no S01, dourado nos destaques, logo oficial, capa real, sinopse, identificação do autor, amostra livre e percurso direto até o livro. No móvel, o título e as ações aparecem antes da capa grande: essa ordem funciona. Manter consentimento de novidades separado e desmarcado, os erros por campo e a distinção entre pagamento pendente e confirmado.

A capa com selo à direita continua candidata, conforme o pacote anterior. Esta revisão não altera o estado de aprovação das artes ou dos PDFs.

## Próxima entrega de design

1. Revisar P01–P07 com variantes Portugal/outros países e levantamento na igreja.
2. Desenhar a campanha por igreja, o acompanhamento do pedido e a tela restrita de entrega, conforme [02-fluxo-igrejas-e-regras.md](02-fluxo-igrejas-e-regras.md).
3. Ajustar P08–P17 sem criar oferta de outros títulos ou envio europeu por suposição.
4. Conferir os cenários da matriz e apresentar a nova versão ao usuário.

O [pedido pronto para o Claude Design](01-pedido-de-revisao-claude-design.md) acompanha este parecer. A implementação começa depois que o usuário validar o resultado visual.

## Evidências

- [Direção visual da home em 1440 px](evidencias/p01-direcao-visual-1440.jpg).
- [Falha das miniaturas em 360 px](evidencias/p02-miniaturas-360.jpg).
- [Reserva gratuita com Brasil e link para pré-venda ainda disponível](evidencias/p04-brasil-pre-venda-ainda-visivel.jpg).
- [Pré-venda atual com morada e portes no passo seguinte](evidencias/p05-pre-venda-atual-1440.jpg).

Fontes de código: `js/pages-a.js` (P02/P04/P05/P07), `js/pages-b.js` (P08–P17), `js/data.js` (canais dos livros), `js/ui.js` (cartões e mídia), `css/nerlev.css` (miniaturas), na pasta do protótipo. Os hashes da configuração e desses arquivos ficam no manifesto desta revisão. Não foram incluídas credenciais nem dados de clientes.

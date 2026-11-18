# Fluxos estados e critérios para validar o design NerLev

Data: 18 de novembro de 2026. Documento de apoio ao planejamento das páginas. As telas representam uma proposta de experiência; a aplicação existente não foi alterada.

## Percursos a prototipar

| Percurso           | Sequência                                         | Resultado esperado                                  |
| ------------------ | ------------------------------------------------- | --------------------------------------------------- |
| Descoberta         | P01 → P02 → P03                                   | Entender marca e história e conseguir ler a amostra |
| Interesse gratuito | P02 ou fim da amostra → P04 → P06                 | Entender que registrou interesse e que não pagou    |
| Compra antecipada  | P02 → P05 → checkout hospedado representado → P07 | Rever condições e reconhecer o estado do pagamento  |
| Pré-venda fechada  | P02 → aviso de abertura → P04                     | Registrar interesse sem tentar cobrar               |
| Instituição        | P01/P02 → P11 → confirmação do pedido             | Solicitar proposta sem acordo ou preço automático   |
| Dúvida             | Qualquer reserva → P12 → retorno à reserva        | Encontrar ajuda sem perder a escolha                |
| Outro título       | P08 → P09 → Amazon                                | Entender a saída para outro canal                   |
| Questionário       | P15 → etapas existentes → P16                     | Ver o resultado antes de decidir deixar email       |

“Checkout hospedado” é uma tela de transição anotada no protótipo. A seleção do prestador e o teste da conta são etapas posteriores. Não exibir um checkout real de outra empresa ou tentar efetuar uma cobrança no trabalho de design.

## Matriz de estado da campanha

| Estado                                   | Página do S01                          | Modalidades e mensagens                                                     |
| ---------------------------------------- | -------------------------------------- | --------------------------------------------------------------------------- |
| Interesse aberto                         | Livro e amostra disponíveis            | Reserva gratuita ativa; pré-venda com convite para aviso                    |
| Pré-venda aberta                         | Condições e preço final disponíveis    | Gratuita e paga, com nomes distintos                                        |
| Recursos confirmados e produção liberada | Atualização baseada na operação real   | Explicar a etapa; disponibilidade de novas compras depende da oferta        |
| Em impressão                             | Estado recebido da operação            | Cinco dias úteis se aplicáveis ao marco confirmado; envio continua separado |
| Em expedição ou disponível               | Informação de disponibilidade real     | Adaptar pré-venda para compra/expedição quando pertinente                   |
| Campanha encerrada ou interrompida       | Orientação correspondente às condições | Informar próximos passos e atendimento; não manter cobrança antiga          |

O protótipo precisa mostrar pelo menos interesse aberto e pré-venda aberta. Os outros estados podem ser variantes de componente. Nenhuma quantidade de vendas, data de produção ou status operacional deve ser apresentada como real apenas para preencher o layout.

## Estados dos formulários

### Comuns

- Rótulo visível fora do campo; exemplo de preenchimento não substitui o rótulo.
- Campo obrigatório identificado e erro junto ao campo, com instrução concreta.
- Resumo de erros quando houver vários; foco conduz ao primeiro problema.
- Valores preservados em falhas e no retorno de uma etapa.
- Botão em envio evita repetição acidental; texto explica que a solicitação está em curso.
- Consentimento opcional de novidades desmarcado; a recusa não impede a solicitação principal.
- Confirmação só aparece após registo confirmado. Indisponibilidade conduz a nova tentativa ou ajuda.
- Dados de protótipo devem estar identificados no painel externo de revisão e não representar pessoas reais.

### Reserva gratuita

Desenhar o formulário em branco, preenchido, com email inválido, com quantidade inválida, em envio, duplicado, com falha e concluído. A confirmação da reserva e a situação de envio do email são informações independentes.

Se uma reserva existente for reconhecida, a mensagem pode ser “Já recebemos um pedido com estes dados. Confira a confirmação ou fale connosco para atualizar a quantidade.” A regra exata de deduplicação será definida na implementação; não acrescentar uma segunda quantidade sem confirmação da intenção.

### Pré venda paga

Desenhar aberta, fechada, preenchida, com erro de quantidade, com termos ainda não aceitos, em transição ao prestador e com falha de transição. Na tela de revisão, quantidade e subtotal devem continuar coerentes. O visitante encontra o total com portes e encargos aplicáveis antes de concluir o pagamento.

Na volta do prestador, mostrar os estados de P07. Não usar uma animação de sucesso como padrão imediato para todas as tentativas. Pagamento cancelado e pagamento ainda em confirmação têm orientações diferentes para evitar cobrança repetida.

### Parceiros e ajuda

Mostrar confirmação do pedido, não de uma parceria contratada. Formulários podem usar referência da solicitação e oferecer retorno ao livro/amostra. O texto não garante tempo de resposta sem definição operacional.

## Componentes reutilizáveis

| Componente              | Variações necessárias                                                 |
| ----------------------- | --------------------------------------------------------------------- |
| Cabeçalho               | Desktop, móvel fechado/aberto, página de leitor                       |
| Rodapé                  | Institucional e compacto no percurso de reserva                       |
| Botões e links          | Primário, secundário, textual, foco, envio, indisponível por condição |
| Cartão de livro         | Natal em pré-venda, disponível em canal externo, em preparação        |
| Opções de reserva       | Gratuita, paga aberta e paga ainda fechada                            |
| Campo                   | Vazio, preenchido, obrigatório, opcional, erro, seleção, checkbox     |
| Resumo de escolha       | Livro, edição, quantidade, subtotal, portes/total conforme etapa      |
| Aviso                   | Informativo, erro, confirmação, estado de pagamento                   |
| Leitor                  | Dupla, página, ampliação, transcrição, erro de imagem                 |
| FAQ                     | Fechado, aberto, navegação por teclado                                |
| Preferências de cookies | Aviso inicial e painel de escolhas                                    |
| Progresso da campanha   | Oculto quando não definido; dados reais quando autorizado             |

O rodapé compacto preserva ajuda, termos e privacidade; a redução visual não deve retirar informação necessária à reserva.

## Direção responsiva e acessibilidade

Desenhar telas de 1440 px e 390 px e verificar a adaptação a 360 px. Conteúdo em português e botões com rótulos reais, para que a quebra de linhas seja avaliada com o comprimento que será usado.

O protótipo deve explicar a passagem de duas colunas para uma, o comportamento do menu e o que fica fixo. Em especial, conferir:

- A capa não é cortada para caber em um quadrado imposto pelo componente.
- A amostra tem proporção preservada e leitura acessível sem depender exclusivamente de pinça ou arrastar.
- A ordem da informação continua coerente quando o resumo passa da lateral para cima do formulário.
- A barra inferior não tampa mensagens, campos, controles do leitor ou o botão final.
- O teclado móvel não esconde o campo ativo nem aprisiona o usuário sob um elemento fixo.
- Navegação e leitura funcionam com teclado; foco e opções selecionadas são visíveis.
- Estado não é comunicado só pela cor; ícone, título e texto têm função conjunta.
- Dourado sobre creme não é usado em texto pequeno quando prejudica a leitura.
- Menu, modal e acordeão têm abertura/fecho e retorno de foco definidos.
- Animação não é requisito de navegação e respeita preferência por movimento reduzido.

O texto das imagens do livro não será redesenhado pelo site. A transcrição literal dos três spreads permite modo de leitura textual; textos alternativos descrevem a cena sem repetir cada parágrafo inteiro em um único atributo.

## Conteúdo público e informações internas

| Informação                                                    | Tratamento no design                                                                         |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Título, autor, 36 páginas e referência S01 de 4–7 anos        | Podem compor a ficha de produto                                                              |
| Amostra dos spreads 1–3                                       | Recorte proposto para o protótipo, com os arquivos reais                                     |
| €10 por exemplar                                              | Referência de trabalho fornecida pelo usuário; preço final será confirmado antes da cobrança |
| €5 por exemplar                                               | Referência de financiamento/revenda; tratar condições institucionais separadamente           |
| Cinco dias úteis                                              | Prazo de impressão após liberação, com envio/transporte adicionais                           |
| €3.600, 5.000 exemplares e €0,72                              | Planejamento interno de impressão; não transformar em chamada de preço ou margem pública     |
| 360 a €10 / 720 a €5                                          | Referência bruta por título; não usar automaticamente como meta líquida de campanha          |
| Dados Supabase, credenciais, schemas e pagamentos no servidor | Anexo técnico posterior; não entram nos textos para famílias                                 |
| Depoimentos, avaliações, fotos de leitores e parceiros        | Apenas quando fornecidos e autorizados; não criar dados de exemplo que pareçam reais         |
| Visão de Moçambique e futuros produtos                        | Intenção futura com estágio claro; sem cobrança ou contador de impacto                       |

Os dados de impressão explicam por que o financiamento precisa ser acompanhado por título. Não são uma proposta de expor custos de produção aos compradores. Se houver uma decisão posterior de publicar a meta, o módulo usa a meta completa e as condições aprovadas.

## Conteúdo a fechar antes da abertura da reserva paga

O designer pode concluir a estrutura e as interações com os campos de conteúdo anotados. A operação paga precisa destes dados definitivos antes de ser ativada:

1. Prestador escolhido, titular da cobrança, identificação do vendedor e contato público.
2. Preço final da edição, impostos/portes aplicáveis, regiões de entrega e eventual recolha.
3. Modelo de campanha, meta completa e prazo, regra se não produzir e condições de cancelamento/reembolso.
4. Marco inicial da gráfica e janela completa de produção/expedição/recebimento.

Não é necessário escolher uma plataforma para validar a hierarquia visual. É necessário distinguir no protótipo a página da NerLev da transição para o prestador. A estrutura das páginas legais será desenhada; os termos finais não são inventados nesta etapa.

## Critérios para aprovar a direção visual

- [ ] A home apresenta NerLev como marca e o S01 como lançamento.
- [ ] Título, autor e nomes dos personagens estão corretos.
- [ ] O livro e as cenas reais têm destaque e não foram repintados.
- [ ] A capa à direita está identificada como candidata na revisão, sem falsa aprovação do livro.
- [ ] A amostra pode ser aberta sem cadastro e lida em telemóvel.
- [ ] As modalidades gratuita e paga são distinguíveis por nome, descrição e resultado.
- [ ] Gratuita confirma interesse sem promessa de exemplar ou entrega.
- [ ] Paga mostra revisão e transição para checkout hospedado, com valor final antes de pagar.
- [ ] P07 inclui confirmação pendente, sucesso confirmado, cancelamento e falha.
- [ ] O texto dos cinco dias úteis não parece prazo total de recebimento.
- [ ] Cabeçalho, rodapé, menu móvel e recuperação estão completos.
- [ ] Catálogo, missão, parceiros, ajuda, termos e privacidade formam percursos navegáveis.
- [ ] O questionário continua opcional e preserva perguntas/regras existentes.
- [ ] Nenhum depoimento, dado de vendas, parceiro ou prazo foi inventado.
- [ ] Condições e conteúdos pendentes aparecem no painel de revisão, sem poluir a interface pública.

## Material esperado de volta

Entregar o protótipo navegável, telas desktop/telemóvel, biblioteca de componentes e estados, decisões sobre capa/recorte da amostra e lista curta de pendências de conteúdo. Referenciar P01–P17 e indicar o que foi alterado do planejamento, para que o usuário possa aprovar escolhas concretas.

Uma resposta de ferramenta, uma prancha gerada ou o nome “final” em um arquivo não valem como aprovação do usuário. Após a validação, a implementação será tratada nesta conversa, preservando as regras do livro e o banco compartilhado.

## Nota para a futura implementação

Esta nota é contexto do time, não texto de interface: o site usa Next.js e idiomas por rota; o schema `nerlev` já existe no mesmo Supabase do Cut Engine. As permissões anônimas amplas, a origem de SEO e o remetente de email foram identificados no parecer técnico e continuam a corrigir quando a implementação for autorizada. Dados de reservas precisam ficar separados de sessões do questionário, e confirmação de pagamento exige estado validado pelo servidor/provedor. Nenhuma dessas mudanças foi aplicada no trabalho de design.

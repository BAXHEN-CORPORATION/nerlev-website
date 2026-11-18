# Pedido para o Claude Design

Quero validar o novo design do website **NerLev**, em `nerlev.com`, antes de implementar. Crie um protótipo navegável e responsivo a partir deste brief, do planejamento detalhado e dos assets anexados. A entrega desta etapa é o design para aprovação; não conectar banco, processadores de pagamento, email ou publicação.

## Produto e público

NerLev é uma marca de histórias e recursos cristãos para apoiar as famílias na transmissão da fé. A primeira coleção é **Meu Coração Diante de Deus**. O lançamento prioritário é o especial de Natal **Ele tomou o meu lugar — Uma história de Davi**, de Leonardo Rebouças Batista. É um livro ilustrado de 36 páginas para leitura acompanhada, com referência etária de 4 a 7 anos.

Pais, avós e responsáveis devem conseguir entender a história, ler uma amostra real e escolher entre registrar interesse gratuitamente e comprar antecipadamente. Igrejas e livrarias precisam de um percurso institucional claro. A interface dirige-se ao adulto. Davi é uma criança arara original; seu nome permanece Davi em todos os idiomas.

Resumo da história para apresentação: é Natal, e Davi pergunta ao pai por que Jesus veio. O pai conta uma história de uma escola, um jardim e uma regra. A narrativa abre uma conversa sobre erro, graça e o maior presente do Natal: Jesus. Use a sinopse completa do planejamento. Preserve a teologia cristã explícita, a pintura e o texto do livro.

## Prioridade da experiência

O percurso principal é **início → Natal de Davi → amostra → escolha de reserva → confirmação**. O catálogo, a missão e os parceiros sustentam essa decisão. O questionário que já existe no site fica como percurso complementar e não bloqueia amostra ou reserva.

Precisamos desenhar as duas modalidades:

- **Reserva gratuita:** interesse em uma edição/quantidade, sem cobrança, sem garantia de exemplar ou entrega. Marketing é uma escolha separada.
- **Reserva paga:** pré-venda com pagamento integral, referência de €10 por exemplar, quantidade e condições claras. O preço final, os portes, a entidade vendedora e a plataforma serão fechados antes de ativar a cobrança real. Não representar um sinal parcial.

Prototipe a pré-venda aberta e a variante em que ela ainda não está aberta. Na variante fechada, encaminhar para aviso gratuito; não deixar um botão de pagamento que aparenta funcionar. Não afirmar que a reserva paga foi concluída apenas porque alguém voltou da página do processador.

## Direção visual

Quero uma linguagem editorial e acolhedora, com livro e ilustrações em destaque, respiro, tipografia legível e hierarquia clara. A marca aparece no cabeçalho; o vinho da capa pode dar caráter à campanha de Natal, sem transformar todas as páginas em um fundo escuro.

- Azul da marca: `#183A5B`.
- Dourado: `#D9A441`, sobretudo em detalhes e fundos; texto pequeno deve ter contraste suficiente.
- Creme: `#F7F2E9`, base principal.
- Terracota: `#E08A6A`; sálvia: `#8FA085`; azul claro: `#B8C7D6`, como apoios.
- Tipografia da marca: Playfair Display para títulos, Lora para leitura e Montserrat para navegação/controles. Proponha uma aplicação consistente e simples de carregar. O texto embutido nas páginas do livro mantém Andika e não será refeito.
- Usar o logo fornecido, sem distorção, efeitos de brilho ou reconstrução.
- Reutilizar capa e páginas reais. Pode haver uma representação do livro por perspectiva simples, preservando integralmente a capa. Não inventar fotografias de produto, depoimentos, avaliações, parceiros ou capas de outros livros.
- Elementos natalinos devem vir do universo visual fornecido. O foco da mensagem é Jesus e a leitura em família.

Na home, proponha um hero com texto e livro, seguido de amostra, explicação da leitura, opções de reserva e missão. No telemóvel, mantenha título, contexto e acesso às ações sem exigir uma longa passagem por imagens. Use navegação com logo, Natal de Davi, Livros, Nossa missão, Para igrejas e Ajuda. Desenhe o menu móvel completo.

## Assets

Os três spreads anexados são as páginas 4–9 do miolo, com texto real. A amostra é uma seleção proposta, sem o desfecho. Exibir a dupla inteira em desktop; em telemóvel, permitir ampliar e alternar entre dupla e página, sem cortar texto ou personagens.

A capa com selo à direita corresponde à direção mais recente do usuário, mas está identificada como candidata. A capa anteriormente aprovada, com selo à esquerda, também está anexada. Use a candidata à direita no protótipo e deixe a escolha final da capa anotada fora das telas públicas. Não misture as duas versões em um mesmo percurso.

## Telas a entregar

Seguir a matriz e os detalhes em `02-planejamento-paginas.md`:

1. Início da NerLev, com destaque de Natal.
2. Página de lançamento/detalhe do S01.
3. Leitor da amostra.
4. Reserva gratuita.
5. Reserva paga e revisão antes do checkout hospedado.
6. Confirmação da reserva gratuita.
7. Retorno de pagamento: a confirmar, confirmado, pendente, cancelado e falha.
8. Catálogo.
9. Detalhe de outro livro, com B01 como exemplo e CTA Amazon quando disponível.
10. Nossa missão.
11. Igrejas e parceiros, com formulário e confirmação.
12. Ajuda e contacto, com formulário e confirmação.
13. Termos e condições, com estrutura para texto final.
14. Privacidade, com estrutura para texto final.
15. Entrada e passos do questionário existente, preservando seu conteúdo.
16. Resultado do questionário, com captura opcional de email.
17. Página não encontrada e indisponibilidade, como modelos de recuperação.

O primeiro lote deve priorizar as telas 1–7, incluindo o cabeçalho, rodapé e componentes. Depois, concluir as telas de apoio com o mesmo sistema visual. Todo o escopo deve ficar mapeado, inclusive estados que não aparecem na primeira prancha.

## Estados e comportamento

- Desenhar para desktop de 1440 px e telemóvel de 390 px, verificando também largura de 360 px. Definir a adaptação entre esses tamanhos.
- Mostrar foco de teclado, rótulos persistentes, campo com erro, envio em curso, retorno de sucesso e erro de rede.
- CTA fixo móvel deve respeitar o teclado, a área segura e a navegação do leitor.
- Reserva gratuita, exemplar pago e encomenda são informações diferentes. Não somar interessados à barra de financiamento.
- Formulários destinam-se a adultos. Não pedir nome, escola ou data de nascimento de crianças nos percursos de lançamento.
- Texto de amostra acessível: prever transcrição literal opcional junto às imagens. Não reinterpretar as falas.
- Cookies opcionais devem ter escolha própria. A recusa de marketing ou analytics não bloqueia a leitura e a reserva.
- A tela hospedada do processador é uma transição anotada no protótipo. Não desenhar um formulário próprio para números de cartão como se fizesse parte da NerLev.

## Conteúdo que depende de decisão

Nos comentários do design, identificar preço final/portes, calendário de entrega, condições de cancelamento/reembolso, entidade vendedora, suporte e processador como conteúdo a confirmar. Reservar seu lugar na composição sem inventar valores, CNPJ/NIF, emails ou promessas. Nas páginas legais, validar a estrutura e a leitura; o texto jurídico final será fornecido.

Os cinco dias úteis referem-se à impressão após liberação da produção, não ao prazo total entre compra e recebimento. Não prometer entrega antes de Natal sem calendário completo. Não criar escassez artificial, contagem regressiva sem prazo aprovado, números fictícios de vendas ou depoimentos.

Os custos internos de impressão e metas brutas de referência pertencem ao planejamento comercial. Não publicar o custo unitário da gráfica, detalhes de banco, schemas, webhooks ou nomes de serviços de infraestrutura nas páginas para famílias.

## Forma da entrega e validação

Entregar navegação clicável, páginas com conteúdo real de trabalho, componentes reutilizáveis, versões desktop/telemóvel e painel separado de observações. Nomear as telas pelos números do planejamento e indicar as variações de estado.

Apresentar uma direção principal consistente e explicar as escolhas de hierarquia. Não transformar todos os blocos em cartões iguais. Usar o tamanho do livro e a leitura das amostras como referências para a composição. Animações devem ser discretas e dispensáveis para compreender o conteúdo.

Ao terminar, entregar também uma lista de decisões pendentes e um resumo das alterações propostas em relação ao brief. A aprovação será dada pelo usuário. Só depois dela seguiremos com a implementação do website.

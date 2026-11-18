# Planejamento do novo design NerLev para o lançamento do Natal de Davi

Data: 18 de novembro de 2026. Entrega: planejamento para o Claude Design. Estado: proposta para validação do usuário.

O objetivo é validar o novo design do site antes de implementar. O lançamento concentra-se em **Ele tomou o meu lugar — Uma história de Davi**, com amostra real, reserva gratuita de interesse e reserva paga em pré-venda. Nenhuma alteração da aplicação, integração, cobrança ou publicação faz parte desta entrega.

## Como enviar ao Claude Design

1. Enviar o conteúdo de [01-prompt-claude-design.md](01-prompt-claude-design.md).
2. Anexar [02-planejamento-paginas.md](02-planejamento-paginas.md) e [03-fluxos-estados-e-validacao.md](03-fluxos-estados-e-validacao.md).
3. Anexar as imagens da pasta `assets` do pacote ZIP entregue em Downloads. O [manifesto](04-assets-e-fontes.json) identifica as fontes e o estado de cada arquivo.
4. Validar primeiro início, página do Natal, leitor da amostra e as duas reservas. Aprovada essa direção, concluir as páginas de apoio e os estados.
5. Trazer o design e as decisões para esta conversa. A implementação só começa depois da validação do usuário, conforme sua instrução de 18/11.

## Conteúdo do pacote

| Arquivo                            | Finalidade                                                                                                                                           |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `01-prompt-claude-design.md`       | Pedido pronto para colar no Claude Design, com direção visual e limites.                                                                             |
| `02-planejamento-paginas.md`       | Dezessete páginas/modelos, com ordem das seções, textos, ações e adaptações para telemóvel.                                                          |
| `03-fluxos-estados-e-validacao.md` | Percursos, estados, componentes, conteúdo pendente e critérios de validação.                                                                         |
| `04-assets-e-fontes.json`          | Inventário sem credenciais, com origem, dimensões e SHA-256 dos assets.                                                                              |
| `05-texto-da-amostra.md`           | Texto literal dos três primeiros spreads, para acessibilidade e referência do leitor.                                                                |
| `assets/` no ZIP                   | Logo, duas versões identificadas da capa e três duplas reais com texto. São cópias de arquivos existentes; não houve geração ou alteração das artes. |

## O que já está definido

- Marca: **NerLev**. Coleção: **Meu Coração Diante de Deus**.
- Livro principal: **S01 — Ele tomou o meu lugar — Uma história de Davi**, de Leonardo Rebouças Batista.
- Produto: livro ilustrado, 36 páginas, formato quadrado; referência etária específica S01: 4 a 7 anos, leitura acompanhada.
- Mercado inicial: Portugal; planejar a interface em português de Portugal, preservando o texto original do livro.
- Tiragem: 5.000 exemplares **por título**, impressão de €3.600, até cinco dias úteis de impressão após o marco confirmado pela gráfica.
- Referências de financiamento por título: 360 exemplares a €10 ou 720 a €5 geram €3.600 brutos. Não são a meta líquida completa da campanha.
- O preço de €10 é a referência de trabalho para o desenho da pré-venda individual; condições comerciais finais ainda serão confirmadas.
- A referência de €5 é tratada no planejamento institucional; não se aplica automaticamente ao consumidor ou a toda igreja.

## Decisões de design propostas

As rotas novas, os textos institucionais, o recorte da amostra, a hierarquia visual e a organização das reservas são propostas deste pacote. A escolha da plataforma de pagamentos permanece aberta. O protótipo deve permitir testar o percurso até uma página de pagamento hospedada sem inventar integração concluída.

Na capa, usar como referência da direção mais recente `capa-s01-direita-candidata.jpg`: corresponde ao pedido do usuário de colocar o selo no alto à direita. Seu estado é **candidata para revisão**, sem nova aprovação inferida. `capa-s01-aprovada-v01.jpg` preserva a frente anteriormente aprovada, com selo à esquerda. O Claude Design deve utilizar a imagem escolhida como um asset completo, sem redesenhar a capa; a escolha do arquivo final fica identificada para validação.

## Fontes do projeto

O planejamento deriva do mapeamento comercial v04, do índice da marca NerLev e dos registros editoriais do S01. O [manifesto de fontes](04-assets-e-fontes.json) identifica os arquivos originais; o pacote pode ser utilizado sem acesso aos repositórios locais.

O registro editorial #125, de 18/11, informa S01 PT e EN com estado Live observado na biblioteca KDP. Esse canal conserva seus próprios dados e preços; não comprova estoque da tiragem direta NerLev ou entrega antes de Natal. Os textos e imagens desta entrega não alteram as aprovações do livro ou o cadastro KDP.

Este pacote deve ser compartilhado por escolha do usuário. Não inclui `.env`, credenciais, dados de clientes, registros pessoais do banco ou o livro completo.

# Payload e administração de igrejas NerLev

23 de novembro de 2026. Avaliação técnica e especificação para revisão. **Recomendação: usar o Payload como painel de gestão de igrejas, pontos, campanhas e configurações.** A adoção ainda não foi confirmada pelo usuário e nenhum pacote ou migração foi aplicado nesta etapa.

## Por que passa a fazer sentido

O escopo já inclui mais do que acrescentar um nome à lista: pontos com endereço/instruções, campanhas por igreja, suspensão de pontos, responsáveis e configurações comerciais. O Payload gera painel administrativo, APIs e autenticação a partir das coleções, com regras de acesso configuráveis. Isso reduz a quantidade de telas administrativas a construir. [Visão oficial](https://payloadcms.com/docs/getting-started/what-is-payload), [controle de acesso](https://payloadcms.com/docs/access-control/overview).

| Critério | Painel próprio em Next.js e Supabase | Payload integrado |
| --- | --- | --- |
| Cadastrar igrejas e pontos | Construir listagens, formulários e regras | Configurar coleções e campos, com painel gerado |
| Adicionar campanhas e configurações | Construir novos formulários | Reutilizar a estrutura administrativa |
| Adequação à base atual | Mantém as dependências do projeto | Exige integração e compatibilização do ambiente |
| Rotina da igreja para entregar livros | Continua sendo a tela simples P20 | Continua sendo a tela simples P20 |
| Pedidos, cobrança e entrega única | Lógica específica da aplicação | Lógica específica da aplicação; o CMS não a resolve automaticamente |
| Conteúdo futuro e localização | Precisa de uma solução editorial própria | Possui recursos apropriados para ampliar a gestão de conteúdo |

Se o único requisito fosse um cadastro pequeno de igrejas, um painel próprio seria suficiente. Para o conjunto de gestão previsto para a NerLev, minha avaliação é que o painel gerado do Payload compensa o custo inicial da integração. Isso é uma avaliação de arquitetura, não um resultado de benchmark de custo ou prazo.

O núcleo pode ser hospedado sem licença mensal de CMS. Hospedagem, banco, emails e armazenamento continuam dependendo da infraestrutura e do uso. A documentação inclui Netlify entre os ambientes possíveis; não é obrigatório mudar o provedor do site. [Licença e hospedagem própria](https://payloadcms.com/get-started), [deploy](https://payloadcms.com/docs/production/deployment).

## Compatibilidade a resolver antes da integração

O repositório declara Next.js **16.3.6**. O Node local consultado é **24.16.0**, e a configuração do Netlify fixa apenas o major **22**.

O manual atual consultado do Payload indica, na linha Next 16, **16.4.5 ou superior, abaixo de 17**; para Node, `^22.23.5 || ^24.22.3 || >=26.13.1`. Portanto, a combinação atual não deve ser tratada como pronta para instalar a versão documentada do Payload. Selecionar e fixar uma combinação suportada, conferir as versões efetivas e testar build, idiomas, quiz e deploy antes de integrar. [Requisitos oficiais](https://payloadcms.com/docs/getting-started/installation).

A autenticação do painel não deve ser confundida com a regra de acesso a cada igreja. Um responsável deve consultar apenas o seu ponto; não basta estar autenticado. A API local do Payload ignora regras de acesso por padrão, portanto as operações feitas em nome de um usuário precisam passar seu contexto e respeitar as regras explicitamente. [API local e permissões](https://payloadcms.com/docs/local-api/access-control).

## Banco compartilhado e migração futura

Manter o Postgres/Supabase já previsto para a NerLev. Proposta de propriedade:

| Área | Quem controla as tabelas |
| --- | --- |
| `nerlev` | Aplicação NerLev e suas migrações: quiz/leads existentes e operações de reservas, pedidos, pagamentos e entregas |
| `nerlev_cms` | Payload: igrejas, pontos, campanhas, configurações e contas de gestão |
| Dados do Cut Engine e de outros produtos | Fora da integração e das migrações NerLev |

Não manter duas listas independentes de igrejas. A lista canônica fica no CMS; cada pedido mantém a referência do ponto e uma cópia dos dados comerciais acordados no momento da compra. Mudar o endereço no cadastro não reescreve silenciosamente o que foi confirmado em uma encomenda anterior.

O adaptador Postgres oferece `schemaName`, marcado como **experimental** no manual, e `push` automático no desenvolvimento. Por isso, provar primeiro o isolamento numa cópia de desenvolvimento do banco, usar schema dedicado, papel de banco restrito, `push: false`, criação automática de banco desativada e migrações revisadas. Não apontar o desenvolvimento automático do CMS para os schemas existentes. [Adaptador Postgres](https://payloadcms.com/docs/database/postgres).

Essa verificação é especialmente relevante porque o banco é compartilhado com o Cut Engine. Não há garantia de ausência de conflito apenas porque um nome de schema foi informado. O teste deve demonstrar quais objetos foram criados/alterados e conferir que os demais schemas permaneceram iguais.

Para migrar a NerLev a outro banco no futuro, exportar os dois schemas do produto e as configurações/arquivos associados. Usar IDs estáveis nos vínculos entre gestão e pedidos. A infraestrutura compartilhada não deve criar dependência de clientes ou dados de outros produtos.

## Cadastro inicial no painel

Coleções iniciais propostas:

1. **Igrejas:** nome público, slug, país, município, papel de divulgação e contato interno.
2. **Pontos de levantamento:** vínculo com igreja, endereço, instruções, tipo de agendamento, contato público e estado operacional.
3. **Campanhas:** título/edição, igreja de origem, ponto sugerido, link/QR, prazo e estado de publicação.
4. **Configurações:** identificação do vendedor, atendimento, preço final e condições gerais do lançamento.
5. **Usuários de gestão:** perfil de administrador ou responsável por ponto, com vínculo e permissões.
6. **Pedidos de parceria:** solicitações vindas de “A minha igreja não está na lista”, sem ativação automática.

O catálogo e os textos podem entrar numa etapa seguinte. A fonte editorial e as aprovações dos livros continuam nos registros de produção; editar uma página do site não aprova nem altera o livro original.

## Como adicionar uma igreja

No painel: **Igrejas → Adicionar igreja**.

Seções do formulário:

- Identificação: nome público, slug sugerido, país e município.
- Participação: “Divulga a campanha” e “É ponto de levantamento”, opções independentes.
- Ponto: endereço, código postal quando disponível, instruções e agendamento.
- Contato: usar o atendimento geral da NerLev ou um contato específico autorizado.
- Responsáveis: vínculo com contas convidadas para esse ponto; essa informação não aparece na página pública.
- Estado: rascunho, ativo, suspenso ou arquivado.

**Guardar rascunho** permite completar aos poucos. Para ativar o levantamento, exigir Portugal, endereço/localidade, participação confirmada e instruções/contato de marcação. A publicação da campanha é uma ação separada. Nenhum código QR de marketing autoriza entregar livros.

Ao salvar uma igreja, gerar a rota da campanha e a referência de divulgação a partir do registro, sem construir uma página manual para cada igreja. O QR deve conter apenas a ligação pública da campanha.

Desativar um ponto impede novas escolhas, preservando as encomendas anteriores e a possibilidade de resolver sua entrega. Um ponto vinculado a pedidos deve ser arquivado/suspenso, com histórico, em vez de apagado em cascata.

## Permissões e operação

O administrador NerLev cadastra igrejas, ativa pontos, configura campanhas e convida responsáveis. O responsável local usa P20 para localizar e entregar pedidos do seu ponto; não recebe um editor geral de pagamentos, preços ou outras igrejas. A área pública consulta somente dados publicados de identificação e levantamento.

Confirmação de pagamento, reembolso e entrega continuam sendo ações de negócio com validação no servidor e histórico. A entrega exige pedido pago e pronto, ponto correto e baixa única. A fonte de abastecimento e os custos dos lotes são internos à gestão NerLev, sem aparecer no percurso português ou na rotina da igreja quando desnecessários.

## Ordem de implementação

1. Conferir a combinação de versões e preparar ambiente de desenvolvimento isolado.
2. Demonstrar o isolamento do schema e as permissões; então integrar o Payload.
3. Criar as coleções de gestão e importar somente os dados reais deste pacote.
4. Implementar o cadastro/edição/ativação e a projeção pública dos pontos.
5. Integrar a oferta e os pedidos, preservando os comportamentos validados da v03.
6. Integrar a cobrança pelo **Stripe**, escolhido pelo usuário, e configurar conta, faturação e envio transacional; testar o caso completo antes da abertura pública.

Critérios de aceite: cadastrar uma segunda igreja sem editar código, publicar sua campanha, suspender o ponto, bloquear consulta de outra igreja, preservar dados de pedidos antigos e exportar os dados NerLev de forma independente. A decisão de framework e sua execução devem permanecer identificadas separadamente deste parecer.

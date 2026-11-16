# Mapeamento do lançamento NerLev com banco compartilhado e plataformas gratuitas

Data: 16 de novembro de 2026. Versão 03.

O lançamento pode aproveitar `nerlev.com`, o Supabase já compartilhado com o Cut Engine e serviços sem mensalidade. A proposta é preparar uma lista de interessados, apresentar amostras e testar a oferta com famílias e uma igreja antes de abrir a campanha paga. A cobrança pode ficar em uma plataforma hospedada, reduzindo o desenvolvimento de ecommerce nesta etapa.

Esta versão incorpora as confirmações do usuário de **5.000 exemplares por €3.600** e **até cinco dias para impressão**, além das instruções sobre o banco compartilhado. Substitui o [mapeamento v02](revisao-website_2026-11-16_v02.md) como referência de planejamento. O [parecer v01](revisao-website_2026-11-16_v01.md) e o [handoff recebido](sources/nerlev-handoff_2026-11-15_v01.md) ficam preservados como histórico. As escolhas de plataforma e campanha abaixo são propostas.

## Premissas atualizadas

| Tema             | Estado atual                                                                                                                                                                                               |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Impressão        | **€3.600 por 5.000 exemplares**, informado pelo usuário: **€0,72 de impressão por exemplar**. Substitui os €4.600 do parecer anterior. Divisão por título e itens incluídos ainda precisam de confirmação. |
| Quantidade       | **5.000 exemplares**, confirmado pelo usuário em resposta à pergunta sobre a tiragem. A divisão entre títulos não foi informada.                                                                           |
| Prazo da gráfica | **Até cinco dias para impressão**, informado pelo usuário. Dias úteis/corridos, início da contagem e transporte ainda precisam ser discriminados.                                                          |
| Banco            | Usuário autorizou compartilhar o Supabase do Cut Engine/Vozes Livres, com separação da NerLev e possibilidade de migração futura.                                                                          |
| Credenciais      | O reuso foi autorizado e a comparação local confirmou que os dois projetos já usam a mesma conexão. Nenhum segredo foi copiado para esta documentação.                                                     |
| Website          | Manter `nerlev.com`; campanha portuguesa com destino explícito a `/pt`.                                                                                                                                    |
| Lançamento       | Priorizar ferramentas gratuitas ou sem mensalidade; avaliar taxas de venda separadamente.                                                                                                                  |
| Aprovações       | Conteúdo, oferta, plataforma, prazo público e abertura de cobrança mantêm confirmação própria do usuário.                                                                                                  |

Os €10 de preço direto, €5 de revenda, mix 60/40, 250 unidades e segundo título de Natal continuam dados de exemplo ou itens a confirmar do handoff. Não são base suficiente para fechar preço, meta financeira ou catálogo público.

## Banco compartilhado já confirmado

Uma inspeção em transação `READ ONLY` confirmou **nove tabelas existentes no schema `nerlev`**, sem chaves estrangeiras saindo desse schema. A comparação das configurações confirmou a mesma conexão PostgreSQL no site e no Cut Engine. Não foi necessário criar outro schema, trocar credenciais ou alterar o banco.

Registro sem segredos: [verificação da estrutura](evidence/database-layout_2026-11-16_v01.json). Implementação atual: [ADR 003](../architecture/ADR-003-supabase-postgresql.md) e [cliente Supabase](../../src/shared/infrastructure/supabase/client.ts). O runtime do Cut Engine foi localizado em `C:\Users\Leonardo\Videos\Capcut\Vozes Livres`; sua configuração foi apenas comparada e a consulta recuperou metadados, sem linhas pessoais.

**Nome a manter: `nerlev`.** É diferente dos namespaces do Cut Engine e já atende ao pedido de separação. Criar `nerlev_v2` ou outro nome agora duplicaria a estrutura existente e exigiria mover o site sem necessidade.

### Regras para evitar conflito

- Todas as novas tabelas, índices, funções e migrações da NerLev devem apontar explicitamente para `nerlev`.
- Não alterar `public`, `platform_v2`, tabelas de publicação, contas de Instagram, cron, permissões globais ou configuração de execução do Cut Engine.
- Não criar chaves estrangeiras, views ou funções da NerLev dependentes de dados do Cut Engine. Compartilhar infraestrutura não significa compartilhar cadastros de clientes ou assinantes.
- Manter configuração própria da aplicação NerLev, mesmo quando os valores de conexão forem iguais. A chave administrativa fica no servidor; tabelas pessoais não ganham leitura anônima ampla.
- Aplicar somente migrações da NerLev; não executar reset remoto nem restaurar todo o projeto para fazer uma mudança do site.

Schema organiza os objetos; permissões continuam necessárias para restringir acesso. A correção das permissões anônimas identificadas no v01 permanece no plano, mas **um banco dedicado deixa de ser requisito do lançamento**. Recursos e limites de uso continuam compartilhados e devem ser acompanhados.

O Supabase oferece suporte a schemas próprios e a exportação/restauração por CLI. A arquitetura proposta usa essas capacidades sem copiar concessões amplas de acesso dos exemplos da documentação. [Schemas personalizados](https://supabase.com/docs/guides/api/using-custom-schemas), [backup e restauração](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore).

### Preparação para separar o banco no futuro

1. Manter migrações, tipos e repositórios da NerLev neste repositório; não importar código de persistência do Cut Engine.
2. Documentar tabelas, funções, políticas, permissões, versões e dependências. A consulta de chaves estrangeiras já foi feita; views, funções, triggers e integrações ainda precisam de inventário antes da migração.
3. Preparar exportação apenas de `nerlev`, com estrutura e dados, e testar a restauração em um destino separado. Arquivos em Storage, usuários de Auth e configurações externas, caso utilizados, exigem tratamento próprio.
4. Conferir contagens e integridade, ajustar permissões e testar os fluxos no destino antes da troca.
5. Na mudança, controlar escritas durante a cópia final, trocar apenas as variáveis da NerLev e manter retorno ao banco anterior até verificar o resultado.

O teste de restauração será o critério de portabilidade; a existência de um schema separado, sozinha, não comprova toda a migração.

## Plataformas avaliadas

Condições consultadas em fontes oficiais em 16 de novembro de 2026. Não houve criação de conta ou teste de elegibilidade da operação da NerLev.

| Plataforma               | O que resolve                                                 | Gratuidade e custo                                                                                                                                                                                              | Uso proposto                                                                                                               |
| ------------------------ | ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **Kit Newsletter**       | Página de inscrição, formulários e comunicação do lançamento. | Plano gratuito até 10.000 assinantes, formulários/landing pages e envios ilimitados; uma automação básica com uma sequência. [Plano oficial](https://help.kit.com/en/articles/9053602-the-kit-newsletter-plan). | Primeira opção para a lista e a sequência de lançamento. Não é a solução proposta para vender o livro físico.              |
| **PPL**                  | Financiamento coletivo com recompensas.                       | No modelo tudo ou nada, cobra no sucesso 5% + 2,5% de pagamentos, acrescidos de IVA; campanha de 20 a 60 dias. [FAQ oficial](https://ppl.pt/faq).                                                               | Avaliar para financiar uma tiragem condicionada a meta mínima. Validar promotor, recebimento e calendário.                 |
| **Stripe Payment Links** | Checkout hospedado por link ou botão no site.                 | Incluído no preço integrado de pagamentos; transações e serviços opcionais têm custos. [Página oficial BR](https://stripe.com/br/payments/payment-links).                                                       | Alternativa para pré-venda direta, após validar a conta real, moeda, recebimento e regras da campanha.                     |
| **Payhip**               | Loja hospedada para produtos físicos.                         | Plano de US$0/mês com 5% por transação, além das taxas do processador. [Preços](https://payhip.com/pricing), [produtos físicos](https://payhip.com/features/sell-physical-products).                            | Alternativa se precisarmos de loja pronta com mais operação comercial; acrescenta custo por venda.                         |
| **Brevo**                | Email de campanhas e transacional.                            | Gratuito com limite de 300 envios/dia; marca Brevo nos emails. [Limites oficiais](https://help.brevo.com/hc/en-us/articles/208580669-FAQs-What-are-the-limits-of-the-Free-plan).                                | Alternativa ao Kit se o volume diário permitir e quisermos concentrar os dois tipos de email. Não ativar ambos por padrão. |

**Recomendação:** começar a lista no Kit, manter marca/catálogo em `nerlev.com` e decidir o mecanismo de cobrança pela necessidade de financiamento. A PPL é a primeira candidata quando a impressão depende de atingir um mínimo. Payment Links é a alternativa de cobrança direta. Adiar carrinho e checkout próprios até existir uma necessidade que a plataforma escolhida não atenda.

A PPL informa MB WAY e Multibanco entre os métodos disponíveis. O modelo também exige cadastro/identificação e validação da campanha; a entrega das recompensas continua com o promotor. Se a meta falhar, o saldo volta à conta PPL do apoiante, que pode pedir levantamento. [FAQ](https://ppl.pt/faq). Confirmar a aceitação do promotor/empresa e da conta recebedora antes de assumir essa solução para a NerLev.

Para Stripe ou Payhip, a configuração da empresa brasileira e a venda para Portugal continuam exigindo validação específica. Não aplicar a tabela portuguesa da Stripe à conta brasileira nem anunciar métodos locais sem teste. Nenhuma dessas escolhas define automaticamente quem fatura ou garante a entrega.

## Sugestão de lançamento

### Aquecer a procura antes de cobrar

Fazer um ciclo curto, de aproximadamente sete dias a partir da preparação dos materiais, com uma página clara, amostra real e convite para receber a abertura da campanha. A comunicação deve apresentar uma oferta principal identificada, deixando os demais títulos com seu estado real no catálogo.

O conteúdo pode seguir esta sequência: motivo da NerLev e próxima geração; história e amostra; demonstração da leitura em família; bastidores e estado da produção; dúvidas de pais; apresentação às igrejas; convite para a abertura. Preparar peças que possam ser publicadas manualmente nos canais autorizados, sem conectar a NerLev às contas de Instagram do Vozes Livres.

**Oferta inicial proposta:** livro individual para família; opção de dois livros somente se ambos estiverem identificados e prontos para a campanha; proposta institucional separada para grupos. Um encontro de leitura ou perguntas para pais pode reforçar a experiência sem exigir mais um produto novo. Valores, descontos e entrega permanecem para confirmação.

### Escolher a campanha pelo objetivo

| Necessidade                                                       | Caminho                                                                                |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Medir interesse antes de fechar impressão                         | Lista gratuita e reservas sem cobrança.                                                |
| Só imprimir se houver financiamento suficiente                    | Campanha com meta mínima, preferencialmente em plataforma que já opere esse mecanismo. |
| Receber pré-vendas diretas com produção viável e condições claras | Checkout hospedado por link; acompanhamento e reembolso definidos pela operação.       |
| Ter uma loja contínua de vários produtos                          | Avaliar Payhip ou ecommerce próprio depois do piloto.                                  |

**Calendário de Natal:** o usuário informou que a gráfica demora **até cinco dias para a impressão**. Uma campanha PPL de 20 dias começando em 16/11 encerraria em 06/12, antes do repasse, da impressão e do transporte. O prazo da gráfica deve ser contado a partir do marco que ela confirmar, distinguindo dias úteis ou corridos. Planejar a entrega pela sequência `recursos disponíveis → liberação da produção → até cinco dias de impressão → expedição/transporte → entrega`. A impressão mais rápida melhora a viabilidade; a data recebida pelo cliente ainda depende das demais etapas. Só anunciar entrega natalina após conferir o calendário completo.

### Testar com a rede próxima

Apresentar a página, uma amostra e a oferta a um pequeno grupo de famílias e à igreja piloto, quando autorizado. Registrar dúvidas sobre idade, conteúdo, preço, entrega e confiança. Esses retornos orientam ajustes antes da divulgação mais ampla; interesse gratuito e compromisso pago continuam indicadores separados.

O teste deve incluir a experiência completa de um adulto: abrir no telemóvel, entender a proposta, acessar amostra, escolher edição, registrar interesse e receber a confirmação. O teste de pagamento e reembolso entra depois da escolha da plataforma e da validação comercial.

## Dados e operação do piloto

O banco NerLev guarda a operação própria; a ferramenta de email guarda os contatos que autorizaram aquela finalidade. Inscrever-se em novidades não equivale a reservar quantidade, pagar ou autorizar o reaproveitamento de um cadastro de outra marca.

| Informação                            | Onde fica                                     | Implementação inicial                                                               |
| ------------------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------- |
| Títulos, edições, sinopses e amostras | Catálogo do website.                          | Continuar em Git; não criar CMS agora.                                              |
| Lista de novidades                    | Kit, se a proposta for escolhida.             | Formulário incorporado ou página hospedada; comprovação da inscrição e descadastro. |
| Reserva com edição e quantidade       | Schema `nerlev`.                              | Formulário independente do quiz; confirmação operacional separada de newsletter.    |
| Pedidos de parceria                   | Schema `nerlev`.                              | Registro simples e exportação protegida para acompanhamento.                        |
| Cobrança e resultado da campanha      | Plataforma escolhida.                         | Usar o estado confirmado pelo provedor como origem do pagamento.                    |
| Entrega e atendimento                 | Operação NerLev, vinculada ao pedido externo. | Registro mínimo de itens, identificador externo, status e expedição.                |

Propostas de tabelas novas, a detalhar na implementação: `nerlev.launch_campaigns`, `nerlev.reservations`, `nerlev.reservation_items`, `nerlev.partnership_requests` e registros de pedidos externos quando houver cobrança. As tabelas atuais de quiz e leads permanecem preservadas. A integração com Kit/PPL depende das capacidades e do plano efetivo: começar com exportação/importação controlada quando disponível, sem presumir API ou webhook gratuito.

Não construir um painel administrativo completo nesta etapa. A exportação operacional deve separar edição, quantidade, origem, reserva, pagamento e entrega, com acesso restrito. Uma página de sucesso no navegador não comprova pagamento.

## Impressão e meta financeira

O usuário confirmou **€3.600 para 5.000 exemplares**, equivalentes a **€0,72 por exemplar de impressão**. Frete, impostos, embalagem e demais itens não informados continuam fora desse cálculo. O preço de venda depende do custo completo, das comissões e da logística.

```text
Meta da campanha = impressão de 5.000 exemplares por €3.600
                + transporte de entrada e embalagem
                + custos de execução das recompensas/entregas
                + impostos e comissões aplicáveis
                + contingência e capacidade de reembolso
```

O cálculo anterior de falta de €2.600 fica superado. Apenas para comparar o mesmo exemplo antigo: 250 unidades a €8 de receita bruta média gerariam €2.000, agora €1.600 abaixo da impressão informada. Isso não é a meta final nem margem disponível; o mix de preços ainda é ilustrativo.

Antes de publicar uma meta, detalhar a cotação por título, especificação, validade, impostos incluídos e transporte. Registrar os 5.000 exemplares e o prazo informado de até cinco dias; confirmar o início da contagem e se são dias úteis ou corridos. Definir se o cliente paga portes separadamente e calcular o líquido na plataforma escolhida. Não usar €3.600 como meta pública se esse valor não cobrir a execução completa.

## Novo mapa de execução

| Etapa     | Entrega                                                                                                                                             | Dependência e aceite                                                                          |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| 1         | **Detalhar produto e impressão.** Edição principal, divisão dos 5.000 exemplares, composição dos €3.600 e contagem dos até cinco dias de impressão. | Usuário fornece/confirma dados; evita divulgar oferta errada.                                 |
| 2         | **Fechar a opção de campanha.** PPL para meta condicionada ou Payment Links para cobrança direta; Kit proposto para lista.                          | Elegibilidade, calendário, taxas e repasse verificados no caso real; escolha do usuário.      |
| 3         | **Restringir o banco existente.** Corrigir leitura/escrita anônima e preservar o schema `nerlev`.                                                   | Testes de isolamento; fluxos atuais continuam operando; sem alterar objetos do Cut Engine.    |
| 4         | **Corrigir a base pública.** Origem `https://nerlev.com`, contato, idioma da campanha e edição/capa corretas.                                       | Canonical, alternates e links de produção conferidos.                                         |
| 5         | **Preparar página e amostra.** Missão curta, dois pilares, catálogo e oferta principal; percursos de família e igreja.                              | Conteúdo e visual apresentados ao usuário; telemóvel e teclado conferidos.                    |
| 6         | **Abrir lista e reservas gratuitas.** Inscrição simples; edição/quantidade quando for reserva; consentimentos separados.                            | Persistência, deduplicação, confirmação e exportação testadas; remetente funcional.           |
| 7         | **Preparar o lançamento orgânico.** Sequência de sete dias e kit institucional de uma página.                                                       | Amostras reais; testemunhos autorizados; peças prontas para revisão/publicação.               |
| 8         | **Validar oferta com famílias e piloto institucional.** Recolher dúvidas e registrar ajustes.                                                       | Convites/contatos somente quando autorizados; não contar interesse como venda.                |
| 9         | **Abrir cobrança hospedada.** Preço, meta, prazo, vendedor, faturação e regras publicados.                                                          | Produto, gráfica, entrega e pagamento/reembolso validados e abertura confirmada pelo usuário. |
| 10        | **Executar e medir.** Financiamento, impressão, entrega, atendimento e prestação de contas.                                                         | Reconciliação com o provedor e indicadores separados por etapa.                               |
| Posterior | **Testar migração para banco dedicado e avaliar loja própria.**                                                                                     | Quando volume, custo ou operação justificarem; restauração testada antes da mudança.          |

As etapas técnicas de banco e SEO e a preparação dos materiais podem avançar enquanto os detalhes comerciais são confirmados. A escolha de plataforma vem antes de desenvolver pagamentos: o antigo WEB-09 passa a priorizar cobrança hospedada, deixando carrinho próprio adiado. Os demais achados do v01 continuam válidos onde não foram substituídos aqui.

## Estado desta entrega

Mapeamento atualizado e banco verificado em modo somente leitura. Estrutura e credenciais existentes foram preservadas; nenhuma conta, campanha, integração de email, tabela ou cobrança foi criada nesta sessão. O schema pedido já existe no banco correto. O próximo trabalho técnico é corrigir seus acessos e preparar a captação; o próximo trabalho comercial é detalhar a divisão dos 5.000 exemplares, a composição dos €3.600, a contagem do prazo de até cinco dias e o transporte.

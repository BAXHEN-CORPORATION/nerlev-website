# Revisão do website NerLev e preparação do lançamento em Portugal

Data: 16 de novembro de 2026. Estado: proposta para revisão do usuário.

O próximo passo proposto é preparar o site para apresentar a missão, mostrar o catálogo real e receber reservas gratuitas por edição. Antes de ampliar a captação, é prioritário restringir o acesso anônimo aos dados. A pré-venda paga depende de produto, produção, margem, vendedor, faturação e entrega confirmados.

O website existente pode receber essa evolução: Next.js, Supabase, módulos de catálogo e leads, internacionalização e testes já fornecem a base. O lançamento exige uma mudança de percurso: hoje a home conduz ao questionário e à Amazon; a campanha precisa conduzir também aos livros, às reservas e às parcerias.

## Fontes e alcance

- [Handoff original preservado](sources/nerlev-handoff_2026-11-15_v01.md), recebido de `C:\Users\Leonardo\Downloads\NerLev_Handoff_Completo_2026-11-15.md`. SHA-256: `2e00e1be8c092a58766f90d87231121e662de239ca76e62ab0649d3f04b160fc`.
- Website informado pelo usuário: [nerlev.com](https://nerlev.com). Home EN/PT, página do B01 PT, privacidade e metadados observados no navegador; a verificação pública usou o navegador interno.
- Código do website na revisão `99e23b96396a1ec0d1def9f92d995ce88b05dd9d`; [especificação anterior](../../site-definitions-now-future.md) e [arquitetura implementada](../architecture/IMPLEMENTATION.md).
- Catálogo editorial: [bíblia do projeto](../../../children-books/project-bible.md), [marca](../../../children-books/00_project/brand/README.md) e registros individuais B01/B02/S01.

O handoff consolida planejamento. Este parecer não converte suas hipóteses em aprovações nem altera decisões editoriais ou comerciais. Mudanças propostas permanecem separadas da especificação anterior, que excluía ecommerce próprio do MVP.

## Diferenças entre o handoff e o projeto

| Assunto         | Evidência atual                                                                                                                                                | Tratamento proposto                                                                                                                                                           |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Marca e coleção | NerLev é a marca-mãe; o nome usado no projeto é **Meu Coração Diante de Deus**.                                                                                | Corrigir a referência a “Meu Coração de Deus”; manter a coleção dentro do catálogo da marca.                                                                                  |
| Livros do medo  | B01 é a história de Davi, registrada como publicada em PT/EN/ES/FR. B02 é outra história, de Lia, com PDFs aprovados e publicação pendente no último registro. | Mostrar os dois títulos com estados próprios; confirmar novidades posteriores antes de anunciar disponibilidade.                                                              |
| Natal           | S01 é **Ele tomou o meu lugar**. PT e EN constam em revisão KDP em 13/11; ES está em prova.                                                                    | Distinguir título de edição linguística. As duas histórias de Natal desejadas no handoff ainda exigem identificação do segundo título. Não inventar S02 nem atribuí-lo à Lia. |
| Disponibilidade | Publicação na Amazon e estoque de uma tiragem própria são operações distintas.                                                                                 | Registrar disponibilidade por edição, canal e mercado; não apresentar estoque local a partir do estado da KDP.                                                                |
| Aquisição       | O questionário já existe. O handoff coloca a gamificação depois do fluxo simples.                                                                              | Preservar o questionário como percurso opcional; priorizar catálogo, amostras, reservas e parceiros na campanha.                                                              |
| Idioma          | O código tem PT/EN/ES/FR e idioma padrão EN; a arquitetura escrita ainda menciona três idiomas e PT padrão.                                                    | Direcionar a campanha portuguesa a `/pt`. Revisar a entrada do domínio e oferecer seletor de idioma, sem trocar silenciosamente a decisão anterior de EN padrão.              |

Fontes editoriais: [B01 STATUS](../../../children-books/10_books/B01_when-i-am-afraid_davi/STATUS.md), [B02 STATUS](../../../children-books/10_books/B02_when-i-am-afraid_lia/STATUS.md), [S01 STATUS](../../../children-books/10_books/S01_christmas_davi/STATUS.md), [localização](../../../children-books/00_project/production/localization.md).

## Achados prioritários

### Acesso anônimo aos dados

As migrações concedem `SELECT` e `UPDATE` anônimos em `nerlev.leads`, com políticas `using (true)`, e leitura anônima de respostas abertas e registros de consentimento. Um UUID difícil de adivinhar não limita uma consulta à tabela inteira. A validação e a limitação de frequência das Server Actions também podem ser contornadas quando a API do banco aceita chamadas diretas.

Foi feita uma consulta de zero linhas (`select=id&limit=0`) usando a configuração anônima local, sem login de usuário. Os endpoints `leads`, `open_feedback` e `quiz_sessions` responderam HTTP 200 com `[]`. Isso confirma que os endpoints de leitura são acessíveis nessa configuração; não comprova sozinho quais linhas as políticas efetivas deixam ler. A abrangência irrestrita está demonstrada no SQL versionado. Nenhum email, resposta pessoal ou registro real foi recuperado; não foi realizado teste de alteração de dados nem constatado um vazamento.

**Prioridade:** corrigir antes de ampliar a coleta e antes de criar reservas ou encomendas. A solução deve restringir a API anônima e manter as operações necessárias no servidor, com autorização por sessão. Revogar permissões isoladamente quebraria os repositórios atuais, que usam o cliente `anon`; aplicação e migração precisam ser coordenadas. O projeto Supabase é compartilhado: alterações devem permanecer no schema `nerlev`, preservando `public`.

Evidências: [permissões de leads](../../supabase/migrations/20260928185643_leads_tables.sql), [feedback e consentimentos](../../supabase/migrations/20260928165608_feedback_tables_and_views.sql), [cliente Supabase](../../src/shared/infrastructure/supabase/client.ts).

### SEO do site publicado

Na home pública EN, o canonical observado era `http://localhost:3000/en`; os alternates PT/EN/ES/FR também apontavam para localhost. A variável `NEXT_PUBLIC_SITE_URL` tem esse valor como padrão no código. A mesma origem alimenta sitemap, URLs de assets e links absolutos de email.

**Correção proposta:** configurar `NEXT_PUBLIC_SITE_URL=https://nerlev.com` no ambiente de build de produção e gerar novo deploy quando autorizado. Conferir canonical, hreflang, Open Graph, JSON-LD, sitemap e robots no resultado publicado. Verificar também a regra de robots para `/[locale]/resultado/...`; o `noindex` da página de resultado já existe e deve permanecer.

Evidências: [configuração pública](../../src/shared/infrastructure/env/env.client.ts), [URLs](../../src/shared/seo/site-url.ts), [sitemap](../../src/app/sitemap.ts), [robots](../../src/app/robots.ts).

### Email e confirmação ao visitante

O remetente está fixado como `NerLev <onboarding@resend.dev>`. O próprio código registra a restrição do remetente de teste. Além disso, uma falha de envio é absorvida depois de salvar o lead, enquanto a interface diz para verificar a caixa de entrada. Se a chave Resend estiver ausente, a criação do sender falha antes da chamada que salva o lead.

**Correção proposta:** usar remetente de domínio verificado, separar persistência da inscrição e entrega do email, acompanhar falhas e permitir reenvio. A mensagem ao visitante deve refletir o resultado real. Não apresentar o fluxo atual como confirmação operacional de uma reserva.

Evidências: [sender](../../src/modules/leads/infrastructure/resend-email-sender.ts), [captura](../../src/modules/leads/application/capture-lead.ts), [composição](../../src/modules/leads/actions.ts), [formulário](../../src/modules/leads/ui/LeadCaptureForm.tsx).

### Catálogo e experiência pública

O catálogo contém apenas B01. A página do livro mostra capa, título, subtítulo, autor e link Amazon, sem sinopse, faixa etária ou páginas de amostra. A home não oferece navegação para o catálogo, missão, parceiros ou troca de idioma; o rodapé contém apenas privacidade.

O catálogo traduz Davi para **David** em EN/ES/FR, contrariando a regra editorial de manter o nome. Somente EN possui capa específica no mapeamento; ES e FR usam a capa PT pelo fallback. As páginas traduzidas precisam de título, nome, capa e amostra correspondentes à edição.

As rotas de missão, reservas, parceiros, ajuda e termos ainda não existem, assim como checkout, pedidos, pagamentos e expedição. A política pública informa que ainda não há canal dedicado de suporte e que o PostHog começa sem escolha prévia. O código confirma inicialização automática quando a chave existe. A revisão da privacidade deve acompanhar a nova finalidade de reservas e parceiros; o uso de analytics precisa de uma decisão explícita para o lançamento português.

A observação em viewport de 390 × 844 não mostrou transbordamento horizontal na página de privacidade. Isso é uma conferência pontual, não uma auditoria completa de acessibilidade ou de todo o fluxo em telemóvel.

Evidências: [home](../../src/app/[locale]/page.tsx), [layout](../../src/app/[locale]/layout.tsx), [livro](../../src/app/[locale]/livros/[slug]/page.tsx), [catálogo](../../src/modules/catalog/domain/books.ts), [idiomas](../../src/lib/i18n/routing.ts), [analytics](../../src/modules/analytics/ui/PostHogProvider.tsx).

## Escopo proposto para a próxima entrega

### Fase A Correções para receber mais visitantes

Restringir os dados, corrigir a origem pública dos metadados, preparar email operacional e alinhar conteúdo/edições. Acrescentar contato real e navegação. Essa fase prepara a captação sem depender de gráfica, preços ou Stripe.

### Fase B Missão catálogo e reservas gratuitas

| Percurso           | Entrega                                                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Família            | Home da NerLev → catálogo → sinopse e amostra → interesse na edição ou compra Amazon disponível.                          |
| Reserva            | Página da edição ou `/pt/reservas` → seleção de edição/quantidade → email adulto → confirmação de interesse sem cobrança. |
| Igreja ou livraria | `/pt/parceiros` → missão, modalidades e amostras → pedido institucional registrado → resposta humana.                     |

A rota `/reservas` é uma proposta para comunicar a fase sem cobrança. `/pre-venda` pode ser acrescentada quando houver campanha paga definida. As rotas devem seguir a convenção existente de prefixo por idioma; a campanha inicial aponta para PT.

**Home proposta:** marca NerLev e missão curta; dois pilares; livros com estado real; amostra e leitura familiar; convite às parcerias; FAQ; CTA final. CTAs principais: “Conhecer os livros” e “Reservar gratuitamente”. O questionário permanece acessível. Testemunhos só entram com texto e autorização documentados; impacto em Moçambique aparece como visão enquanto parceiro e operação não estiverem confirmados.

Para o catálogo, separar título canônico, edição linguística e oferta por mercado/canal. O estado editorial, a disponibilidade comercial e o estoque precisam de campos próprios: um livro pode estar publicado na Amazon e ainda sem tiragem própria. A linha de Natal também não deve depender de corresponder a um dos 12 temas emocionais do quiz.

Para reservas, registrar edição, quantidade desejada, email do adulto, mercado, origem da campanha, data e versão do aviso apresentado. Separar o pedido de atualização sobre aquela reserva da subscrição opcional de marketing. A reserva não garante exemplar, preço ou entrega; precisa de proteção contra duplicações e de exportação operacional com acesso restrito. Não depende de completar o questionário nem deve anexar respostas sobre crianças.

O formulário de parceiros deve captar a necessidade institucional e permitir retorno, sem expor o inventário de igrejas ou presumir parceria. Compra institucional, revenda, evento e apoio missionário exigem condições próprias. CRM completo e painel administrativo podem esperar; uma exportação protegida atende ao piloto.

### Fase C Pré venda paga

Abrir a campanha após o usuário confirmar os portões do handoff: edições, gráfica e prazo por escrito, custo completo, vendedor/faturação, entrega, cancelamento/reembolso e processador testado no caso real. €10/€5 e o orçamento de €4.600 continuam hipóteses de planejamento.

O processamento deve confirmar pagamentos no servidor, tratar eventos repetidos com idempotência e separar pedido, pagamento e expedição. A passagem de uma reserva para uma encomenda é uma conversão opcional, com vínculo entre registros; não é uma venda já realizada. Disponibilidade de MB WAY e configuração Stripe BR→PT precisam de verificação própria antes de serem anunciadas.

**Lacuna financeira do plano:** no cenário ilustrativo do handoff, 250 unidades × €8 de receita média = €2.000 brutos. Isso fica €2.600 abaixo dos €4.600 de impressão citados, antes de qualquer outra despesa. A meta de alcance e a meta de financiamento precisam ser reconciliadas; 250 unidades não financiam aquela tiragem no cenário apresentado.

## Backlog para implementação

IDs `WEB` pertencem a esta revisão; a coluna NER preserva o vínculo com o handoff. Os itens abaixo estão preparados para execução e ainda não foram implementados.

| Ordem | ID     | Entrega e aceite                                                                                                                                                                                       | Dependência ou vínculo                                       |
| ----- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------ |
| 1     | WEB-01 | Restringir acesso anônimo. Testes provam que visitante A não lê/altera dados de B, não enumera tabelas pessoais e não contorna proteção chamando o banco diretamente; quiz/lead continuam funcionando. | Antes de ampliar captação; cobre também os dados existentes. |
| 2     | WEB-02 | Corrigir origem pública e SEO. Canonical, alternates, sitemap, OG e links absolutos usam `https://nerlev.com`; resultados continuam `noindex`.                                                         | Build/deploy próprio, depois de validação; NER-006.          |
| 3     | WEB-03 | Preparar email e estados de confirmação. Remetente verificado, inscrição persiste independentemente de falha de envio, mensagem honesta, falhas rastreáveis e reenvio.                                 | Antes das reservas; NER-007.                                 |
| 4     | WEB-04 | Reconciliar catálogo. B01/B02/S01, edições, disponibilidade por canal, nomes/capas/amostras corretos; segundo Natal só após identificação.                                                             | Conteúdo confirmado pelo usuário; NER-001/006/018.           |
| 5     | WEB-05 | Entregar home, missão, navegação, seletor de idioma, ficha de livro e contato. Caminhos de famílias e parceiros acessíveis por teclado e em telemóvel.                                                 | WEB-04; texto visual submetido à revisão; NER-006.           |
| 6     | WEB-06 | Implementar reservas por edição/quantidade sem quiz. Persistência, deduplicação, confirmação, marketing separado, origem, exportação protegida e estados de erro testados.                             | WEB-01/03/04; NER-007/016.                                   |
| 7     | WEB-07 | Entregar parceiros e materiais. Pedido institucional registrado, retorno possível, amostras reais e modalidades claras; sem inventar preços/acordos.                                                   | WEB-01/03/04; NER-010/011.                                   |
| 8     | WEB-08 | Atualizar privacidade e definir analytics para o lançamento. Finalidades, contato, retenção e escolhas correspondem ao comportamento publicado.                                                        | Decisões aplicáveis antes da divulgação; NER-003/007.        |
| 9     | WEB-09 | Fechar campanha paga e implementar checkout, eventos, pedidos, exportação e reembolso com testes próprios.                                                                                             | Portões comerciais completos; NER-002/003/004/005/008/009.   |

Ordem prática: WEB-01 primeiro; WEB-02/03 e reconciliação editorial na sequência; páginas e reservas depois. Kit/parcerias podem ser preparados enquanto produção e operação financeira são confirmadas. Funil novo, CRM completo, doações e expansão ficam após o fluxo básico.

## Critérios de aceite da fase de reservas

- [ ] Acesso aos dados restrito e testado por sessão, incluindo emails e respostas existentes.
- [ ] Domínio correto em todos os metadados e links absolutos publicados.
- [ ] Missão da NerLev, catálogo, amostras e disponibilidade por edição revisados pelo usuário.
- [ ] Compra Amazon e reserva própria comunicadas como opções diferentes.
- [ ] Reserva sem pagamento, independente do quiz e de consentimento de marketing.
- [ ] Registro duplicado, indisponibilidade do serviço e falha de email têm comportamento testado.
- [ ] Exportação protegida permite contar reservas por edição e quantidades sem contar vendas.
- [ ] Percursos de família e parceiro funcionam em desktop, telemóvel e teclado.
- [ ] Contato e informações de privacidade correspondem ao funcionamento da campanha.
- [ ] Nenhuma data de Natal, preço, parceria ou resultado de impacto sem confirmação própria.

## Decisões que continuam necessárias

1. Identificar o segundo título de Natal e atualizar o estado de publicação de B02/S01, se mudou desde os últimos registros.
2. Confirmar as edições da tiragem portuguesa, arquivos/amostras, gráfica, quantidade mínima e janela de entrega.
3. Escolher entrada do domínio para a campanha e revisar a linguagem PT-PT, preservando o texto editorial dos livros.
4. Fornecer contato público de suporte e definir responsável pela resposta às reservas/parcerias.
5. Confirmar entidade vendedora, faturação, custos e processador antes da fase paga.
6. Aprovar os textos/visuais institucionais e os usos de testemunhos; definir o comportamento de analytics.

Essas decisões não impedem preparar as correções técnicas e o catálogo com os estados documentados. O usuário informou `nerlev.com` nesta sessão; não é necessário pedir novamente o domínio.

## Validação realizada

| Verificação               | Resultado                                                                                                       |
| ------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `pnpm verify`             | Passou: TypeScript, ESLint sem erros, 4 arquivos e 12 testes unitários.                                         |
| ESLint                    | Dois avisos em `opengraph-image.tsx`: uso de `img` e ausência de `alt`.                                         |
| `pnpm translations:check` | Passou: paridade das chaves de tradução. Não comprova qualidade da tradução nem correspondência das capas.      |
| `pnpm build`              | Passou: build de produção e geração de 26 páginas estáticas concluídos.                                         |
| Site público              | Home EN/PT, ficha B01 PT, privacidade e canonical/alternates conferidos; domínio abre EN no ambiente observado. |
| API Supabase              | Três consultas anônimas de zero linhas retornaram HTTP 200/`[]`; nenhum conteúdo pessoal recuperado.            |

Os E2E existentes usam o Supabase compartilhado e incluem criação de sessões/leads e envio de email; não foram executados nesta revisão. Não houve pagamento, reembolso, contato com igrejas, geração de mídia ou deploy. A entrega desta sessão é documental, para tornar a próxima implementação verificável.
